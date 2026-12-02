// EXPLORATIO A: private persistent patterns, open parameter probes and observed outcomes.
import {readPatternObservation} from './perceptio-patterns.mjs';
import {activityHypotheses} from './inventio.mjs';
const check=b=>{if(!b)throw RangeError('EXPLORATIO boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const copy=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),order=(a,b)=>a<b?-1:a>b?1:0;
const sort=(a,b)=>a.tick-b.tick||order(a.id,b.id);
const sig=(name,unit,value,sigma=0)=>({name,unit,value,sigma});
const pattern=r=>typeof r?.kind==='string'&&r.kind.startsWith('pattern:');
const outcome=r=>r?.kind==='exploration-outcome';
const appraisal=r=>r?.kind==='exploration-appraisal';
export const isExplorationEvent=r=>pattern(r)||outcome(r)||appraisal(r);
export function behavioralAppraisalEvent({observer,trialId,tick,context,choice}){
 check(typeof observer==='string'&&observer.length>0&&observer.length<=256&&/^exploration:[0-9]+$/.test(trialId)&&nat(tick)&&['discretionary','vital'].includes(context)&&['renew','avoid','indifferent'].includes(choice));
 return {id:trialId+':appraisal',observer,subject:trialId,kind:'exploration-appraisal',tick,signals:[sig('context:'+context,'label',1),sig('choice:'+choice,'label',1)]};
}
function readAppraisal(r,observer){
 check(appraisal(r)&&r.observer===observer&&Array.isArray(r.signals));
 const label=k=>{const a=r.signals.filter(s=>s.name.startsWith(k+':')&&s.unit==='label'&&s.sigma===0&&s.value===1);check(a.length===1);return a[0].name.slice(k.length+1);};
 const x={observer,trialId:r.subject,tick:r.tick,context:label('context'),choice:label('choice')};
 check(eq(r,behavioralAppraisalEvent(x)));return x;
}
const key=c=>JSON.stringify([c.subject,c.steps]);
// The sensor supplies one explicitly available parameter interval per operation
// and target. This is a local observation, not an admission or execution permit.
export function explorationAffordanceEvent({id,observer,subject,tick,operation,parameter,unit,min,nominal,max}){
 check(token(id)&&typeof observer==='string'&&observer.length>0&&observer.length<=256&&token(subject)&&nat(tick)&&token(operation)&&token(parameter)&&token(unit)&&[min,nominal,max].every(Number.isFinite)&&min<=nominal&&nominal<=max&&Number.isFinite(max-min));
 return {id,observer,subject,kind:'affordance:'+operation,tick,signals:[sig('available','boolean',1),sig('parameter:'+parameter,'label',1),sig('minimum',unit,min),sig('nominal',unit,nominal),sig('maximum',unit,max)]};
}
export function parameterEvidence(r){
 if(!r?.kind?.startsWith('affordance:')||!Array.isArray(r.signals)||!r.signals.some(s=>s.name.startsWith('parameter:')))return null;
 const names=r.signals.filter(s=>s.name.startsWith('parameter:'));check(names.length===1);
 const unit=r.signals.find(s=>s.name==='nominal')?.unit;
 const value=name=>r.signals.find(s=>s.name===name&&s.unit===unit&&s.sigma===0)?.value;
 const p={id:r.id,observer:r.observer,subject:r.subject,tick:r.tick,operation:r.kind.slice(11),parameter:names[0].name.slice(10),unit,min:value('minimum'),nominal:value('nominal'),max:value('maximum')};
 check(eq(r,explorationAffordanceEvent(p)));return p;
}
// Keep the long archive separate from the bounded query window. Historical
// affordances are never used as evidence of currently available operations.
function query(archive,affordances,tick){
 const past=archive.patterns.filter(r=>r.tick<tick).slice(-128);
 const now=archive.patterns.filter(r=>r.tick===tick).slice(-32);
 return {observer:archive.observer,rows:[...past,...now,...affordances]};
}
function candidates(archive,affordances,tick){
 const h=query(archive,affordances,tick),bases=activityHypotheses(h,tick,{limit:128}),out=new Map(),bySubject=new Map();
 const params=new Map(),ambiguous=new Set();
 for(const r of affordances){
  const p=parameterEvidence(r);if(!p)continue;
  const k=JSON.stringify([p.subject,p.operation]);if(params.has(k)){ambiguous.add(k);continue;}params.set(k,p);
 }
 for(const k of ambiguous)params.delete(k);
 const make=(subject,ops,evidence)=>{
  const ps=ops.map(op=>params.get(JSON.stringify([subject,op])));if(ps.some(x=>!x))return;
  const nominal=ps.map(p=>({operation:p.operation,parameter:p.parameter,unit:p.unit,value:p.nominal}));
  const add=steps=>{const c={subject,steps,evidence:[...new Set([...evidence,...ps.map(p=>p.id)])].sort(order),status:'hypothesis-only',executionAuthorized:false};if(out.size<128&&!out.has(key(c)))out.set(key(c),c);};
  add(nominal);
  for(const [i,p] of ps.entries())for(const value of [...new Set([p.min,p.max])])if(value!==p.nominal)add(nominal.map((s,j)=>j===i?{...s,value}:s));
 };
 for(const b of bases.filter(b=>b.operations.length===1)){
  const rows=bySubject.get(b.subject)??[];rows.push(b);bySubject.set(b.subject,rows);
 }
 for(const [subject,rows] of bySubject){
  // Enumerate longer compositions first, without a predefined activity list.
  for(const a of rows)for(const b of rows)for(const c of rows){
   if(new Set([a.operations[0],b.operations[0],c.operations[0]]).size!==3)continue;
   make(subject,[a.operations[0],b.operations[0],c.operations[0]],[...a.evidence,...b.evidence,...c.evidence]);if(out.size>=128)return [...out.values()];
  }
 }
 for(const b of bases.slice().sort((a,b)=>b.operations.length-a.operations.length)){make(b.subject,b.operations,b.evidence);if(out.size>=128)break;}
 return [...out.values()];
}
function currentAffordances(history,tick){
 check(Array.isArray(history?.rows)&&history.rows.length<=4096);
 return history.rows.filter(r=>r.observer===history.observer&&r.tick===tick&&r.kind?.startsWith('affordance:')&&r.signals?.some(s=>s.name.startsWith('parameter:'))).map(r=>{parameterEvidence(r);return copy(r);}).sort(sort);
}
export function explorationCandidates(archive,history,tick){
 check(archive?.observer===history?.observer&&nat(tick));
 return candidates(archive,currentAffordances(history,tick),tick);
}
export function explorationOutcomeEvent({observer,trialId,tick,evidenceId,metric,unit,before,after,beforeSigma=0,afterSigma=0}){
 check(typeof observer==='string'&&observer.length>0&&observer.length<=256&&/^exploration:[0-9]+$/.test(trialId)&&nat(tick)&&token(evidenceId)&&token(metric)&&token(unit)&&[before,after,beforeSigma,afterSigma].every(Number.isFinite)&&beforeSigma>=0&&afterSigma>=0&&Number.isFinite(after-before)&&[before-beforeSigma,before+beforeSigma,after-afterSigma,after+afterSigma,(after-before)-(beforeSigma+afterSigma),(after-before)+(beforeSigma+afterSigma)].every(Number.isFinite));
 return {id:trialId+':outcome',observer,subject:trialId,kind:'exploration-outcome',tick,signals:[sig('evidence:'+evidenceId,'label',1),sig('metric:'+metric,'label',1),sig('before',unit,before,beforeSigma),sig('after',unit,after,afterSigma)]};
}
function readOutcome(r,observer){
 check(outcome(r)&&r.observer===observer&&Array.isArray(r.signals));
 const label=k=>{const a=r.signals.filter(s=>s.name.startsWith(k+':')&&s.unit==='label'&&s.sigma===0&&s.value===1);check(a.length===1);return a[0].name.slice(k.length+1);};
 const a=r.signals.find(s=>s.name==='before'),b=r.signals.find(s=>s.name==='after');
 check(a&&b&&a.unit===b.unit);
 const x={observer,trialId:r.subject,tick:r.tick,evidenceId:label('evidence'),metric:label('metric'),unit:a.unit,before:a.value,after:b.value,beforeSigma:a.sigma,afterSigma:b.sigma};
 check(eq(r,explorationOutcomeEvent(x)));return x;
}
export function assertExploration(a,observer,tick){
 check(a?.version===1&&a.observer===observer&&nat(tick)&&Array.isArray(a.patterns)&&Array.isArray(a.trials));
 const ids=new Set(),evidence=new Set();let prior=null;
 for(const r of a.patterns){readPatternObservation(r);check(r.observer===observer&&r.tick<=tick&&!ids.has(r.id)&&(!prior||sort(prior,r)<0));ids.add(r.id);prior=r;}
 let last=-1;
 for(const t of a.trials){
  check(nat(t.tick)&&t.tick>last&&t.tick<=tick&&t.id==='exploration:'+t.tick&&Array.isArray(t.affordances)&&t.affordances.length<=4096);
  last=t.tick;
  const seen=new Set();for(const r of t.affordances){check(r.observer===observer&&r.tick===t.tick&&!seen.has(r.id)&&parameterEvidence(r));seen.add(r.id);}
  check(candidates(a,t.affordances,t.tick).some(c=>eq(c,t.proposal)));
  if(t.outcome!==null){const x=readOutcome(t.outcome,observer);check(x.trialId===t.id&&x.tick>t.tick&&x.tick<=tick&&!evidence.has(x.evidenceId));evidence.add(x.evidenceId);}
  if(t.appraisal!==undefined){const v=readAppraisal(t.appraisal,observer);check(t.outcome!==null&&v.trialId===t.id&&v.tick>t.outcome.tick&&v.tick<=tick);}
 }
 return true;
}
export function updateExploration(previous,observer,events,tick){
 check(typeof observer==='string'&&observer.length>0&&Array.isArray(events)&&nat(tick));
 if(previous!==null)assertExploration(previous,observer,tick);
 const a=previous?copy(previous):{version:1,observer,patterns:[],trials:[]};
 const seen=new Map(a.patterns.map(r=>[r.id,r]));
 for(const r of events.filter(pattern)){
  readPatternObservation(r);check(r.observer===observer&&r.tick<=tick);
  const old=seen.get(r.id);if(old){check(eq(old,r));continue;}check(previous===null||r.tick===tick);a.patterns.push(copy(r));seen.set(r.id,r);
 }
 a.patterns.sort(sort);
 for(const r of events.filter(outcome)){
  const x=readOutcome(r,observer);check(x.tick===tick);
  const t=a.trials.find(t=>t.id===x.trialId);check(t&&t.outcome===null&&t.tick<tick);t.outcome=copy(r);
 }
 for(const r of events.filter(appraisal)){const x=readAppraisal(r,observer);check(x.tick===tick);const t=a.trials.find(t=>t.id===x.trialId);check(t&&t.outcome!==null&&t.outcome.tick<tick&&t.appraisal===undefined);t.appraisal=copy(r);}
 assertExploration(a,observer,tick);return a;
}
// Opening is explicit: the session guard checks the agent's available state.
// No automatic dispatch; observation alone does not establish causal benefit.
export function openExploration(archive,history,tick,{curiosity,draw}={}){
 check(archive?.observer===history?.observer&&Number.isFinite(curiosity)&&curiosity>=0&&curiosity<=1&&Number.isFinite(draw)&&draw>=0&&draw<1);
 assertExploration(archive,history.observer,tick);
 if(draw>=curiosity||archive.trials.some(t=>t.tick===tick))return {archive:copy(archive),trial:null};
 const affordances=currentAffordances(history,tick),known=new Set(archive.trials.map(t=>key(t.proposal)));
 const novel=candidates(archive,affordances,tick).filter(c=>!known.has(key(c)));
 if(!novel.length)return {archive:copy(archive),trial:null};
 const proposal=novel[Math.min(novel.length-1,Math.floor(draw/curiosity*novel.length))];
 return registerExplorationCandidate(archive,history,tick,proposal);
}
// Allows a previously tried candidate to be proposed again, without bypassing
// current affordances or the single trial per observer/tick boundary.
export function registerExplorationCandidate(archive,history,tick,proposal){
 check(archive?.observer===history?.observer&&nat(tick));
 assertExploration(archive,history.observer,tick);
 if(archive.trials.some(t=>t.tick===tick))return {archive:copy(archive),trial:null};
 const affordances=currentAffordances(history,tick);
 check(candidates(archive,affordances,tick).some(c=>eq(c,proposal)));
 const trial={id:'exploration:'+tick,tick,proposal:copy(proposal),affordances,outcome:null};
 const next={...copy(archive),trials:[...copy(archive.trials),trial]};assertExploration(next,history.observer,tick);
 return {archive:next,trial:copy(trial)};
}
export function explorationReport(archive,tick){
 assertExploration(archive,archive.observer,tick);
 return archive.trials.map(t=>{
  const x=t.outcome?readOutcome(t.outcome,archive.observer):null;
  const delta=x?x.after-x.before:null,uncertainty=x?x.beforeSigma+x.afterSigma:null;
  return {id:t.id,tick:t.tick,proposal:copy(t.proposal),status:x?'observed':'unobserved',...(t.appraisal?{appraisal:readAppraisal(t.appraisal,archive.observer)}:{}),outcome:x?{...x,delta,interval:[delta-uncertainty,delta+uncertainty]}:null};
 });
}

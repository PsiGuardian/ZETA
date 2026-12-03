// ORGANISATIO: durable host-only activity history. No assignment, execution, or peer-memory access.
import {participationState,reviseParticipation} from './participatio.mjs';
import {divisionPlan} from './divisio-operis.mjs';
import {observedSequences} from './imitatio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('ORGANISATIO boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0,finite=Number.isFinite,token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
const world=x=>identity(x)?.[1],number=x=>Number(identity(x)?.[2]);
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const eq=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const keys=(o,k)=>o&&Object.keys(o).sort().join(',')===k.slice().sort().join(',');
const goalFields=['subject','metric','unit','direction','threshold'];
function validateGoal(g){check(keys(g,goalFields)&&[g.subject,g.metric,g.unit].every(token)&&['increase','decrease'].includes(g.direction)&&finite(g.threshold)&&g.threshold>=0);}
export function organisationMeasurementEvent({observer,roundId,subject,tick,metric,unit,value,sigma=0}){
 check(identity(observer)&&typeof roundId==='string'&&/^participation:invitation:[1-9][0-9]*:[0-9]+$/.test(roundId)&&token(subject)&&nat(tick)&&token(metric)&&token(unit)&&finite(value)&&finite(sigma)&&sigma>=0&&finite(value-sigma)&&finite(value+sigma));
 return {id:'organisation:'+roundId+':'+tick,observer,subject,kind:'organisation-measurement',tick,signals:[{name:'round:'+roundId,unit:'label',value:1,sigma:0},{name:metric,unit,value,sigma}]};
}
function measurement(e,r){
 const v=e?.signals?.[1],g=r.goal;
 check(v&&e.subject===g.subject&&v.name===g.metric&&v.unit===g.unit&&eq(e,organisationMeasurementEvent({observer:e.observer,roundId:r.id,subject:e.subject,tick:e.tick,metric:v.name,unit:v.unit,value:v.value,sigma:v.sigma})));
 return v;
}
function outcome(r){
 if(!r.before||!r.after)return null;
 const a=measurement(r.before,r),b=measurement(r.after,r),d=(b.value-a.value)*(r.goal.direction==='increase'?1:-1),u=a.sigma+b.sigma;
 check(finite(d-u)&&finite(d+u));
 return {interval:[d-u,d+u],status:d-u>=r.goal.threshold?'effective':d+u<r.goal.threshold?'objective-unmet':'uncertain',observer:r.before.observer,beforeEvidence:r.before.id,afterEvidence:r.after.id,causalContribution:null};
}
function roundStatus(r,tick){
 if(r.interruption)return 'interrupted';
 if(r.after)return 'observed-result';
 if(r.completions.length===r.agreement.proposal.contributions.length)return 'awaiting-result';
 if(tick>r.agreement.proposal.latest)return 'expired';
 return 'active';
}
function witness(archive,sequence,tick){
 const g=observedSequences(archive,tick).find(g=>g.sequence===sequence&&g.length===1);check(g);
 const ids=new Set(g.steps.map(s=>s.evidenceId));
 return {version:1,observer:archive.observer,rows:cp(archive.rows.filter(r=>ids.has(r.id)))};
}
export function organisationWitness(archive,sequence,tick){return witness(archive,sequence,tick);}
function exactPerformance(r,actor,e,tick){
 const p=r.agreement.proposal,c=p.contributions.find(c=>c.actor===actor);
 check(c&&p.contributions.some(c=>c.actor===e.observer)&&e.rows?.length===1);
 const gs=observedSequences(e,tick),g=gs[0],s=g?.steps[0];
 check(gs.length===1&&g.length===1&&g.performerId===number(actor)&&g.subject===c.subject&&s.tick>=p.earliest&&s.tick<=p.latest&&s.sigma===0&&['modality','operation','parameter','unit','value'].every(k=>s[k]===c[k]));
 // Consent must be contemporaneous with the performed contribution, not a later review.
 const historical={...r.agreement,reviews:r.agreement.reviews.filter(x=>x.tick<=s.tick)};
 check(participationState(historical,s.tick).contributions.find(x=>x.actor===actor)?.status==='compatible'&&historical.reviews.some(x=>x.observer===actor&&x.tick===s.tick&&x.status==='compatible'));
 check(r.plan.edges.filter(x=>x[1]===actor).every(([a])=>r.completions.some(x=>x.actor===a&&x.tick<s.tick)));
 check(!r.completions.some(x=>x.actor===actor||x.sequence===g.sequence)&&(!r.before||r.before.tick<s.tick));
 return {actor,sequence:g.sequence,tick:s.tick,witness:cp(e)};
}
function reduce(book){
 check(keys(book,['version','scope','tick','events'])&&book.version===1&&token(book.scope)&&nat(book.tick)&&Array.isArray(book.events)&&book.events.length<=16384);
 const rounds=new Map(),used=new Set();let last=-1;
 for(const e of book.events){
  check(nat(e?.tick)&&e.tick>=last&&e.tick<=book.tick);last=e.tick;
  if(e.kind==='open'){
   check(keys(e,['kind','tick','agreement','edges','goal','parent'])&&e.agreement?.proposal&&e.parent!==undefined);
   const p=e.agreement.proposal;validateGoal(e.goal);check(p.tick+1===e.tick&&p.subject===e.goal.subject&&world(p.proposer)===book.scope&&!rounds.has(p.id)&&e.agreement.reviews.length===0);
   const state=participationState(e.agreement,e.tick);check(state.contributions.every(x=>x.status==='accepted'));
   if(e.parent!==null){const old=rounds.get(e.parent);check(old&&['interrupted','expired','observed-result'].includes(roundStatus(old,p.tick))&&(!old.interruption||old.interruption.tick<=p.tick)&&(!old.after||old.after.tick<=p.tick)&&eq(old.goal,e.goal)&&![...rounds.values()].some(r=>r.parent===e.parent));}
   const plan=divisionPlan(e.agreement,e.edges,e.tick);
   rounds.set(p.id,{id:p.id,parent:e.parent,goal:cp(e.goal),agreement:cp(e.agreement),plan,openedTick:e.tick,completions:[],before:null,after:null,interruption:null});continue;
  }
  const r=rounds.get(e.roundId);check(r&&e.tick>=r.openedTick&&!r.interruption&&!r.after);
  const p=r.agreement.proposal,participant=a=>p.contributions.some(c=>c.actor===a);
  if(e.kind==='review'){
   check(keys(e,['kind','tick','roundId','reviews'])&&Array.isArray(e.reviews)&&e.reviews.length>0&&e.reviews.every(x=>!r.completions.some(c=>c.actor===x.observer)));
   r.agreement=reviseParticipation(r.agreement,e.reviews,e.tick);
   const withdrawn=e.reviews.find(x=>x.status==='withdrawn');if(withdrawn)r.interruption={tick:e.tick,actor:withdrawn.observer,reason:'withdrawn'};
  }else if(e.kind==='completion'){
   check(keys(e,['kind','tick','roundId','actor','witness'])&&e.tick<=p.latest);
   const x=exactPerformance(r,e.actor,e.witness,e.tick),k=JSON.stringify([x.actor,x.sequence]);check(!used.has(k));used.add(k);r.completions.push(x);
  }else if(e.kind==='measure'){
   check(keys(e,['kind','tick','roundId','phase','event'])&&e.event?.tick===e.tick&&participant(e.event.observer)&&['before','after'].includes(e.phase));
   measurement(e.event,r);
   if(e.phase==='before'){check(!r.before&&!r.completions.length&&e.tick<p.earliest);r.before=cp(e.event);}
   else{check(r.before&&r.completions.length===p.contributions.length&&r.before.observer===e.event.observer&&e.tick>Math.max(...r.completions.map(x=>x.tick)));r.after=cp(e.event);outcome(r);}
  }else if(e.kind==='close-unmeasured'){
   check(keys(e,['kind','tick','roundId'])&&e.tick>p.latest&&r.completions.length===p.contributions.length);
   r.interruption={tick:e.tick,actor:null,reason:'measurement-window-closed'};
  }else{
   check(e.kind==='unavailable'&&keys(e,['kind','tick','roundId','actor'])&&participant(e.actor)&&!r.completions.some(c=>c.actor===e.actor)&&e.tick<=p.latest);
   r.interruption={tick:e.tick,actor:e.actor,reason:'absent-from-current-population'};
  }
 }
 return [...rounds.values()];
}
export function assertOrganisationHistory(book){reduce(book);return true;}
export function appendOrganisationEvent(previous,scope,tick,event=null){
 check(token(scope)&&nat(tick));
 if(previous){assertOrganisationHistory(previous);check(previous.scope===scope&&tick>=previous.tick);}
 const b=previous?cp(previous):{version:1,scope,tick,events:[]};b.tick=tick;
 if(event!==null){check(event.tick===tick);b.events.push(cp(event));}
 assertOrganisationHistory(b);return b;
}
export function organisationReport(book){
 return reduce(book).map(r=>({id:r.id,parent:r.parent,goal:cp(r.goal),openedTick:r.openedTick,status:roundStatus(r,book.tick),agreement:cp(r.agreement),plan:cp(r.plan),contributions:r.agreement.proposal.contributions.map(c=>({actor:c.actor,operation:c.operation,observation:cp(r.completions.find(x=>x.actor===c.actor)??null),individualMaterialEffect:null})),before:cp(r.before),after:cp(r.after),outcome:outcome(r),interruption:cp(r.interruption),executionAuthorized:false}));
}
// A pattern is an explicit communication candidate, not an assignment or global archive access.
export function organisationPatternOffer(book,roundId,i,h,tick,recipient,phys,{willingness,draw,busy=false,controlled=false}={}){
 check(i?.observer===h?.observer&&world(h.observer)===book.scope&&world(recipient)===book.scope&&recipient!==h.observer&&tick>=book.tick&&finite(willingness)&&willingness>=0&&willingness<=1&&finite(draw)&&draw>=0&&draw<1&&typeof busy==='boolean'&&typeof controlled==='boolean');
 if(busy||controlled||!finite(phys?.energy)||nativeExperimentalGoal({energy:phys.energy,vita:phys}).deficit>65||draw>=willingness)return null;
 const r=reduce(book).find(r=>r.id===roundId);
 if(!r||outcome(r)?.status!=='effective'||r.after.tick>=tick||r.before.observer!==i.observer)return null;
 const present=h.rows.some(e=>e.observer===i.observer&&e.tick===tick&&e.subject===recipient&&e.kind==='social-presence'&&e.signals.some(s=>s.name==='performer-id'&&s.unit==='native-id'&&s.value===number(recipient)&&s.sigma===0));
 if(!present)return null;
 // Personally witnessed every contribution, independent of stored host witness.
 for(const x of r.completions){let local;try{local=witness(i,x.sequence,tick);}catch(e){if(e instanceof RangeError)return null;throw e;}const a=observedSequences(local,tick)[0],b=observedSequences(x.witness,tick)[0];if(a.performerId!==b.performerId||a.subject!==b.subject||!['tick','modality','operation','parameter','unit','value','sigma'].every(k=>a.steps[0][k]===b.steps[0][k]))return null;}
 const cs=r.agreement.proposal.contributions,operations=new Map(cs.map(c=>[c.actor,c.operation]));
 return {sender:i.observer,recipient,tick,sourceRound:r.id,goal:cp(r.goal),activities:cs.map(c=>({operation:c.operation,modality:c.modality,parameter:c.parameter,unit:c.unit,value:c.value})),dependencies:r.plan.edges.map(([a,b])=>[operations.get(a),operations.get(b)]),status:'voluntary-pattern-offer',executionAuthorized:false};
}

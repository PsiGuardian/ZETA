// IMITATIO A: private observation and reconstruction, never a motor executor.
import {parameterEvidence} from './exploratio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('IMITATIO boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
const copy=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),order=(a,b)=>a<b?-1:a>b?1:0;
const sort=(a,b)=>a.tick-b.tick||order(a.id,b.id);
const sig=(name,unit,value,sigma=0)=>({name,unit,value,sigma});
const label=(name,value)=>sig(name+':'+value,'label',1);
export const isImitationEvent=r=>r?.kind==='imitation-step';
// Sensor must attest actual locally observable performance, not another agent's
// private plan, motor commands or internal memory. Labels describe observations.
export function imitationStepEvent({observer,sequence,subject,tick,performerId,index,length,modality,operation,parameter,unit,value,sigma=0}){
 check(identity(observer)&&token(sequence)&&token(subject)&&nat(tick)&&nat(performerId)&&performerId>0&&nat(index)&&nat(length)&&length>=1&&length<=8&&index<length&&token(modality)&&token(operation)&&token(parameter)&&token(unit)&&Number.isFinite(value)&&Number.isFinite(sigma)&&sigma>=0&&Number.isFinite(value-sigma)&&Number.isFinite(value+sigma));
 return {id:'imitation:'+sequence+':'+index,observer,subject,kind:'imitation-step',tick,signals:[label('sequence',sequence),sig('performer-id','native-id',performerId),sig('index','index',index),sig('length','count',length),label('modality',modality),label('operation',operation),label('parameter',parameter),sig('measurement',unit,value,sigma)]};
}
function decode(r,observer){
 check(isImitationEvent(r)&&r.observer===observer&&Array.isArray(r.signals));
 const lab=k=>{const a=r.signals.filter(s=>s.name.startsWith(k+':')&&s.unit==='label'&&s.sigma===0&&s.value===1);check(a.length===1);return a[0].name.slice(k.length+1);};
 const value=(name,unit)=>r.signals.find(s=>s.name===name&&s.unit===unit&&s.sigma===0)?.value;
 const m=r.signals.find(s=>s.name==='measurement');check(m);
 const p={observer,sequence:lab('sequence'),subject:r.subject,tick:r.tick,performerId:value('performer-id','native-id'),index:value('index','index'),length:value('length','count'),modality:lab('modality'),operation:lab('operation'),parameter:lab('parameter'),unit:m.unit,value:m.value,sigma:m.sigma};
 check(eq(r,imitationStepEvent(p)));return {...p,evidenceId:r.id};
}
function sequences(a,tick){
 check(a?.version===1&&identity(a.observer)&&nat(tick)&&Array.isArray(a.rows));
 const groups=new Map(),ids=new Set();let prior=null;
 for(const r of a.rows){
  check(nat(r.tick)&&r.tick<=tick&&!ids.has(r.id)&&(!prior||sort(prior,r)<0));ids.add(r.id);prior=r;
  const s=decode(r,a.observer),g=groups.get(s.sequence)??{sequence:s.sequence,subject:s.subject,performerId:s.performerId,length:s.length,steps:[]};
  check(g.subject===s.subject&&g.performerId===s.performerId&&g.length===s.length&&!g.steps.some(x=>x.index===s.index));
  g.steps.push(s);groups.set(s.sequence,g);
 }
 for(const g of groups.values()){
  g.steps.sort((a,b)=>a.index-b.index);
  check(g.steps.every((s,i)=>i===0||s.tick>=g.steps[i-1].tick));
 }
 return [...groups.values()].sort((a,b)=>order(a.sequence,b.sequence));
}
export function assertImitation(a,observer,tick){check(a?.observer===observer);sequences(a,tick);return true;}
export function updateImitation(previous,observer,events,tick){
 check(identity(observer)&&Array.isArray(events)&&nat(tick));
 if(previous!==null)assertImitation(previous,observer,tick);
 const fresh=events.filter(isImitationEvent).map(r=>copy(r)).sort(sort);
 check(fresh.every(r=>r.tick===tick&&r.observer===observer));
 const next={version:1,observer,rows:[...copy(previous?.rows??[]),...fresh]};
 assertImitation(next,observer,tick);return next;
}
export function imitationModels(a,tick){
 const own=Number(identity(a?.observer)?.[2]);
 return sequences(a,tick).filter(g=>g.performerId!==own&&g.steps.length===g.length).map(g=>copy(g));
}
// Exact parameter/unit matching to CURRENT locally observed affordances.
// Clamp the observed center into the observer's own available interval.
// This is an adaptation hypothesis, not a guarantee of anatomical feasibility.
export function imitationCandidates(a,history,tick){
 check(a?.observer===history?.observer&&Array.isArray(history.rows)&&history.rows.length<=4096);
 const params=new Map(),ambiguous=new Set();
 for(const r of history.rows){
  if(r.observer!==history.observer||r.tick!==tick)continue;
  const p=parameterEvidence(r);if(!p)continue;
  const k=JSON.stringify([p.subject,p.operation]);if(params.has(k))ambiguous.add(k);else params.set(k,p);
 }
 for(const k of ambiguous)params.delete(k);
 const subjects=[...new Set([...params.values()].map(p=>p.subject))].sort(order),out=[];
 for(const model of imitationModels(a,tick).slice(-128)){
  for(const subject of subjects){
   const steps=[];
   for(const s of model.steps){
    const p=params.get(JSON.stringify([subject,s.operation]));
    if(!p||p.parameter!==s.parameter||p.unit!==s.unit)break;
    const value=Math.min(p.max,Math.max(p.min,s.value));
    steps.push({operation:s.operation,parameter:s.parameter,unit:s.unit,value,adapted:value!==s.value,sourceEvidence:s.evidenceId,affordanceEvidence:p.id});
   }
   if(steps.length===model.length)out.push({model: model.sequence,subject,steps,status:'hypothesis-only',executionAuthorized:false});
   if(out.length>=128)return out;
  }
 }
 return out;
}
export function chooseImitation(a,h,tick,physiology,{busy=false,controlled=false,willingness,draw}={}){
 check(typeof busy==='boolean'&&typeof controlled==='boolean'&&Number.isFinite(willingness)&&willingness>=0&&willingness<=1&&Number.isFinite(draw)&&draw>=0&&draw<1);
 if(busy||controlled||!Number.isFinite(physiology?.energy)||nativeExperimentalGoal({energy:physiology.energy,vita:physiology}).deficit>65||draw>=willingness)return null;
 const c=imitationCandidates(a,h,tick);return c.length?copy(c[Math.min(c.length-1,Math.floor(draw/willingness*c.length))]):null;
}
// Compare complete observed sequences in the observer's private archive.
// No claim of causality or successful transmission. Different units, order,
// operations or parameters are not silently compared.
export function compareImitation(a,tick,modelId,realizationId){
 const all=sequences(a,tick),model=all.find(g=>g.sequence===modelId),own=all.find(g=>g.sequence===realizationId),self=Number(identity(a.observer)[2]);
 check(model&&own&&model.performerId!==self&&own.performerId===self&&model.length===model.steps.length&&own.length===own.steps.length&&model.length===own.length&&own.steps[0].tick>model.steps.at(-1).tick);
 const steps=model.steps.map((s,i)=>{
  const t=own.steps[i];check(s.operation===t.operation&&s.parameter===t.parameter&&s.unit===t.unit&&s.modality===t.modality);
  const delta=t.value-s.value,u=t.sigma+s.sigma;check(Number.isFinite(delta-u)&&Number.isFinite(delta+u));
  return {index:i,operation:s.operation,parameter:s.parameter,unit:s.unit,model:s.value,realization:t.value,delta,interval:[delta-u,delta+u],distinguishable:delta-u>0||delta+u<0};
 });
 return {model:modelId,realization:realizationId,steps,variantObserved:steps.some(s=>s.distinguishable),interpretation:'observed comparison, not proof of imitation, causal benefit or transmissibility'};
}

// Complete sequences actually observed by this individual, including self.
export function observedSequences(a,tick){return sequences(a,tick).filter(g=>g.steps.length===g.length).map(g=>copy(g));}

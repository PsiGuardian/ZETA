// TRADITIO VITALIS v1: trusted bilateral testimony, distinct from personal evidence.
import {regulationReport} from './regulatio.mjs';
const check=b=>{if(!b)throw RangeError('TRADITIO VITALIS boundary');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,255}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const ref=x=>id(x?.id)&&nat(x.revision)&&x.revision>0;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),copy=structuredClone,order=(a,b)=>a<b?-1:a>b?1:0;
const LIMIT=8,TTL=16;
const track=(m,id)=>m?.sustentatio?.tracks.find(t=>t.organismId===id);
const plan=(m,id)=>m?.sustentatio?.plans.find(t=>t.organismId===id);
const view=(m,id)=>m?.observations.find(v=>v.organismId===id);
const near=(a,b)=>a&&b&&Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z)<=3;
const visible=(t,bodyId,constituent)=>t?.frames.at(-1)?.sightings.some(r=>r.bodyId===bodyId&&eq(r.constituent,constituent)&&r.phase==='liquid'&&r.availableG>0);
const personal=(m,id,bodyId,constituent)=>plan(m,id)?.responses.filter(r=>r.bodyId===bodyId&&eq(r.constituent,constituent))??[];
const practiceKey=r=>JSON.stringify([r.teacher,r.bodyId,r.constituent.id,r.constituent.revision]);
// A source hint contains no private measurements, receipt identifiers or teacher physiology.
export function offerVitalPractice(m,teacher,learner,bodyId,constituent){
 if(!id(teacher)||!id(learner)||teacher===learner||!id(bodyId)||!ref(constituent))return null;
 const a=track(m,teacher),b=track(m,learner);
 if(!a||!b||view(m,teacher)?.motorPassive!==false||view(m,learner)?.motorPassive!==false||!near(a.frames.at(-1),b.frames.at(-1))||!visible(a,bodyId,constituent)||!visible(b,bodyId,constituent))return null;
 const evidence=personal(m,teacher,bodyId,constituent);
 if(!evidence.some(r=>r.improved>=2&&r.worsened===0)||evidence.some(r=>r.worsened>0))return null;
 return {version:1,scope:m.scope,tick:m.tick,revision:m.revision,teacher,learner,bodyId,constituent:copy(constituent),kind:'liquid-source-hint'};
}
function costs(m,organismId){
 // Per-barrier costs only: grams, work and credited work are independent units.
 return (m.intakes??[]).filter(r=>r.organismId===organismId).map(r=>({receiptId:r.nativeReceiptId,grams:r.grams,handlingWorkUJ:r.handlingWorkUJ,workCreditedUJ:r.workCreditedUJ}));
}
function ownOutcomes(m,organismId,r){
 const report=regulationReport(m.regulation,organismId);
 const a=(report?.associations??[]).filter(a=>a.tick===m.tick&&a.kind==='liquid-intake'&&a.receiptIds.length===1);
 const rows=[];
 for(const x of a){
  const receipt=(m.intakes??[]).find(q=>q.nativeReceiptId===x.receiptIds[0]&&q.organismId===organismId&&q.from===r.bodyId&&q.phase==='liquid'&&eq(q.constituent,r.constituent));
  if(receipt&&!rows.some(q=>q.receiptId===receipt.nativeReceiptId))rows.push({receiptId:receipt.nativeReceiptId,outcome:x.outcome,tick:m.tick});
 }
 return rows;
}
function derive(m,learners){
 return learners.map(l=>{
  const t=track(m,l.organismId),p=plan(m,l.organismId),v=view(m,l.organismId),recommendations=[];
  if(v?.motorPassive===false)for(const r of l.practices){
   if(r.outcomes.some(o=>o.outcome==='worsened')||!visible(t,r.bodyId,r.constituent))continue;
   const source=t.frames.at(-1).sightings.find(s=>s.bodyId===r.bodyId&&eq(s.constituent,r.constituent)&&s.phase==='liquid');
   const c=p?.candidates[0];
   if(!c||!eq(c.source.constituent,r.constituent)||c.source.observedPreference!==0||(source.availableG>=c.deficitG)!==(c.source.availableG>=c.deficitG)||personal(m,l.organismId,r.bodyId,r.constituent).some(q=>q.worsened>0))continue;
   // At most a neutral tie-break; personal positive or negative evidence wins.
   if(personal(m,l.organismId,r.bodyId,r.constituent).some(q=>q.improved>0)||personal(m,l.organismId,c.source.bodyId,c.source.constituent).some(q=>q.improved>0))continue;
   recommendations.push({bodyId:r.bodyId,constituent:copy(r.constituent),position:copy(source.position),teacher:r.teacher,status:'testimony-proposed',accessConfirmed:false});
  }
  recommendations.sort((a,b)=>order(a.bodyId,b.bodyId)||order(a.teacher,b.teacher));
  return {organismId:l.organismId,recommendation:recommendations[0]??null,costs:costs(m,l.organismId)};
 });
}
export function updateVitalTradition(previous,current,exchanges=[]){
 check(current?.sustentatio&&Array.isArray(exchanges)&&exchanges.length<=64);
 if(previous!==null)check(previous.scope===current.scope&&previous.tick===current.tick-1&&previous.revision<current.revision);
 const prior=previous?.vitalTradition,old=new Map((prior?.learners??[]).map(l=>[l.organismId,l])),learners=[];
 for(const t of current.sustentatio.tracks){
  const p=old.get(t.organismId),practices=p&&p.actorId===t.actorId?copy(p.practices.filter(r=>current.tick-r.heardTick<=TTL)):[];
  for(const r of practices)if(current.tick>r.heardTick)for(const x of ownOutcomes(current,t.organismId,r))if(!r.outcomes.some(o=>o.receiptId===x.receiptId))r.outcomes.push(x);
  learners.push({organismId:t.organismId,actorId:t.actorId,practices});
 }
 const used=new Set();
 for(const x of exchanges){
  check(previous&&x?.teacherConsent===true&&x.learnerConsent===true&&x.localEncounterAttested===true);
  const o=x.offer,expected=offerVitalPractice(previous,o?.teacher,o?.learner,o?.bodyId,o?.constituent);
  check(expected&&eq(expected,o));
  const a=track(current,o.teacher),b=track(current,o.learner),l=learners.find(l=>l.organismId===o.learner);
  check(a&&b&&l&&a.actorId===track(previous,o.teacher).actorId&&b.actorId===track(previous,o.learner).actorId&&view(current,o.teacher)?.motorPassive===false&&view(current,o.learner)?.motorPassive===false&&near(a.frames.at(-1),b.frames.at(-1))&&visible(b,o.bodyId,o.constituent)&&!used.has(o.learner));
  used.add(o.learner);
  const r={teacher:o.teacher,bodyId:o.bodyId,constituent:copy(o.constituent),heardTick:current.tick,heardRevision:current.revision,outcomes:[]};
  check(!l.practices.some(p=>practiceKey(p)===practiceKey(r)));
  l.practices.push(r);l.practices=l.practices.slice(-LIMIT);
 }
 learners.sort((a,b)=>order(a.organismId,b.organismId));
 const memory={version:1,scope:current.scope,tick:current.tick,revision:current.revision,learners,plans:derive(current,learners)};
 assertVitalTradition(memory,current);return memory;
}
export function assertVitalTradition(memory,current){
 check(memory?.version===1&&memory.scope===current.scope&&memory.tick===current.tick&&memory.revision===current.revision&&Array.isArray(memory.learners)&&memory.learners.length===current.sustentatio.tracks.length);
 const ids=new Set(current.receiptIds??[]);
 for(const [i,l] of memory.learners.entries()){
  const t=current.sustentatio.tracks[i];check(l.organismId===t.organismId&&l.actorId===t.actorId&&Array.isArray(l.practices)&&l.practices.length<=LIMIT&&new Set(l.practices.map(practiceKey)).size===l.practices.length);
  for(const r of l.practices){
   check(id(r.teacher)&&r.teacher!==l.organismId&&id(r.bodyId)&&ref(r.constituent)&&nat(r.heardTick)&&r.heardTick<=current.tick&&current.tick-r.heardTick<=TTL&&nat(r.heardRevision)&&r.heardRevision<=current.revision&&Array.isArray(r.outcomes)&&r.outcomes.length<=TTL*64&&new Set(r.outcomes.map(o=>o.receiptId)).size===r.outcomes.length);
   for(const o of r.outcomes)check(ids.has(o.receiptId)&&nat(o.tick)&&o.tick>r.heardTick&&o.tick<=current.tick&&['improved','worsened','unchanged'].includes(o.outcome));
   if(r.heardTick<current.tick)check(eq(r.outcomes.filter(o=>o.tick===current.tick),ownOutcomes(current,l.organismId,r)));
   else {const teacher=track(current,r.teacher);
    check(!r.outcomes.length&&r.heardRevision===current.revision&&teacher&&view(current,r.teacher)?.motorPassive===false&&view(current,l.organismId)?.motorPassive===false&&near(teacher.frames.at(-1),t.frames.at(-1))&&visible(t,r.bodyId,r.constituent));
   }
  }
 }
 check(eq(memory.plans,derive(current,memory.learners)));return true;
}
export function vitalPracticeDestination(memory,organismId,{tick,revision}){
 if(memory?.tick!==tick||memory.revision!==revision)return null;
 return copy(memory.plans.find(p=>p.organismId===organismId)?.recommendation?.position??null);
}

// Physical fabrication learning is disjoint from detached FAB-C23 learning.
const check=b=>{if(!b)throw RangeError('physical fabrication learning boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0,id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x),digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),actor=x=>typeof x==='string'&&/^.+:human:[1-9][0-9]*$/.test(x),cp=structuredClone;
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
const eq=(a,b)=>JSON.stringify(canon(a))===JSON.stringify(canon(b));
const fields=(x,k)=>check(x&&Object.keys(x).sort().join(',')===k.slice().sort().join(','));
const kinds=['materialize-solid-stock','funded-constrain','cut-solid-body','funded-attach-joint','release-constraint'];
export function validatePhysicalFabrication(x){
 fields(x,['contract','id','observer','scope','transactionTick','provenance','sourceProvenance','baseRevision','finalRevision','status','workUJ','reason','operations','resources','changes',...(x?.instrument!==undefined?['instrument']:[])]);
 check(x.contract==='FABRICATIO-physical-observation-v1'&&id(x.id)&&actor(x.observer)&&id(x.scope)&&nat(x.transactionTick)&&digest(x.provenance)&&(x.sourceProvenance===null||digest(x.sourceProvenance))&&nat(x.baseRevision)&&nat(x.finalRevision)&&nat(x.workUJ));
 check(Array.isArray(x.operations)&&x.operations.length>=1&&x.operations.length<=32&&x.operations.every(k=>kinds.includes(k))&&Array.isArray(x.resources)&&x.resources.length>=1&&x.resources.length<=128);
 for(const r of x.resources){fields(r,['slotId','massG']);check(id(r.slotId)&&nat(r.massG)&&r.massG>0);}check(new Set(x.resources.map(r=>r.slotId)).size===x.resources.length);
 check(Array.isArray(x.changes)&&x.changes.length<=256&&new Set(x.changes.map(r=>r.slotId)).size===x.changes.length);
 for(const r of x.changes){fields(r,['slotId','beforeMassG','afterMassG']);check(id(r.slotId)&&[r.beforeMassG,r.afterMassG].every(v=>v===null||nat(v))&&(r.beforeMassG!==null||r.afterMassG!==null));}
 if(x.status==='committed')check(x.reason===null&&x.finalRevision===x.baseRevision+x.operations.length&&x.changes.reduce((s,r)=>s+BigInt(r.afterMassG??0)-BigInt(r.beforeMassG??0),0n)===0n);
 else check(x.status==='refused'&&typeof x.reason==='string'&&x.reason.length>0&&x.reason.length<=4096&&x.finalRevision===x.baseRevision&&x.workUJ===0&&x.changes.length===0);
 if(x.instrument!==undefined){
  const i=x.instrument;fields(i,['hypothesisDigest','sourceEvidence','accessEvidence','leaseId','instrumentBodyId','targetBodyId','newBodyId','constitutive','fragments']);
  check(digest(i.hypothesisDigest)&&id(i.leaseId)&&typeof i.sourceEvidence==='string'&&i.sourceEvidence.length>0&&i.sourceEvidence.length<=256&&Array.isArray(i.accessEvidence)&&i.accessEvidence.length===2&&i.accessEvidence.every(s=>typeof s==='string'&&s.length>0&&s.length<=256)&&[i.instrumentBodyId,i.targetBodyId,i.newBodyId].every(id)&&new Set([i.instrumentBodyId,i.targetBodyId,i.newBodyId]).size===3);
  check(eq(x.operations,['funded-constrain','cut-solid-body','release-constraint'])&&x.resources.length===2&&[i.instrumentBodyId,i.targetBodyId].every(id=>x.resources.some(r=>r.slotId===id))&&Array.isArray(i.fragments));
  if(x.status==='committed'){
   check(i.constitutive?.admissible===true&&i.fragments.length===2);
   for(const f of i.fragments){fields(f,['bodyId','massKg']);check(id(f.bodyId)&&Number.isFinite(f.massKg)&&f.massKg>0);}
   check(new Set(i.fragments.map(f=>f.bodyId)).size===2&&[i.targetBodyId,i.newBodyId].every(id=>i.fragments.some(f=>f.bodyId===id)));
   check(Math.abs(i.fragments.reduce((n,f)=>n+f.massKg*1000,0)-x.resources.find(r=>r.slotId===i.targetBodyId).massG)<=1e-6);
   for(const f of i.fragments)check(x.changes.some(c=>c.slotId===f.bodyId&&Math.abs(c.afterMassG-f.massKg*1000)<=1e-6));
  }else check(i.constitutive===null&&i.fragments.length===0);
 }
 return true;
}
export function assertPhysicalFabrication(a,observer,tick){
 check(a?.version===1&&a.observer===observer&&actor(observer)&&nat(tick)&&Array.isArray(a.rows));let last=-1;const ids=new Set(),proofs=new Set();
 for(const r of a.rows){fields(r,['observedTick','experience']);const x=r.experience;validatePhysicalFabrication(x);const k=JSON.stringify([x.scope,x.id]);check(x.observer===observer&&nat(r.observedTick)&&r.observedTick>=last&&r.observedTick<=tick&&x.transactionTick<=r.observedTick&&!ids.has(k)&&!proofs.has(x.provenance));ids.add(k);proofs.add(x.provenance);last=r.observedTick;}return true;
}
export function learnPhysicalFabrication(previous,observer,x,tick){
 validatePhysicalFabrication(x);check(x.observer===observer&&nat(tick)&&x.transactionTick<=tick);
 const a=previous?cp(previous):{version:1,observer,rows:[]};assertPhysicalFabrication(a,observer,tick);
 const old=a.rows.find(r=>r.experience.scope===x.scope&&r.experience.id===x.id);if(old){check(eq(old.experience,x));return a;}
 a.rows.push({observedTick:tick,experience:cp(x)});assertPhysicalFabrication(a,observer,tick);return a;
}
export function physicalFabricationReport(a,tick){
 assertPhysicalFabrication(a,a.observer,tick);
 return a.rows.map(r=>cp(r)); // exact evidence, not a universal tariff or physical equivalence
}

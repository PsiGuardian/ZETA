// Private receipt-derived manipulation experience, distinct from motor intention.
const cp=structuredClone,check=b=>{if(!b)throw RangeError('MANIPULATIO learning boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0,id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x),vec=x=>Array.isArray(x)&&x.length===3&&x.every(Number.isFinite);
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x,eq=(a,b)=>JSON.stringify(canon(a))===JSON.stringify(canon(b));
export function validateManipulationExperience(x){
 check(x?.contract==='MANIPULATIO-local-observation-v1'&&id(x.id)&&id(x.scope)&&typeof x.observer==='string'&&/^.+:human:[1-9][0-9]*$/.test(x.observer)&&/^[a-f0-9]{64}$/.test(x.provenance)&&nat(x.transactionTick)&&nat(x.observedTick)&&x.transactionTick<=x.observedTick&&nat(x.baseRevision)&&x.finalRevision===x.baseRevision+1&&['hold','move','release'].includes(x.kind));
 const m=x.measurement;
 check(m&&[m.group,m.bodyId,m.manipulatorBody].every(id)&&m.bodyId!==m.manipulatorBody&&vec(m.beforeM)&&vec(m.afterM)&&m.afterM.every((v,i)=>Number.isFinite(v-m.beforeM[i]))&&nat(m.workUJ)&&Number.isFinite(m.durationS)&&m.durationS>=0&&m.durationS<=.1&&Array.isArray(m.grips)&&m.grips.length>=1&&m.grips.length<=8&&new Set(m.grips.map(g=>g.id)).size===m.grips.length&&m.grips.every(g=>id(g.id)&&typeof g.status==='string'&&g.status.length>0&&g.status.length<=64&&(g.reason===null||typeof g.reason==='string'&&g.reason.length<=256))&&Array.isArray(m.nativeContactReports)&&m.nativeContactReports.length<=128);
 check(x.kind==='move'?m.durationS>0&&m.nativeContactReports.length>0:m.durationS===0&&m.nativeContactReports.length===0&&m.grips.every(g=>g.status===(x.kind==='hold'?'active':'released')));
 return true;
}
export function assertManipulationLearning(a,observer,tick){
 check(a?.version===1&&a.observer===observer&&nat(tick)&&Array.isArray(a.rows));let last=-1;const ids=new Set(),proofs=new Set();
 for(const x of a.rows){validateManipulationExperience(x);const k=JSON.stringify([x.scope,x.id]);check(x.observer===observer&&x.observedTick>=last&&x.observedTick<=tick&&!ids.has(k)&&!proofs.has(x.provenance));ids.add(k);proofs.add(x.provenance);last=x.observedTick;}return true;
}
export function learnManipulation(previous,observer,x,tick){
 validateManipulationExperience(x);check(x.observer===observer&&x.observedTick===tick);
 const a=previous?cp(previous):{version:1,observer,rows:[]};assertManipulationLearning(a,observer,tick);
 const old=a.rows.find(r=>r.id===x.id&&r.scope===x.scope);if(old){check(eq({...old,observedTick:tick},x));return a;}
 a.rows.push(cp(x));assertManipulationLearning(a,observer,tick);return a;
}
export function manipulationReport(a,tick){
 assertManipulationLearning(a,a.observer,tick);
 return a.rows.map(x=>({...cp(x),evaluation:{displacementM:x.measurement.afterM.map((v,i)=>v-x.measurement.beforeM[i]),activeConstraints:x.measurement.grips.filter(g=>g.status==='active').length,inactiveConstraints:x.measurement.grips.filter(g=>g.status!=='active').length,heldAtBoundary:x.measurement.grips.every(g=>g.status==='active')},interpretation:'native measured outcome at transaction boundary, not a proof of causal motor skill'}));
}

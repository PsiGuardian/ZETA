// SYNERGIA: finite native campaign evidence, distinct from live transactions.
const check=b=>{if(!b)throw RangeError('SYNERGIA boundary');};
const cp=structuredClone,nat=x=>Number.isSafeInteger(x)&&x>=0,id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x),digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function validateSynergia(x){
 check(x?.contract==='PRAXIS-local-campaign-v1'&&id(x.id)&&typeof x.observer==='string'&&nat(x.tick)&&digest(x.provenance)&&digest(x.providerDigest)&&Array.isArray(x.contextDigests)&&x.contextDigests.every(digest));
 const r=x.report;check(r?.contractVersion===1&&r.committed===false&&id(r.campaignId)&&Array.isArray(r.objectives)&&r.objectives.length>0&&Array.isArray(r.contexts)&&r.contexts.length>0&&r.contexts.length===x.contextDigests.length&&Array.isArray(r.candidates)&&r.candidates.length>0&&Array.isArray(r.results)&&r.results.length===r.contexts.length*r.candidates.length&&r.results.length<=32);
 if(x.programs!==undefined)check(Array.isArray(x.programs)&&x.programs.length===r.candidates.length&&x.programs.every((p,i)=>p.id===r.candidates[i].candidateId&&p.program?.version===1));
 const contexts=new Set(r.contexts.map(c=>c.id)),candidates=new Set(r.candidates.map(c=>c.candidateId)),seen=new Set();check(contexts.size===r.contexts.length&&candidates.size===r.candidates.length);
 for(const t of r.results){
  const k=JSON.stringify([t.contextId,t.candidateId]);check(contexts.has(t.contextId)&&candidates.has(t.candidateId)&&!seen.has(k));seen.add(k);
  if(t.status==='refused')check(typeof t.reason==='string'&&t.reason.length>0&&t.workUJ===null&&t.durationS===null&&t.objectives.length===0);
  else{
   check(['effective','objective-unmet'].includes(t.status)&&nat(t.workUJ)&&Number.isFinite(t.durationS)&&t.durationS>=0&&t.receipt?.workUJ===t.workUJ&&t.receipt.physicalDurationS===t.durationS&&Array.isArray(t.objectives)&&t.objectives.length===r.objectives.length&&t.objectives.every((o,i)=>eq(o.objective,r.objectives[i])&&typeof o.passed==='boolean')&&(t.status==='effective')===t.objectives.every(o=>o.passed));
  }
 }
 return true;
}
export function assertSynergia(a,observer,tick){
 check(a?.version===1&&a.observer===observer&&nat(tick)&&Array.isArray(a.rows));let last=-1;const ids=new Set(),proofs=new Set();
 for(const x of a.rows){validateSynergia(x);check(x.observer===observer&&x.tick>=last&&x.tick<=tick&&!ids.has(x.id)&&!proofs.has(x.provenance));ids.add(x.id);proofs.add(x.provenance);last=x.tick;}return true;
}
export function learnSynergia(previous,observer,x,tick){
 validateSynergia(x);check(x.observer===observer&&x.tick===tick);const a=previous?cp(previous):{version:1,observer,rows:[]};assertSynergia(a,observer,tick);
 const old=a.rows.find(r=>r.id===x.id);if(old){check(eq({...old,tick},x));return a;}
 a.rows.push(cp(x));assertSynergia(a,observer,tick);return a;
}
export function synergiaReport(a,tick){
 assertSynergia(a,a.observer,tick);
 return a.rows.map(x=>({id:x.id,provenance:x.provenance,objectives:cp(x.report.objectives),programs:cp(x.programs??null),contexts:x.report.contexts.map((c,i)=>({id:c.id,digest:x.contextDigests[i],alternatives:x.report.results.filter(t=>t.contextId===c.id).map(t=>({candidateId:t.candidateId,status:t.status,workUJ:t.workUJ,durationS:t.durationS,reason:t.reason??null,objectives:cp(t.objectives),nativeReceipt:cp(t.receipt??null)}))})),executionAuthorized:false,causalSynergy:null,interpretation:'observed finite sandbox alternatives, not universal function or isolated effect of a connection'}));
}

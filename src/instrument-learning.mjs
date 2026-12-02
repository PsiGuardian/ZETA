// INS-C24 observations: sandbox evidence, not live performance or a universal tool catalogue.
const check=b=>{if(!b)throw RangeError('INS-C24 learning boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0,id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x),actor=x=>typeof x==='string'&&/^.+:human:[1-9][0-9]*$/.test(x),digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x),cp=structuredClone;
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
const key=x=>JSON.stringify(canon(x)),eq=(a,b)=>key(a)===key(b);
const fields=(x,k)=>check(x&&Object.keys(x).sort().join(',')===k.slice().sort().join(','));
function json(x,depth=0){check(depth<=24);if(x===null||typeof x==='boolean')return;if(typeof x==='string'){check(x.length<=4096);return;}if(typeof x==='number'){check(Number.isFinite(x));return;}check(x&&typeof x==='object'&&Object.keys(x).length<=4096);for(const v of Object.values(x))json(v,depth+1);}
function refusal(r){check(r&&typeof r.reason==='string'&&r.reason.length>0&&r.reason.length<=4096&&id(r.command?.id)&&id(r.command?.kind));}
export function validateInstrumentExperience(x){
 fields(x,['contract','id','observer','observedTick','provenance','context','evidence']);
 check(x.contract==='INS-C24-local-observation-v1'&&id(x.id)&&actor(x.observer)&&nat(x.observedTick)&&digest(x.provenance));
 const c=x.context,e=x.evidence;fields(c,['baselineDigest','geometry','materialDigest','providerDigest']);
 check(digest(c.baselineDigest)&&digest(c.materialDigest)&&digest(c.providerDigest));json(c.geometry);
 check(c.geometry?.contract==='C20-observed-composition'&&c.geometry.rootRole==='instrument'&&Array.isArray(c.geometry.parts)&&c.geometry.parts.length===2);
 const roles=new Map(c.geometry.parts.map(p=>[p.role,p]));check(roles.has('instrument')&&roles.has('target')&&[...roles.values()].every(p=>Number.isFinite(p.observedMassKg)&&p.observedMassKg>0));
 json(e);check(e?.version===1&&e.contract==='INS-C24-experiment-evidence'&&id(e.worldId)&&nat(e.baselineRevision)&&c.geometry.worldId===e.worldId&&c.geometry.physicalRevision===e.baselineRevision&&e.personalEvidence===false&&e.autonomousDiscovery===null&&e.selection===null);
 const p=e.protocol;check(id(p?.actorId)&&id(p.instrumentBodyId)&&id(p.targetBodyId)&&id(p.newBodyId)&&new Set([p.instrumentBodyId,p.targetBodyId,p.newBodyId]).size===3&&id(p.namespace));
 const a=e.control,b=e.instrumented,k=e.comparison;
 check(a?.status==='native-refused'&&a.workSpentUJ===0);refusal(a.refusal);check(a.refusal.command.kind==='cut-solid-body');
 check(nat(b?.workSpentUJ)&&Array.isArray(b.fragments)&&Array.isArray(b.receiptIds)&&b.receiptIds.every(id)&&new Set(b.receiptIds).size===b.receiptIds.length);
 if(b.status==='native-partition-realized-in-sandbox'){
  check(b.refusal===null&&b.receiptIds.length===2&&b.nativeConstitutive?.admissible===true&&b.fragments.length===2&&b.fragments.every(f=>Number.isFinite(f.massKg)&&f.massKg>0));
  const mass=roles.get('target').observedMassKg;check(Math.abs(b.fragments.reduce((n,f)=>n+f.massKg,0)-mass)<=1e-9*Math.max(1,mass));
 }else{check(b.status==='native-refused'&&b.fragments.length===0&&b.nativeConstitutive===null&&b.receiptIds.length<=1);refusal(b.refusal);check(b.refusal.command.kind===(b.receiptIds.length?'cut-solid-body':'funded-constrain'));}
 check(k?.controlKind==='same-partition-request-without-active-grip'&&k.workDeltaUJ===b.workSpentUJ&&k.observedPartitionDifference===b.fragments.length&&k.efficiencyGain===null&&k.directManualAlternative===null);
 return true;
}
export function assertInstrumentLearning(a,observer,tick){
 check(a?.version===1&&a.observer===observer&&actor(observer)&&nat(tick)&&Array.isArray(a.rows));let last=-1;const ids=new Set(),proofs=new Set();
 for(const x of a.rows){validateInstrumentExperience(x);check(x.observer===observer&&x.observedTick>=last&&x.observedTick<=tick&&!ids.has(x.id)&&!proofs.has(x.provenance));ids.add(x.id);proofs.add(x.provenance);last=x.observedTick;}return true;
}
export function learnInstrumentExperience(previous,observer,x,tick){
 validateInstrumentExperience(x);check(x.observer===observer&&x.observedTick===tick);
 const a=previous?cp(previous):{version:1,observer,rows:[]};assertInstrumentLearning(a,observer,tick);
 const old=a.rows.find(r=>r.id===x.id);if(old){check(eq({...old,observedTick:tick},x));return a;}
 a.rows.push(cp(x));assertInstrumentLearning(a,observer,tick);return a;
}
export function instrumentFunctionReport(a,tick){
 assertInstrumentLearning(a,a.observer,tick);const groups=new Map();
 for(const x of a.rows){
  const e=x.evidence,p=e.protocol,{namespace,newBodyId,...protocol}=p,k=key([x.context,protocol]);
  const g=groups.get(k)??{context:cp(x.context),protocol:cp(protocol),effect:'partition',realized:0,refused:0,controlRefusals:[],instrumentedRefusals:[],observedWorkUJ:[],evidenceIds:[]};groups.set(k,g);
  const b=e.instrumented;g.evidenceIds.push(x.id);g.controlRefusals.push(e.control.refusal.reason);
  g.observedWorkUJ.push({id:x.id,status:b.status,workUJ:b.workSpentUJ});
  if(b.status==='native-partition-realized-in-sandbox')g.realized++;else{g.refused++;g.instrumentedRefusals.push({stage:b.refusal.command.kind,reason:b.refusal.reason});}
 }
 return [...groups.values()].map(g=>({...g,status:g.realized?'contextual-function-observed-in-sandbox':'function-not-demonstrated',executionAuthorized:false,efficiencyGain:null}));
}

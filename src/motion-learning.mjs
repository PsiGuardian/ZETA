// Private native motion evidence; displacement is not proof of self-caused progress.
const check=b=>{if(!b)throw RangeError('MOTUS CONTINUUS learning boundary');};
const cp=structuredClone,nat=x=>Number.isSafeInteger(x)&&x>=0,id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x),vec=x=>Array.isArray(x)&&x.length===3&&x.every(Number.isFinite);
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
const eq=(a,b)=>JSON.stringify(canon(a))===JSON.stringify(canon(b));
export function validateMotionExperience(x){
 check(x&&Object.keys(x).sort().join(',')==='baseRevision,contract,finalRevision,id,measurement,observedTick,observer,provenance,scope,transactionTick'&&x.contract==='MOTUS-local-observation-v1'&&id(x.id)&&id(x.scope)&&typeof x.observer==='string'&&/^.+:human:[1-9][0-9]*$/.test(x.observer)&&/^[a-f0-9]{64}$/.test(x.provenance)&&nat(x.observedTick)&&nat(x.transactionTick)&&x.transactionTick<=x.observedTick&&nat(x.baseRevision)&&x.finalRevision===x.baseRevision+1);
 const m=x.measurement;
 check(m&&Object.keys(m).sort().join(',')==='after,before,bodyId,deltaM,durationS,substeps,workUJ'&&id(m.bodyId)&&[m.before,m.after,m.deltaM].every(vec)&&m.deltaM.every((v,i)=>v===m.after[i]-m.before[i])&&Number.isFinite(m.durationS)&&m.durationS>0&&m.durationS<=1+1e-9&&nat(m.substeps)&&m.substeps>=1&&m.substeps<=128&&nat(m.workUJ));return true;
}
export function assertMotionLearning(a,observer,tick){
 check(a?.version===1&&a.observer===observer&&nat(tick)&&Array.isArray(a.rows));let last=-1;const ids=new Set(),proofs=new Set();
 for(const x of a.rows){validateMotionExperience(x);const k=JSON.stringify([x.scope,x.id]);check(x.observer===observer&&x.observedTick>=last&&x.observedTick<=tick&&!ids.has(k)&&!proofs.has(x.provenance));ids.add(k);proofs.add(x.provenance);last=x.observedTick;}return true;
}
export function learnMotion(previous,observer,x,tick){
 validateMotionExperience(x);check(x.observer===observer&&x.observedTick===tick);
 const a=previous?cp(previous):{version:1,observer,rows:[]};assertMotionLearning(a,observer,tick);
 const old=a.rows.find(r=>r.scope===x.scope&&r.id===x.id);if(old){check(eq({...old,observedTick:tick},x));return a;}
 a.rows.push(cp(x));assertMotionLearning(a,observer,tick);return a;
}
export function motionReport(a,tick){assertMotionLearning(a,a.observer,tick);return cp(a.rows);}

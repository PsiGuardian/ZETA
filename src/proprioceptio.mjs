// PROPRIOCEPTIO: immutable observer-local native joint measurements.
const cp=structuredClone,check=b=>{if(!b)throw RangeError('PROPRIOCEPTIO boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0,id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x),finite=Number.isFinite;
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x,eq=(a,b)=>JSON.stringify(canon(a))===JSON.stringify(canon(b));
export function validateProprioception(x){
 check(x?.contract==='GESTUS-local-observation-v1'&&id(x.id)&&id(x.scope)&&typeof x.observer==='string'&&/^.+:human:[1-9][0-9]*$/.test(x.observer)&&/^[a-f0-9]{64}$/.test(x.provenance)&&nat(x.transactionTick)&&nat(x.observedTick)&&x.transactionTick<=x.observedTick&&nat(x.baseRevision)&&x.finalRevision===x.baseRevision+1&&finite(x.durationS)&&x.durationS>0&&x.durationS<=1+1e-9&&nat(x.workUJ)&&Array.isArray(x.measurements)&&x.measurements.length>=1&&x.measurements.length<=16&&new Set(x.measurements.map(m=>m.jointId)).size===x.measurements.length);
 for(const m of x.measurements)check(id(m.jointId)&&['rad','m'].includes(m.unit)&&finite(m.target)&&finite(m.before)&&(m.status==='observed'?finite(m.after)&&finite(m.error)&&m.error===m.target-m.after:m.status==='joint-unavailable'&&m.after===null&&m.error===null));
 return true;
}
export function assertProprioception(a,observer,tick){
 check(a?.version===1&&a.observer===observer&&nat(tick)&&Array.isArray(a.rows));const ids=new Set(),proofs=new Set();let last=-1;
 for(const x of a.rows){validateProprioception(x);const k=JSON.stringify([x.scope,x.id]);check(x.observer===observer&&x.observedTick>=last&&x.observedTick<=tick&&!ids.has(k)&&!proofs.has(x.provenance));ids.add(k);proofs.add(x.provenance);last=x.observedTick;}return true;
}
export function learnProprioception(previous,observer,x,tick){
 validateProprioception(x);check(x.observer===observer&&x.observedTick===tick);
 const a=previous?cp(previous):{version:1,observer,rows:[]};assertProprioception(a,observer,tick);const old=a.rows.find(r=>r.id===x.id&&r.scope===x.scope);
 if(old){check(eq({...old,observedTick:tick},x));return a;}a.rows.push(cp(x));assertProprioception(a,observer,tick);return a;
}
export function proprioceptionReport(a,tick){
 assertProprioception(a,a.observer,tick);return a.rows.map(x=>({...cp(x),evaluation:x.measurements.map(m=>({jointId:m.jointId,unit:m.unit,initialError:m.target-m.before,residual:m.error,absoluteErrorChange:m.error===null?null:Math.abs(m.error)-Math.abs(m.target-m.before),status:m.status==='joint-unavailable'?'unavailable':Math.abs(m.error)<Math.abs(m.target-m.before)?'closer':Math.abs(m.error)>Math.abs(m.target-m.before)?'farther':'unchanged'})),interpretation:'measured error change, not isolated causal motor learning'}));
}

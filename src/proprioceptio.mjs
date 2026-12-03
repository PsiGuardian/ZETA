import {validateLoads} from './sensorimotor-regulatio.mjs';
import {parameterEvidence} from './exploratio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
// PROPRIOCEPTIO: immutable observer-local native joint measurements.
const cp=structuredClone,check=b=>{if(!b)throw RangeError('PROPRIOCEPTIO boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0,id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x),finite=Number.isFinite;
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x,eq=(a,b)=>JSON.stringify(canon(a))===JSON.stringify(canon(b));
export function validateProprioception(x){
 check(x?.contract==='GESTUS-local-observation-v1'&&id(x.id)&&id(x.scope)&&typeof x.observer==='string'&&/^.+:human:[1-9][0-9]*$/.test(x.observer)&&/^[a-f0-9]{64}$/.test(x.provenance)&&nat(x.transactionTick)&&nat(x.observedTick)&&x.transactionTick<=x.observedTick&&nat(x.baseRevision)&&x.finalRevision===x.baseRevision+1&&finite(x.durationS)&&x.durationS>0&&x.durationS<=1+1e-9&&nat(x.workUJ)&&Array.isArray(x.measurements)&&x.measurements.length>=1&&x.measurements.length<=16&&new Set(x.measurements.map(m=>m.jointId)).size===x.measurements.length);
 for(const m of x.measurements)check(id(m.jointId)&&['rad','m'].includes(m.unit)&&finite(m.target)&&finite(m.before)&&(m.status==='observed'?finite(m.after)&&finite(m.error)&&m.error===m.target-m.after:m.status==='joint-unavailable'&&m.after===null&&m.error===null));
 if(x.coordination!==undefined){
  const c=x.coordination;check(c&&Array.isArray(c.groups)&&c.groups.length>=1&&c.groups.length<=2&&new Set(c.groups.map(g=>g.group)).size===c.groups.length&&Array.isArray(c.nativeContactReports)&&c.nativeContactReports.length<=128&&Array.isArray(c.actuationReceipts)&&c.actuationReceipts.length<=4096);
  if(c.loads!==undefined)validateLoads(c.loads,c,x.measurements);
  for(const g of c.groups){check([g.group,g.bodyId,g.manipulatorBody].every(id)&&Array.isArray(g.chain)&&g.chain.length>=1&&g.chain.length<=32&&g.chain.every(id)&&Array.isArray(g.beforeM)&&g.beforeM.length===3&&g.beforeM.every(finite)&&Array.isArray(g.afterM)&&g.afterM.length===3&&g.afterM.every(finite)&&Array.isArray(g.grips)&&g.grips.length>=1&&g.grips.length<=8&&g.grips.every(g=>id(g.id)&&typeof g.status==='string'&&(g.reason===null||typeof g.reason==='string')));}
 }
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

// A new intention references the latest physically observed joint outcome,
// but uses fresh local coordinate and range observations. No direct actuation.
export function proprioceptiveCorrection(a,h,tick,jointId,phys,{willingness,draw,busy=false,controlled=false}={}){
 check(a?.observer===h?.observer&&Array.isArray(h.rows)&&h.rows.length<=4096&&id(jointId)&&finite(willingness)&&willingness>=0&&willingness<=1&&finite(draw)&&draw>=0&&draw<1&&typeof busy==='boolean'&&typeof controlled==='boolean');
 assertProprioception(a,a.observer,tick);
 if(busy||controlled||!finite(phys?.energy)||nativeExperimentalGoal({energy:phys.energy,vita:phys}).deficit>65||draw>=willingness)return null;
 const history=a.rows.filter(r=>r.observedTick<tick&&r.measurements.some(m=>m.jointId===jointId)).sort((a,b)=>b.finalRevision-a.finalRevision);
 const row=history[0],m=row?.measurements.find(m=>m.jointId===jointId);
 if(!m||m.status!=='observed')return null;
 const read=(operation,parameter)=>{const rows=h.rows.filter(r=>r.observer===h.observer&&r.tick===tick&&r.subject===jointId&&r.kind==='affordance:'+operation).map(parameterEvidence).filter(Boolean);return rows.length===1&&rows[0].parameter===parameter&&rows[0].unit===m.unit?rows[0]:null;};
 const coordinate=read('joint-coordinate','coordinate'),range=read('joint-target','coordinate');
 if(!coordinate||!range)return null;
 const target=Math.max(range.min,Math.min(range.max,m.target)),error=[target-coordinate.max,target-coordinate.min],change=[coordinate.min-m.after,coordinate.max-m.after];
 check([...error,...change].every(finite));
 return {jointId,unit:m.unit,target,previousTarget:m.target,currentCoordinate:coordinate.nominal,coordinateInterval:[coordinate.min,coordinate.max],errorInterval:error,changeSinceReceipt:change,coordinateChanged:change[0]>0||change[1]<0,direction:error[0]>0?'positive':error[1]<0?'negative':'indeterminate',provenance:row.provenance,sourceRevision:row.finalRevision,localEvidence:[coordinate.id,range.id],status:'motor-intention-hypothesis',executionAuthorized:false};
}

// REGULATIO v1: bounded private observation history, no physical intervention.
const LIMIT=16,MAX_REGIONS=256;
const check=b=>{if(!b)throw RangeError('REGULATIO observation boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const id=x=>typeof x==='string'&&x.length>0&&x.length<=256;
const time=x=>Number.isFinite(x)&&x>=0;
const copy=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const order=(a,b)=>a<b?-1:a>b?1:0;
const key=r=>JSON.stringify([r.networkId,r.bodyId,r.constituent.id,r.constituent.revision]);
const ref=r=>id(r?.id)&&nat(r.revision)&&r.revision>0;
const sum=xs=>{const n=xs.reduce((a,b)=>a+b,0);check(nat(n));return n;};
const consecutive=(a,b)=>b.tick===a.tick+1&&b.revision>a.revision&&b.physicalTimeS>=a.physicalTimeS;
function sample(v,intentions,intakes){
 const local=intentions.filter(i=>i.organismId===v.organismId);
 const regions=v.homeostasis.regions.map(r=>{
  const q=v.regions.find(x=>x.networkId===r.networkId&&x.bodyId===r.bodyId);check(q);
  return {networkId:r.networkId,bodyId:r.bodyId,constituent:copy(q.constituent),liquidG:q.liquidG,minG:q.minG,remainingUJ:r.remainingUJ,targetWorkUJ:r.targetWorkUJ,unmetVitalUJ:r.unmetVitalUJ,deliveryStatus:r.deliveryStatus,damage:r.repair?.damage??null};
 }).sort((a,b)=>order(key(a),key(b)));
 return {tick:v.tick,revision:v.revision,physicalTimeS:v.physicalTimeS,motorPassive:v.motorPassive,workRemainingUJ:v.workRemainingUJ,regions,cycles:copy(v.homeostasis.cycles??[]),seekLiquid:[...new Set(local.filter(i=>i.kind==='seek-liquid').map(i=>i.networkId))].sort(order),seekEnergy:local.some(i=>i.kind==='seek-energy'),intakes:intakes.filter(i=>i.organismId===v.organismId).map(i=>({id:i.nativeReceiptId,revision:i.revision,constituent:copy(i.constituent),grams:i.grams,workCreditedUJ:i.workCreditedUJ})).sort((a,b)=>a.revision-b.revision)};
}
function validateSample(s){
 check(nat(s?.tick)&&nat(s.revision)&&time(s.physicalTimeS)&&typeof s.motorPassive==='boolean'&&nat(s.workRemainingUJ)&&Array.isArray(s.regions)&&s.regions.length>0&&s.regions.length<=MAX_REGIONS&&Array.isArray(s.cycles)&&Array.isArray(s.seekLiquid)&&typeof s.seekEnergy==='boolean'&&Array.isArray(s.intakes)&&s.intakes.length<=64);
 let last=null;const networks=new Set();
 for(const r of s.regions){check(id(r.networkId)&&id(r.bodyId)&&ref(r.constituent)&&['liquidG','minG','remainingUJ','targetWorkUJ','unmetVitalUJ'].every(k=>nat(r[k]))&&r.targetWorkUJ>0&&['adequate','reserve-deficit','delivery-deficit'].includes(r.deliveryStatus)&&(r.remainingUJ>=r.targetWorkUJ)===(r.deliveryStatus==='adequate')&&(r.damage===null||nat(r.damage)&&r.damage<=1000000));const k=key(r);check(last===null||order(last,k)<0);last=k;networks.add(r.networkId);}
 check(sum(s.regions.map(r=>r.remainingUJ))<=s.workRemainingUJ);
 const cycles=new Set();for(const c of s.cycles){check(networks.has(c.networkId)&&!cycles.has(c.networkId)&&['contraction','relaxation'].includes(c.phase)&&['observing','no-flow-cycle'].includes(c.flowStatus));cycles.add(c.networkId);}
 check(new Set(s.seekLiquid).size===s.seekLiquid.length&&s.seekLiquid.every(n=>networks.has(n)));
 const receipts=new Set();for(const r of s.intakes){check(id(r.id)&&!receipts.has(r.id)&&nat(r.revision)&&r.revision<=s.revision&&ref(r.constituent)&&nat(r.grams)&&r.grams>0&&nat(r.workCreditedUJ));receipts.add(r.id);}
}
function compatible(a,b){
 return eq(a.regions.map(r=>[key(r),r.minG,r.targetWorkUJ,r.damage===null]),b.regions.map(r=>[key(r),r.minG,r.targetWorkUJ,r.damage===null]))&&a.regions.every((r,i)=>b.regions[i].unmetVitalUJ>=r.unmetVitalUJ);
}
export function updateRegulatio(previous,current){
 const {scope,tick,revision,observations,intentions,intakes}=current;
 check(id(scope)&&nat(tick)&&nat(revision)&&Array.isArray(observations)&&Array.isArray(intentions)&&Array.isArray(intakes));
 if(previous!==null)check(previous.version===1&&previous.scope===scope&&previous.tick===tick-1&&previous.revision<revision&&Array.isArray(previous.tracks));
 const old=new Map((previous?.tracks??[]).map(t=>[t.organismId,t])),tracks=[];
 for(const v of observations.filter(v=>v.homeostasis)){
  check(v.scope===scope&&v.tick===tick&&v.revision===revision&&id(v.organismId)&&id(v.actorId));
  const next=sample(v,intentions,intakes);validateSample(next);
  const p=old.get(v.organismId),last=p?.samples.at(-1);
  // Lost visibility, changed identity or topology, and reset counters interrupt evidence.
  const history=last&&p.actorId===v.actorId&&consecutive(last,next)&&compatible(last,next)?p.samples:[];
  tracks.push({organismId:v.organismId,actorId:v.actorId,samples:[...copy(history),next].slice(-LIMIT)});
 }
 return {version:1,scope,tick,revision,tracks:tracks.sort((a,b)=>order(a.organismId,b.organismId))};
}
export function assertRegulatio(memory,current){
 check(memory?.version===1&&memory.scope===current.scope&&memory.tick===current.tick&&memory.revision===current.revision&&Array.isArray(memory.tracks));
 const views=current.observations.filter(v=>v.homeostasis).sort((a,b)=>order(a.organismId,b.organismId)),ids=new Set(current.receiptIds),used=new Set();
 check(memory.tracks.length===views.length);
 for(const [i,t] of memory.tracks.entries()){
  const v=views[i];check(t.organismId===v.organismId&&t.actorId===v.actorId&&Array.isArray(t.samples)&&t.samples.length>0&&t.samples.length<=LIMIT);
  for(const [j,s] of t.samples.entries()){
   validateSample(s);
   if(j){const a=t.samples[j-1];check(consecutive(a,s)&&compatible(a,s)&&s.intakes.every(r=>r.revision>a.revision));}
   for(const r of s.intakes){check(ids.has(r.id)&&!used.has(r.id));used.add(r.id);}
  }
  check(eq(t.samples.at(-1),sample(v,current.intentions,current.intakes)));
 }
 return true;
}
const deficit=(r,k)=>k==='liquid'?Math.max(0,r.minG-r.liquidG):Math.max(0,r.targetWorkUJ-r.remainingUJ);
function trend(samples,i,k){
 const last=samples.at(-1),d=deficit(last.regions[i],k);let first=samples.length-1;
 if(d>0)while(first>0&&deficit(samples[first-1].regions[i],k)>0)first--;
 const positiveSamples=d>0?samples.length-first:0,spanS=d>0?last.physicalTimeS-samples[first].physicalTimeS:0,prev=samples.at(-2),dt=prev?last.physicalTimeS-prev.physicalTimeS:0;
 const rate=dt>0?(d-deficit(prev.regions[i],k))/dt:null;
 return {deficit:d,positiveSamples,observedSpanS:spanS,persistent:positiveSamples>=3&&spanS>0,changePerS:Number.isFinite(rate)?rate:null};
}
// Observed co-occurrence of a confirmed intake and change after a matching
// prior search intention. Other concurrent actions remain uncontrolled.
function associations(samples){
 const rows=[];
 for(let i=1;i<samples.length;i++){
  const a=samples[i-1],b=samples[i];
  for(const networkId of a.seekLiquid){
   const old=a.regions.filter(r=>r.networkId===networkId),now=b.regions.filter(r=>r.networkId===networkId);
   if(!old.length)continue;
   const receipts=b.intakes.filter(r=>eq(r.constituent,old[0].constituent));
   if(!receipts.length)continue;
   const before=sum(old.map(r=>deficit(r,'liquid'))),after=sum(now.map(r=>deficit(r,'liquid')));
   rows.push({tick:b.tick,kind:'liquid-intake',networkId,receiptIds:receipts.map(r=>r.id),before,after,unit:'g',outcome:after<before?'improved':after>before?'worsened':'unchanged'});
  }
  if(a.seekEnergy){
   const receipts=b.intakes.filter(r=>r.workCreditedUJ>0);
   if(receipts.length){const before=sum(a.regions.map(r=>deficit(r,'energy'))),after=sum(b.regions.map(r=>deficit(r,'energy')));rows.push({tick:b.tick,kind:'energy-intake',receiptIds:receipts.map(r=>r.id),before,after,unit:'microjoule',outcome:after<before?'improved':after>before?'worsened':'unchanged'});}
  }
 }
 return rows;
}
export function regulationReport(memory,organismId){
 const t=memory?.tracks.find(t=>t.organismId===organismId);if(!t)return null;
 const s=t.samples,last=s.at(-1),prev=s.at(-2),regions=last.regions.map((r,i)=>({networkId:r.networkId,bodyId:r.bodyId,liquid:trend(s,i,'liquid'),energy:trend(s,i,'energy'),damage:r.damage,damageChange:prev&&r.damage!==null?r.damage-prev.regions[i].damage:null,unmetVitalDeltaUJ:prev?r.unmetVitalUJ-prev.regions[i].unmetVitalUJ:null}));
 const noFlow=last.cycles.filter(c=>c.flowStatus==='no-flow-cycle').map(c=>c.networkId),persistent=regions.some(r=>r.liquid.persistent||r.energy.persistent),deteriorating=regions.some(r=>r.damageChange>0||r.unmetVitalDeltaUJ>0),imbalanced=regions.some(r=>r.liquid.deficit>0||r.energy.deficit>0||(r.damage??0)>0)||noFlow.length>0;
 const integrityObserved=regions.every(r=>r.damage!==null);
 return {organismId,tick:last.tick,revision:last.revision,sampleCount:s.length,motorPassive:last.motorPassive,regions,noFlow,persistent,deteriorating,condition:imbalanced?'observed-imbalance':integrityObserved?'observed-local-balance':'integrity-unobserved',associations:associations(s),interpretation:'sampled observations only; no causal efficacy, viability or lifespan proof'};
}
export function regulatoryBias(report){
 if(!report||report.motorPassive)return {rest:0,explore:0};
 return {rest:report.persistent||report.deteriorating||report.noFlow.length>0?.1:0,explore:0};
}

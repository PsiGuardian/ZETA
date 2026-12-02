// PERENNITAS: persistent, private, observation-derived maintenance intentions.
// A proposal disappearing is not a successful physical operation.
import {regulationReport} from './regulatio.mjs';
const LIMIT=16,MAX_REGIONS=256,MAX_TASKS=2048;
const check=b=>{if(!b)throw RangeError('PERENNITAS observation boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const id=x=>typeof x==='string'&&x.length>0&&x.length<=256;
const time=x=>Number.isFinite(x)&&x>=0;
const copy=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),order=(a,b)=>a<b?-1:a>b?1:0;
const ref=r=>id(r?.id)&&nat(r.revision)&&r.revision>0;
const kinds=new Map([['seek-liquid','acquisition'],['seek-energy','acquisition'],['request-distribution','distribution'],['request-regional-allocation','distribution'],['request-perfusion-review','distribution'],['request-intake-review','assimilation'],['request-repair','repair'],['request-repair-funding','repair'],['request-excretion-review','evacuation'],['conserve-work','activity']]);
const regionKey=r=>JSON.stringify([r.networkId,r.bodyId,r.constituent.id,r.constituent.revision]);
const taskKey=t=>JSON.stringify([t.kind,t.evidence.networkId??null,t.evidence.bodyId??null,t.evidence.constituent??t.evidence.material??null]);
function frame(v,agenda){
 check(agenda?.organismId===v.organismId&&agenda.tick===v.tick&&agenda.revision===v.revision);
 const regions=v.regions.map(r=>({networkId:r.networkId,bodyId:r.bodyId,role:r.role,constituent:copy(r.constituent),liquidG:r.liquidG,minG:r.minG,maxG:r.maxG})).sort((a,b)=>order(regionKey(a),regionKey(b)));
 const tasks=agenda.tasks.map(t=>({...copy(t),key:taskKey(t)})).sort((a,b)=>order(a.key,b.key));
 return {tick:v.tick,revision:v.revision,physicalTimeS:v.physicalTimeS,motorPassive:v.motorPassive,regions,tasks};
}
function validateFrame(f){
 check(nat(f?.tick)&&nat(f.revision)&&time(f.physicalTimeS)&&typeof f.motorPassive==='boolean'&&Array.isArray(f.regions)&&f.regions.length<=MAX_REGIONS&&Array.isArray(f.tasks)&&f.tasks.length<=MAX_TASKS&&(!f.motorPassive||!f.tasks.length));
 let last=null;
 for(const r of f.regions){
  check(id(r.networkId)&&id(r.bodyId)&&ref(r.constituent)&&['intake','tissue','residue','reservoir'].includes(r.role)&&nat(r.liquidG)&&nat(r.minG)&&nat(r.maxG)&&r.minG<r.maxG&&r.liquidG<=r.maxG);
  const k=regionKey(r);check(last===null||order(last,k)<0);last=k;
 }
 last=null;
 for(const t of f.tasks){
  check(t&&kinds.get(t.kind)===t.stage&&t.status==='proposed'&&t.evidence&&typeof t.evidence==='object'&&t.key===taskKey(t)&&(last===null||order(last,t.key)<0));
  if(t.evidence.constituent!==undefined)check(ref(t.evidence.constituent));
  if(t.evidence.material!==undefined)check(ref(t.evidence.material));
  last=t.key;
 }
}
const adjacent=(a,b)=>b.tick===a.tick+1&&b.revision>a.revision&&b.physicalTimeS>=a.physicalTimeS&&!a.motorPassive&&!b.motorPassive&&eq(a.regions.map(r=>[regionKey(r),r.role,r.minG,r.maxG]),b.regions.map(r=>[regionKey(r),r.role,r.minG,r.maxG]));
function plans(tracks,regulation){
 return tracks.map(t=>{
  const frames=t.frames,last=frames.at(-1),prev=frames.at(-2);
  const report=regulationReport(regulation,t.organismId),tasks=[],closed=[];
  for(const task of last.tasks){
   let first=frames.length-1;
   while(first>0&&frames[first-1].tasks.some(x=>x.key===task.key))first--;
   const origin=frames[first];
   tasks.push({key:task.key,stage:task.stage,kind:task.kind,status:'proposed',firstObservedTick:origin.tick,consecutiveObservations:frames.length-first,observedSpanS:last.physicalTimeS-origin.physicalTimeS,evidence:copy(task.evidence)});
  }
  if(prev)for(const task of prev.tasks)if(!last.tasks.some(x=>x.key===task.key))closed.push({key:task.key,kind:task.kind,status:'not-currently-proposed',successConfirmed:false});
  const preventive=[];
  if(!last.motorPassive&&prev&&last.physicalTimeS>prev.physicalTimeS){
   const dt=last.physicalTimeS-prev.physicalTimeS;
   for(const r of last.regions.filter(r=>r.role==='residue')){
    const p=prev.regions.find(x=>regionKey(x)===regionKey(r)),rate=(r.liquidG-p.liquidG)/dt;
    const free=r.maxG-r.liquidG;
    if(free>0&&r.liquidG>r.minG&&Number.isFinite(rate)&&rate>0&&free/rate<=1)preventive.push({kind:'request-excretion-review',stage:'evacuation',networkId:r.networkId,bodyId:r.bodyId,constituent:copy(r.constituent),remainingCapacityG:free,observedFillRateGps:rate,estimatedTimeToCapacityS:free/rate,destinationObserved:false,status:'proposed',basis:'linear extrapolation, not a physical guarantee'});
   }
   const samples=regulation?.tracks.find(x=>x.organismId===t.organismId&&x.actorId===t.actorId)?.samples??[],r0=samples.at(-2),r1=samples.at(-1);
   if(r0?.tick===prev.tick&&r1?.tick===last.tick&&r1.physicalTimeS>r0.physicalTimeS)for(const networkId of report?.noFlow??[])if(r0.cycles.some(c=>c.networkId===networkId&&c.flowStatus==='no-flow-cycle'))preventive.push({kind:'request-circulation-review',stage:'distribution',networkId,observedNoFlowSamples:2,status:'proposed',basis:'two adjacent native no-flow observations; no inference of rupture'});
   for(const r of report?.regions??[]){
    if(r.damage!==null&&r.damageChange>0)preventive.push({kind:'request-repair-review',stage:'repair',networkId:r.networkId,bodyId:r.bodyId,damage:r.damage,observedDamageChange:r.damageChange,status:'proposed'});
    if(r.liquid.changePerS>0&&r.liquid.persistent)preventive.push({kind:'request-circulation-review',stage:'distribution',networkId:r.networkId,bodyId:r.bodyId,observedDeficitG:r.liquid.deficit,observedDeficitRateGps:r.liquid.changePerS,status:'proposed'});
   }
  }
  // Aggregate observed responses by context; never use cross-unit scores or
  // infer a conversion efficiency from simultaneous uncontrolled actions.
  const groups=new Map();
  for(const a of report?.associations??[]){
   const k=JSON.stringify([a.kind,a.networkId??null,a.unit]);
   const g=groups.get(k)??{kind:a.kind,networkId:a.networkId??null,unit:a.unit,improved:0,worsened:0,unchanged:0,receiptIds:[]};
   if(a.receiptIds.some(id=>g.receiptIds.includes(id)))continue;
   g[a.outcome]++;g.receiptIds.push(...a.receiptIds);groups.set(k,g);
  }
  const responses=[...groups.entries()].sort((a,b)=>order(a[0],b[0])).map(([,g])=>({...g,receiptIds:g.receiptIds.sort(order),interpretation:'observational association, not causal efficacy'}));
  const resourceNeeds=[];
  for(const t of tasks){
   const e=t.evidence;
   if(t.kind==='seek-liquid'&&ref(e.constituent)&&nat(e.deficitG)&&e.deficitG>0)resourceNeeds.push({kind:'liquid',networkId:e.networkId,constituent:copy(e.constituent),deficitG:e.deficitG,sourceObserved:false});
   if(t.kind==='seek-energy'&&nat(e.reserveDeficitUJ)&&e.reserveDeficitUJ>0)resourceNeeds.push({kind:'energy',reserveDeficitUJ:e.reserveDeficitUJ,sourceObserved:false});
   if(t.kind==='request-repair'&&ref(e.material))resourceNeeds.push({kind:'repair-material-review',networkId:e.networkId,bodyId:e.bodyId,constituent:copy(e.material),sourceObserved:false});
  }
  return {organismId:t.organismId,actorId:t.actorId,tick:last.tick,revision:last.revision,status:last.motorPassive?'passive':tasks.length||preventive.length?'maintenance-proposed':'monitoring',tasks,closed,preventive,resourceNeeds,responses};
 });
}
export function updatePerennitas(previous,current){
 const {scope,tick,revision,observations,maintenance,regulation}=current;
 check(id(scope)&&nat(tick)&&nat(revision)&&Array.isArray(observations)&&maintenance?.scope===scope&&maintenance.tick===tick&&maintenance.revision===revision&&Array.isArray(maintenance.agendas));
 if(previous!==null)check(previous.version===1&&previous.scope===scope&&previous.tick===tick-1&&previous.revision<revision&&Array.isArray(previous.tracks));
 const old=new Map((previous?.tracks??[]).map(t=>[t.organismId,t])),tracks=[];
 for(const v of observations.filter(v=>v.homeostasis)){
  check(v.scope===scope&&v.tick===tick&&v.revision===revision&&id(v.organismId)&&id(v.actorId));
  const f=frame(v,maintenance.agendas.find(a=>a.organismId===v.organismId));validateFrame(f);
  const p=old.get(v.organismId),last=p?.frames.at(-1),history=last&&p.actorId===v.actorId&&adjacent(last,f)?p.frames:[];
  tracks.push({organismId:v.organismId,actorId:v.actorId,frames:[...copy(history),f].slice(-LIMIT)});
 }
 tracks.sort((a,b)=>order(a.organismId,b.organismId));
 return {version:1,scope,tick,revision,tracks,plans:plans(tracks,regulation)};
}
export function assertPerennitas(memory,current){
 check(memory?.version===1&&memory.scope===current.scope&&memory.tick===current.tick&&memory.revision===current.revision&&Array.isArray(memory.tracks));
 const vs=current.observations.filter(v=>v.homeostasis).sort((a,b)=>order(a.organismId,b.organismId));
 check(vs.length===memory.tracks.length);
 for(const [i,t] of memory.tracks.entries()){
  const v=vs[i];check(t.organismId===v.organismId&&t.actorId===v.actorId&&Array.isArray(t.frames)&&t.frames.length>0&&t.frames.length<=LIMIT);
  for(const [j,f] of t.frames.entries()){validateFrame(f);if(j)check(adjacent(t.frames[j-1],f));}
  check(eq(t.frames.at(-1),frame(v,current.maintenance.agendas.find(a=>a.organismId===v.organismId))));
 }
 check(eq(memory.plans,plans(memory.tracks,current.regulation)));return true;
}

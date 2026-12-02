// SUSTENTATIO v1: private, attested resource sightings; proposals, not access.
const check=b=>{if(!b)throw RangeError('SUSTENTATIO resource observation');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,255}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const pos=x=>x&&Number.isFinite(x.x)&&Number.isFinite(x.z);
const ref=x=>id(x?.id)&&nat(x.revision)&&x.revision>0;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),copy=structuredClone,order=(a,b)=>a<b?-1:a>b?1:0;
const LIMIT=16,MAX=32;
const key=r=>JSON.stringify([r.bodyId,r.constituent.id,r.constituent.revision,r.phase]);
function normalize(row,scope,tick,revision,organismId,actorId){
 check(row?.version===1&&row.scope===scope&&row.tick===tick&&row.revision===revision&&row.organismId===organismId&&row.actorId===actorId&&id(row.bodyId)&&ref(row.constituent)&&['solid','liquid'].includes(row.phase)&&nat(row.availableG)&&pos(row.position)&&row.frame==='natura-world'&&row.status==='observed');
 return {version:1,scope,tick,revision,organismId,actorId,bodyId:row.bodyId,constituent:{id:row.constituent.id,revision:row.constituent.revision},phase:row.phase,availableG:row.availableG,position:{x:row.position.x,z:row.position.z},frame:'natura-world',status:'observed'};
}
function sightingFrame(view,rows,binding){
 check(binding?.actorId===view.actorId&&pos(binding.position)&&Array.isArray(rows)&&rows.length<=MAX);
 const sightings=rows.map(r=>normalize(r,view.scope,view.tick,view.revision,view.organismId,view.actorId)).sort((a,b)=>order(key(a),key(b)));
 check(new Set(sightings.map(key)).size===sightings.length&&sightings.every(r=>r.bodyId!==binding.bodyId));
 return {tick:view.tick,revision:view.revision,position:{x:binding.position.x,z:binding.position.z},sightings};
}
function plans(tracks,current){
 return tracks.map(t=>{
  const last=t.frames.at(-1),v=current.observations.find(v=>v.organismId===t.organismId),p=current.perennitas.plans.find(p=>p.organismId===t.organismId),needs=p?.resourceNeeds??[],candidates=[];
  if(!v.motorPassive)for(const need of needs.filter(n=>n.kind==='liquid')){
   const sources=last.sightings.filter(r=>r.phase==='liquid'&&r.availableG>0&&eq(r.constituent,need.constituent));
   const ranked=sources.map(r=>({bodyId:r.bodyId,constituent:copy(r.constituent),availableG:r.availableG,position:copy(r.position),distanceM:Math.hypot(r.position.x-last.position.x,r.position.z-last.position.z)})).filter(r=>Number.isFinite(r.distanceM)).sort((a,b)=>Number(b.availableG>=need.deficitG)-Number(a.availableG>=need.deficitG)||a.distanceM-b.distanceM||order(a.bodyId,b.bodyId));
   if(ranked.length)candidates.push({networkId:need.networkId,deficitG:need.deficitG,source:ranked[0],status:'proposed',accessConfirmed:false,ingestionConfirmed:false});
  }
  candidates.sort((a,b)=>b.deficitG-a.deficitG||a.source.distanceM-b.source.distanceM||order(a.networkId,b.networkId));
  return {organismId:t.organismId,actorId:t.actorId,tick:last.tick,revision:last.revision,status:v.motorPassive?'passive':candidates.length?'source-proposed':'no-current-source',candidates};
 });
}
export function updateSustentatio(previous,current,resources,bindings){
 const {scope,tick,revision}=current;
 check(Array.isArray(resources)&&Array.isArray(bindings)&&current.perennitas&&resources.length<=current.observations.length*MAX);
 if(previous!==null)check(previous.version===1&&previous.scope===scope&&previous.tick===tick-1&&previous.revision<revision);
 const old=new Map((previous?.tracks??[]).map(t=>[t.organismId,t])),byId=new Map(current.observations.filter(v=>v.homeostasis).map(v=>[v.organismId,v])),grouped=new Map();
 for(const r of resources){check(byId.has(r?.organismId));const rows=grouped.get(r.organismId)??[];rows.push(r);grouped.set(r.organismId,rows);}
 const tracks=[];
 for(const [organismId,v] of byId){
  const binding=bindings.find(b=>b.organismId===organismId);
  // No sightings without an attested origin; missing origin means no memory or target.
  if(!pos(binding?.position)){check(!grouped.has(organismId));continue;}
  const f=sightingFrame(v,grouped.get(organismId)??[],binding),p=old.get(organismId),last=p?.frames.at(-1);
  const history=last&&p.actorId===v.actorId&&last.tick===tick-1&&last.revision<revision?p.frames:[];
  tracks.push({organismId,actorId:v.actorId,frames:[...copy(history),f].slice(-LIMIT)});
 }
 tracks.sort((a,b)=>order(a.organismId,b.organismId));
 return {version:1,scope,tick,revision,tracks,plans:plans(tracks,current)};
}
export function assertSustentatio(memory,current,bindings){
 check(memory?.version===1&&memory.scope===current.scope&&memory.tick===current.tick&&memory.revision===current.revision&&Array.isArray(memory.tracks));
 const views=current.observations.filter(v=>v.homeostasis&&pos(bindings.find(b=>b.organismId===v.organismId)?.position)).sort((a,b)=>order(a.organismId,b.organismId));
 check(views.length===memory.tracks.length);
 for(const [i,t] of memory.tracks.entries()){
  const v=views[i],binding=bindings.find(b=>b.organismId===v.organismId);
  check(t.organismId===v.organismId&&t.actorId===v.actorId&&Array.isArray(t.frames)&&t.frames.length>0&&t.frames.length<=LIMIT);
  for(const [j,f] of t.frames.entries()){
   check(nat(f.tick)&&nat(f.revision)&&pos(f.position)&&Array.isArray(f.sightings)&&f.sightings.length<=MAX);
   const canonical=f.sightings.map(r=>normalize(r,memory.scope,f.tick,f.revision,t.organismId,t.actorId)).sort((a,b)=>order(key(a),key(b)));
   check(eq(canonical,f.sightings)&&new Set(canonical.map(key)).size===canonical.length&&canonical.every(r=>r.bodyId!==binding.bodyId));
   if(j)check(f.tick===t.frames[j-1].tick+1&&f.revision>t.frames[j-1].revision);
  }
  const last=t.frames.at(-1);check(last.tick===current.tick&&last.revision===current.revision&&eq(last.position,{x:binding.position.x,z:binding.position.z}));
 }
 check(eq(memory.plans,plans(memory.tracks,current)));return true;
}
export function maintenanceDestination(memory,organismId,{tick,revision,selected,blocked=false}){
 if(blocked||selected!=='explore'||memory?.tick!==tick||memory.revision!==revision)return null;
 const p=memory.plans.find(p=>p.organismId===organismId);
 return p?.status==='source-proposed'?copy(p.candidates[0].source.position):null;
}

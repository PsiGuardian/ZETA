// ZC-01: read-only projection of authoritative VITA/FAUNA lineage.
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const positive=x=>nat(x)&&x>0;
const validWorld=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const check=b=>{if(!b)throw RangeError('ZC biological event boundary');};
const ref=(w,k,n)=>w+':'+k+':'+n;
const cmp=(a,b)=>a<b?-1:a>b?1:0;
export function biologicalEvents({worldId,tick,humanLineage=null,animalLineage=null},afterTick=-1){
 check(validWorld(worldId)&&nat(tick)&&Number.isSafeInteger(afterTick)&&afterTick>=-1&&afterTick<=tick);
 const events=[];
 for(const [kind,lineage] of [['human',humanLineage],['animal',animalLineage]]){
  if(lineage===null)continue;check(Array.isArray(lineage));
  const seen=new Set();
  for(const r of lineage){
   check(positive(r.id)&&!seen.has(r.id)&&nat(r.born)&&r.born<=tick&&Array.isArray(r.parents)&&r.parents.every(positive)&&(r.death===null||nat(r.death)&&r.death>=r.born&&r.death<=tick));seen.add(r.id);
   const id=ref(worldId,kind,r.id),common={organismId:id,kind,species:kind==='human'?'human':r.species};
   if(r.born>afterTick)events.push({eventId:id+':'+(r.parents.length?'birth':'founder')+':'+r.born,type:r.parents.length?'birth':'founder',tick:r.born,...common,parents:r.parents.map(n=>ref(worldId,kind,n)),sex:r.sex});
   if(r.death!==null&&r.death>afterTick)events.push({eventId:id+':death:'+r.death,type:'death',tick:r.death,...common});
  }
 }
 return {schema:1,worldId,afterTick,tick,capabilities:{humanLineage:humanLineage!==null,animalLineage:animalLineage!==null},events:events.sort((a,b)=>a.tick-b.tick||cmp(a.organismId,b.organismId)||cmp(a.type,b.type))};
}
// Biological changes are observed at adjacent native boundaries, never inferred
// from missing entities. No history is reconstructed for unobserved intermediate ticks.
export function biologicalChanges(before,after){
 check(before?.schema===1&&after?.schema===1&&validWorld(before.worldId)&&before.worldId===after.worldId&&nat(before.tick)&&after.tick===before.tick+1&&Array.isArray(before.organisms)&&Array.isArray(after.organisms));
 const index=rows=>{const m=new Map();for(const r of rows){check(typeof r.id==='string'&&!m.has(r.id));m.set(r.id,r);}return m;};
 const a=index(before.organisms),b=index(after.organisms),events=[];
 for(const [id,y] of b){
  const x=a.get(id);if(!x)continue;
  check(x.kind===y.kind&&x.species===y.species&&x.bornTick===y.bornTick);
  const fields={};for(const k of ['ageTicks','stage','growth','gestation','physiology'])if(JSON.stringify(x[k])!==JSON.stringify(y[k]))fields[k]={before:structuredClone(x[k]??null),after:structuredClone(y[k]??null)};
  if(Object.keys(fields).length)events.push({eventId:id+':biological-change:'+after.tick,type:'biological-change',organismId:id,kind:y.kind,species:y.species,tick:after.tick,fields});
 }
 return {schema:1,worldId:after.worldId,afterTick:before.tick,tick:after.tick,events:events.sort((a,b)=>cmp(a.organismId,b.organismId))};
}

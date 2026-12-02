// HEREDITAS: native postnatal social policy, on attested encounters only.
import {offerVitalPractice,updateVitalTradition} from './traditio-vitalis.mjs';
const check=b=>{if(!b)throw RangeError('HEREDITAS social boundary');};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),copy=structuredClone,order=(a,b)=>a<b?-1:a>b?1:0;
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const key=o=>JSON.stringify([o.teacher,o.learner,o.bodyId,o.constituent.id,o.constituent.revision]);
const pair=(a,b)=>JSON.stringify([a,b].sort(order));
function ancestry(worldId,lineage){
 check(Array.isArray(lineage));const map=new Map();
 for(const r of lineage){check(nat(r.id)&&r.id>0&&!map.has(worldId+':human:'+r.id)&&nat(r.born)&&Array.isArray(r.parents)&&r.parents.every(p=>nat(p)&&p>0));map.set(worldId+':human:'+r.id,{born:r.born,parents:r.parents.map(p=>worldId+':human:'+p),death:r.death});}
 return map;
}
function relationship(map,o,tick){
 const a=map.get(o.teacher),b=map.get(o.learner);
 check(a&&b&&a.born<tick&&b.born<tick&&(a.death===null||a.death>tick)&&(b.death===null||b.death>tick));
 return b.parents.includes(o.teacher)?'parent-to-child':a.parents.includes(o.learner)?'child-to-parent':'non-parental';
}
function eligible(map,id,tick){const r=map.get(id);return !!r&&r.born<tick&&(r.death===null||r.death>tick);}
function encounterKeys(m,rows,map){
 check(Array.isArray(rows)&&rows.length<=256);const keys=new Set();
 for(const r of rows){
  check(r?.version===1&&r.scope===m.scope&&r.tick===m.tick&&r.revision===m.revision&&r.a!==r.b&&eligible(map,r.a,m.tick)&&eligible(map,r.b,m.tick)&&m.sustentatio.tracks.some(t=>t.organismId===r.a)&&m.sustentatio.tracks.some(t=>t.organismId===r.b));
  const k=pair(r.a,r.b);check(!keys.has(k));keys.add(k);
 }
 return keys;
}
function consent(m,o){
 // Learner independently evaluates its current need and personal counterexamples.
 const p=m.sustentatio.plans.find(p=>p.organismId===o.learner);
 const c=p?.candidates[0],same=r=>r.bodyId===o.bodyId&&eq(r.constituent,o.constituent);
 const source=m.sustentatio.tracks.find(t=>t.organismId===o.learner)?.frames.at(-1)?.sightings.find(s=>same(s)&&s.phase==='liquid');
 if(!c||!source||!eq(c.source.constituent,o.constituent)||c.source.observedPreference!==0||(source.availableG>=c.deficitG)!==(c.source.availableG>=c.deficitG)||p.responses.some(r=>same(r)&&r.worsened>0))return false;
 return !m.vitalTradition?.learners.find(l=>l.organismId===o.learner)?.practices.some(r=>r.teacher===o.teacher&&same(r));
}
function offers(m,encounters,map){
 const rows=[];
 for(const k of [...encounters].sort(order)){
  const [a,b]=JSON.parse(k);
  for(const [teacher,learner] of [[a,b],[b,a]]){
   const p=m.sustentatio.plans.find(p=>p.organismId===teacher);
   for(const r of p?.responses??[]){
    const o=offerVitalPractice(m,teacher,learner,r.bodyId,r.constituent);
    if(o&&!rows.some(x=>key(x)===key(o)))rows.push(o);
   }
  }
 }
 return rows.sort((a,b)=>order(key(a),key(b))).slice(0,64);
}
export function advanceHereditas(previous,current,encounters,{worldId,lineage}){
 check(current?.sustentatio&&typeof worldId==='string');
 const map=ancestry(worldId,lineage),keys=encounterKeys(current,encounters,map),accepted=[],exchanges=[],busy=new Set();
 for(const o of previous?.hereditas?.offers??[]){
  if(!keys.has(pair(o.teacher,o.learner))||busy.has(o.teacher)||busy.has(o.learner)||!eligible(map,o.teacher,current.tick)||!eligible(map,o.learner,current.tick))continue;
  const now=offerVitalPractice(current,o.teacher,o.learner,o.bodyId,o.constituent);
  if(!now||!consent({...current,vitalTradition:previous.vitalTradition},o))continue;
  exchanges.push({offer:o,teacherConsent:true,learnerConsent:true,localEncounterAttested:true});
  accepted.push({offer:copy(o),heardTick:current.tick,heardRevision:current.revision,relationship:relationship(map,o,current.tick)});
  busy.add(o.teacher);busy.add(o.learner);
 }
 const tradition=updateVitalTradition(previous,current,exchanges),m={...current,vitalTradition:tradition};
 const active=r=>tradition.learners.some(l=>l.organismId===r.offer.learner&&l.practices.some(p=>p.teacher===r.offer.teacher&&p.bodyId===r.offer.bodyId&&eq(p.constituent,r.offer.constituent)&&p.heardTick===r.heardTick&&p.heardRevision===r.heardRevision));
 const provenance=[...(previous?.hereditas?.provenance??[]).filter(active),...accepted].sort((a,b)=>a.heardTick-b.heardTick||order(key(a.offer),key(b.offer)));
 const ledger={version:1,scope:m.scope,tick:m.tick,revision:m.revision,startTick:previous?.hereditas?.startTick??m.tick,encounters:copy(encounters).sort((a,b)=>order(pair(a.a,a.b),pair(b.a,b.b))),offers:offers(m,keys,map),provenance};
 assertHereditas(ledger,m,{worldId,lineage});return {vitalTradition:tradition,hereditas:ledger};
}
export function assertHereditas(ledger,current,{worldId,lineage}){
 check(ledger?.version===1&&ledger.scope===current.scope&&ledger.tick===current.tick&&ledger.revision===current.revision&&current.vitalTradition&&nat(ledger.startTick)&&ledger.startTick<=current.tick&&Array.isArray(ledger.provenance));
 const map=ancestry(worldId,lineage),keys=encounterKeys(current,ledger.encounters,map);
 check(eq(ledger.offers,offers(current,keys,map)));
 const seen=new Set();
 for(const r of ledger.provenance){
  const o=r.offer,k=JSON.stringify([key(o),r.heardTick]);
  check(!seen.has(k)&&o.scope===current.scope&&o.tick===r.heardTick-1&&nat(o.revision)&&nat(r.heardRevision)&&r.heardTick>ledger.startTick&&o.revision<r.heardRevision&&r.heardTick<=current.tick&&r.heardRevision<=current.revision&&r.relationship===relationship(map,o,r.heardTick)&&r.relationship===relationship(map,o,o.tick));
  seen.add(k);
  const learner=current.vitalTradition.learners.find(l=>l.organismId===o.learner);
  check(learner?.practices.some(p=>p.teacher===o.teacher&&p.bodyId===o.bodyId&&eq(p.constituent,o.constituent)&&p.heardTick===r.heardTick&&p.heardRevision===r.heardRevision));
  if(r.heardTick===current.tick)check(r.heardRevision===current.revision&&keys.has(pair(o.teacher,o.learner)));
 }
 for(const l of current.vitalTradition.learners)for(const p of l.practices)if(p.heardTick>=ledger.startTick)check(ledger.provenance.some(r=>r.offer.learner===l.organismId&&r.offer.teacher===p.teacher&&r.offer.bodyId===p.bodyId&&eq(r.offer.constituent,p.constituent)&&r.heardTick===p.heardTick&&r.heardRevision===p.heardRevision));
 return true;
}

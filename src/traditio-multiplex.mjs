// Host-only multi-origin archive. Cultural associations are not causal proof.
import {assertTraditionHistory} from './traditio-activitas.mjs';
import {culturaRealizations} from './cultura-activitas.mjs';
import {observedSequences} from './imitatio.mjs';
import {behavioralPreferences} from './praeferentia.mjs';
const check=b=>{if(!b)throw RangeError('TRADITIO MULTIPLEX boundary');};
const cp=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),order=(a,b)=>a<b?-1:a>b?1:0,nat=x=>Number.isSafeInteger(x)&&x>=0;
const key=(actor,sequence)=>JSON.stringify([actor,sequence]);
const num=a=>Number(a.split(':').at(-1));
function association(history,imitation,cultura,creationId,sequence,tick){
 check(imitation?.observer===cultura?.observer&&nat(tick)&&tick<=history.tick);
 const entry=culturaRealizations(cultura,imitation,tick).find(r=>r.creation.id===creationId);
 check(entry&&entry.observedMatches.some(m=>m.sequence===sequence));
 const actor=imitation.observer,world=actor.slice(0,actor.lastIndexOf(':human:')),destination=key(actor,sequence);
 const records=new Map(history.performances.map(p=>[p.id,p])),child=records.get(destination);
 const gs=new Map(observedSequences(imitation,tick).map(g=>[g.sequence,g])),self=gs.get(sequence);
 check(child&&self&&self.performerId===num(actor)&&eq(observedSequences(child.evidence,tick),[self]));
 const parents=entry.creation.proposal.origins.map(o=>{
  const source=key(world+':human:'+o.performerId,o.sequence),p=records.get(source),g=gs.get(o.sequence);
  check(p&&g&&p.actor!==actor&&p.lastTick<entry.creation.tick&&entry.creation.tick<child.firstTick);
  const model=observedSequences(p.evidence,tick)[0];
  check(model&&model.performerId===g.performerId&&model.subject===g.subject&&model.length===g.length&&g.steps.every((s,i)=>{const t=model.steps[i];return s.tick===t.tick&&['modality','operation','parameter','unit'].every(k=>s[k]===t[k])&&Math.max(s.value-s.sigma,t.value-t.sigma)<=Math.min(s.value+s.sigma,t.value+t.sigma);}));
  return {source,sequence:o.sequence,witness:cp(o.evidence)};
 }).sort((a,b)=>order(a.source,b.source));
 check(parents.length===2&&new Set(parents.map(p=>p.source)).size===2);
 return {destination,actor,creationId,sequence,creationTick:entry.creation.tick,parents,evidence:{imitation:cp(imitation),cultura:cp(cultura),tick}};
}
export function assertMultiplex(a,history){
 assertTraditionHistory(history);check(a?.version===1&&nat(a.tick)&&a.tick<=history.tick&&Array.isArray(a.associations));
 const seen=new Set();
 for(const r of a.associations){
  check(!seen.has(r.destination)&&r.evidence.tick<=a.tick&&eq(r,association(history,r.evidence.imitation,r.evidence.cultura,r.creationId,r.sequence,r.evidence.tick)));seen.add(r.destination);
 }
 return true;
}
export function updateMultiplex(previous,history,inputs=[]){
 assertTraditionHistory(history);check(Array.isArray(inputs));
 if(previous){assertMultiplex(previous,history);check(previous.tick<=history.tick);}
 const a=previous?cp(previous):{version:1,tick:history.tick,associations:[]};a.tick=history.tick;
 for(const x of inputs){
  const r=association(history,x.imitation,x.cultura,x.creationId,x.sequence,history.tick),old=a.associations.find(p=>p.destination===r.destination);
  if(old){check(old.creationId===r.creationId&&eq(old.parents,r.parents));continue;}a.associations.push(r);
 }
 a.associations.sort((a,b)=>order(a.destination,b.destination));assertMultiplex(a,history);return a;
}
export function multiplexReport(a,history){
 assertMultiplex(a,history);const parents=new Map();
 const add=(to,from)=>{const s=parents.get(to)??new Set();s.add(from);parents.set(to,s);};
 for(const e of history.associations)add(e.destination,e.source);
 for(const e of a.associations)for(const p of e.parents)add(e.destination,p.source);
 const origins=new Map(),depth=new Map();
 for(const p of [...history.performances].sort((a,b)=>a.firstTick-b.firstTick||order(a.id,b.id))){
  const ps=[...(parents.get(p.id)??[])].sort(order);check(ps.every(s=>origins.has(s)));
  origins.set(p.id,ps.length?[...new Set(ps.flatMap(s=>origins.get(s)))].sort(order):[p.id]);
  depth.set(p.id,ps.length?1+Math.max(...ps.map(s=>depth.get(s))):0);
 }
 return {tick:a.tick,hybrids:a.associations.length,nodes:history.performances.map(p=>({id:p.id,parents:[...(parents.get(p.id)??[])].sort(order),origins:origins.get(p.id),depth:depth.get(p.id)})),interpretation:'historical corroborated associations, not inherited knowledge or proven causal transmission'};
}
// Only appraisal of the exact full composition, not inherited tastes of parents.
export function hybridPreferences(cultura,imitation,exploration,tick){
 check(!exploration||exploration.observer===cultura.observer);
 const prefs=new Map((exploration?behavioralPreferences(exploration,tick):[]).map(p=>[p.key,p]));
 return culturaRealizations(cultura,imitation,tick).map(r=>{
  const p=r.creation.proposal,k=JSON.stringify([p.subject,p.steps.map(s=>[s.operation,s.parameter,s.unit,s.value])]),v=prefs.get(k);
  return {creationId:r.creation.id,observedMatches:r.observedMatches.length,disposition:v?.disposition??'undetermined',sampleSize:v?.sampleSize??0,score:v?.score??null};
 });
}

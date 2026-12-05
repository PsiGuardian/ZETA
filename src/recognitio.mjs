// RECOGNITIO: observer-local, tentative recurrence of admitted patterns.
// A label is a witnessed hypothesis, not a sensor truth or a physical command.
import {localPatternObservations} from './perceptio-patterns.mjs';
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const check=x=>{if(!x)throw RangeError('RECOGNITIO boundary');};
const cmp=(a,b)=>a<b?-1:a>b?1:0;
export function patternAssociationEvent({id,observer,subject,tick,modality,label,episode}){
 check(token(id)&&typeof observer==='string'&&observer.length>0&&observer.length<=256&&token(subject)&&nat(tick)&&token(modality)&&token(label)&&token(episode));
 return {id,observer,subject,kind:'pattern-association:'+modality,tick,signals:[{name:'label:'+label,unit:'label',value:1,sigma:0},{name:'episode:'+episode,unit:'label',value:1,sigma:0}]};
}
function readAssociation(r){
 check(r?.kind?.startsWith('pattern-association:')&&Array.isArray(r.signals)&&r.signals.length===2);
 const q={id:r.id,observer:r.observer,subject:r.subject,tick:r.tick,modality:r.kind.slice(20),label:r.signals[0].name?.slice(6),episode:r.signals[1].name?.slice(8)};
 check(JSON.stringify(patternAssociationEvent(q))===JSON.stringify(r));return q;
}
export function recognizePattern(history,tick,targetId,{tolerances,minEvidence=2,maxAgeTicks=60000,associationModality='visual'}={}){
 check(history?.version===1&&nat(tick)&&token(targetId)&&Array.isArray(tolerances)&&tolerances.length>=2&&tolerances.length<=12&&nat(minEvidence)&&minEvidence>=2&&minEvidence<=16&&nat(maxAgeTicks)&&maxAgeTicks>0&&token(associationModality));
 check(tolerances.every(t=>token(t?.name)&&token(t.unit)&&Number.isFinite(t.tolerance)&&t.tolerance>0)&&new Set(tolerances.map(t=>t.name)).size===tolerances.length);
 const patterns=localPatternObservations(history,tick),target=patterns.find(p=>p.id===targetId);
 if(!target)return null;
 const find=(r,t)=>r.features.find(f=>f.name===t.name&&f.unit===t.unit);
 if(!tolerances.every(t=>find(target,t)))return null;
 const seen=new Set(),matches=[];
 for(const row of patterns){
  if(row.tick>=target.tick||target.tick-row.tick>maxAgeTicks||row.subject===target.subject||row.modality!==target.modality||seen.has(row.subject))continue;
  let error=0;for(const t of tolerances){const a=find(target,t),b=find(row,t);if(!b){error=Infinity;break;}error=Math.max(error,(Math.abs(a.value-b.value)+a.sigma+b.sigma)/t.tolerance);}
  if(error<=1){seen.add(row.subject);matches.push({id:row.id,subject:row.subject,tick:row.tick,error});}
 }
 const associations=new Map();for(const r of history.rows){
  if(r.observer!==history.observer||r.tick>=target.tick||r.kind!=='pattern-association:'+associationModality)continue;
  const a=readAssociation(r),list=associations.get(a.subject)??[];list.push(a);associations.set(a.subject,list);
 }
 const labels=new Map();let conflicting=false;
 for(const m of matches){
  const links=(associations.get(m.subject)??[]).filter(a=>a.tick>=m.tick);const unique=new Set(links.map(a=>a.label));
  if(unique.size>1){conflicting=true;continue;}if(!unique.size)continue;
  const label=links[0].label,episodes=labels.get(label)??new Set();for(const a of links)episodes.add(a.episode);labels.set(label,episodes);
 }
 const candidates=[...labels].map(([label,episodes])=>({label,episodes:[...episodes].sort(cmp),support:episodes.size})).sort((a,b)=>b.support-a.support||cmp(a.label,b.label));
 const status=conflicting||candidates.length>1?'ambiguous':candidates[0]?.support>=minEvidence?'candidate':matches.length>=minEvidence?'recurring':'unknown';
 return {observation:target.id,status,candidate:status==='candidate'?candidates[0].label:null,matchingEvidence:matches.map(m=>m.id),candidates};
}

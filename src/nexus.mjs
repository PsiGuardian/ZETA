// NEXUS A: observer-local contextual priority, no global reputation or task dispatch.
import {fidesReport} from './fides.mjs';
const check=b=>{if(!b)throw RangeError('NEXUS boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const order=(a,b)=>a<b?-1:a>b?1:0;
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
// Experimental half-life in simulation ticks; no deletion of historical evidence.
export const NEXUS_HALF_LIFE=64;
export function nexusRelations(archive,observer,tick){
 check(identity(observer)&&nat(tick)&&(!archive||archive.observer===observer));
 if(!archive)return [];
 return fidesReport(archive,tick).map(g=>{
  const evaluated=g.commitments.filter(c=>['fulfilled','fulfilled-late','nonfulfilled-observed'].includes(c.status));
  const lastTick=evaluated.length?Math.max(...evaluated.map(c=>c.outcomeTick)):null;
  const age=lastTick===null?null:tick-lastTick,weight=age===null?0:2**(-age/NEXUS_HALF_LIFE);
  // One observation is insufficient to bias partner choice; unknown stays neutral.
  const priority=g.sampleSize>=2?(2*g.reliability-1)*weight:0;
  return {peer:g.peer,operation:g.operation,context:g.context,reliability:g.reliability,sampleSize:g.sampleSize,lastTick,age,weight,priority};
 });
}
// Context is the exact observed affordance site identifier, never a global
// community label. Ambiguous multi-site context does not influence choice.
export function nexusPriority(relations,peer,operation,sites){
 check(Array.isArray(relations)&&Array.isArray(sites));
 const unique=[...new Set(sites)];
 if(unique.length!==1)return 0;
 return relations.find(r=>r.peer===peer&&r.operation===operation&&r.context===unique[0])?.priority??0;
}
// Host analysis only: reciprocal, recent positive directed histories form
// diagnostic connected components. No memberships or scores returned to agents.
export function nexusCommunities(archives,tick){
 check(Array.isArray(archives)&&nat(tick));
 const nodes=new Set(),directions=new Map(),edges=[];
 let world=null;
 for(const a of archives){
  const who=identity(a?.observer);check(who&&!nodes.has(a.observer)&&(world===null||who[1]===world));world=who[1];nodes.add(a.observer);
 }
 const k=(a,b)=>JSON.stringify([a,b]);
 for(const a of archives)for(const r of nexusRelations(a,a.observer,tick)){
  if(!nodes.has(r.peer)||r.sampleSize<2||r.priority<=0||r.age>NEXUS_HALF_LIFE)continue;
  const key=k(a.observer,r.peer),rows=directions.get(key)??[];rows.push(r);directions.set(key,rows);
 }
 const adj=new Map([...nodes].map(n=>[n,new Set()]));
 for(const [key,rows] of directions){
  const [a,b]=JSON.parse(key);
  if(order(a,b)>=0)continue;
  const reverse=directions.get(k(b,a))??[];
  const shared=rows.filter(x=>reverse.some(y=>x.context===y.context&&x.operation===y.operation)).map(x=>({context:x.context,operation:x.operation}));
  if(shared.length){adj.get(a).add(b);adj.get(b).add(a);edges.push({a,b,shared});}
 }
 const seen=new Set(),components=[];
 for(const a of [...nodes].sort(order)){
  if(seen.has(a))continue;
  const members=[a];seen.add(a);
  for(let i=0;i<members.length;i++)for(const b of adj.get(members[i]))if(!seen.has(b)){seen.add(b);members.push(b);}
  components.push(members.sort(order));
 }
 return {tick,components,edges:edges.sort((a,b)=>order(k(a.a,a.b),k(b.a,b.b))),interpretation:'diagnostic reciprocal positive observed relations among supplied observers; not social membership or authority'};
}

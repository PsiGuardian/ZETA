// DIVERSITAS A: host-only observed practice distributions, never agent knowledge.
import {assertTraditionHistory,traditionReport} from './traditio-activitas.mjs';
const check=b=>{if(!b)throw RangeError('DIVERSITAS boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0,order=(a,b)=>a<b?-1:a>b?1:0;
const valid=s=>Array.isArray(s)&&s.length>=1&&s.length<=8&&s.every(x=>Array.isArray(x)&&x.length===5&&x.slice(0,4).every(v=>typeof v==='string'&&v.length>0)&&Number.isFinite(x[4]));
// Normalized edit distance on symbolic steps, with bounded relative parameter cost.
export function practiceDistance(a,b){
 check(valid(a)&&valid(b));
 const cost=(x,y)=>x.slice(0,4).every((v,i)=>v===y[i])?Math.min(1,Math.abs(x[4]/Math.max(1,Math.abs(x[4]),Math.abs(y[4]))-y[4]/Math.max(1,Math.abs(x[4]),Math.abs(y[4])))):1;
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  const next=[i];for(let j=1;j<=b.length;j++)next.push(Math.min(row[j]+1,next[j-1]+1,row[j-1]+cost(a[i-1],b[j-1])));row=next;
 }
 return row[b.length]/Math.max(a.length,b.length);
}
export function diversityReport(h,{fromTick=0,threshold=.2,populations=[]}={}){
 assertTraditionHistory(h);check(nat(fromTick)&&fromTick<=h.tick&&Number.isFinite(threshold)&&threshold>=0&&threshold<=1&&Array.isArray(populations));
 const all=new Map(h.performances.map(p=>[p.id,p])),membership=new Map();
 for(const x of populations){check(all.has(x?.performanceId)&&typeof x.population==='string'&&x.population.length>0&&x.population.length<=128&&!membership.has(x.performanceId));membership.set(x.performanceId,x.population);}
 const rows=h.performances.filter(p=>p.lastTick>=fromTick),signatures=[...new Set(rows.map(p=>p.signature))].sort(order);
 // Complete-link greedy clustering, bounded and deterministic; no chaining.
 check(signatures.length<=512);
 const groups=[],parsed=new Map(signatures.map(s=>[s,JSON.parse(s)])),groupBy=new Map();
 for(const s of signatures){
  let g=groups.find(g=>g.signatures.every(t=>practiceDistance(parsed.get(s),parsed.get(t))<=threshold));
  if(!g){g={id:s,signatures:[],performances:0,performers:new Set()};groups.push(g);}
  g.signatures.push(s);groupBy.set(s,g);
 }
 const populationsMap=new Map();let unassigned=0;
 for(const p of rows){
  const g=groupBy.get(p.signature);g.performances++;g.performers.add(p.actor);
  const label=membership.get(p.id);if(label===undefined){unassigned++;continue;}
  const x=populationsMap.get(label)??{population:label,count:0,counts:new Map(),performers:new Set()};x.count++;x.counts.set(g.id,(x.counts.get(g.id)??0)+1);x.performers.add(p.actor);populationsMap.set(label,x);
 }
 const distribution=[...populationsMap.values()].sort((a,b)=>order(a.population,b.population)).map(x=>({population:x.population,performances:x.count,performers:x.performers.size,variants:groups.map(g=>({id:g.id,count:x.counts.get(g.id)??0,frequency:(x.counts.get(g.id)??0)/x.count}))}));
 const divergence=[];
 for(let i=0;i<distribution.length;i++)for(let j=i+1;j<distribution.length;j++){
  const a=distribution[i],b=distribution[j],js=a.variants.reduce((sum,v,k)=>{const p=v.frequency,q=b.variants[k].frequency,m=(p+q)/2;return sum+(p?p*Math.log2(p/m)/2:0)+(q?q*Math.log2(q/m)/2:0);},0);
  divergence.push({a:a.population,b:b.population,jensenShannonBits:Math.max(0,Math.min(1,js))});
 }
 const edges=h.associations.map(e=>({source:e.source,destination:e.destination,variantObserved:e.variantObserved,sourcePopulation:membership.get(e.source)??null,destinationPopulation:membership.get(e.destination)??null}));
 return {tick:h.tick,fromTick,threshold,variants:groups.map(g=>({...g,performers:g.performers.size})),distribution,unassigned,divergence,lineage:edges,history:traditionReport(h),interpretation:'observed performances only; population labels supplied per historical observation, not inferred biology or cultural membership'};
}

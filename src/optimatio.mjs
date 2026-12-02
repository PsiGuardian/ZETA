// OPTIMATIO: deterministic target-order exploration and exact-context evidence.
import {discoverFabricationMethods} from './methodus.mjs';
import {rankFabricationHypotheses,assertFabricationLearning} from './fab-c23-learning.mjs';
const check=b=>{if(!b)throw RangeError('OPTIMATIO boundary');};
const order=(a,b)=>a<b?-1:a>b?1:0,cp=structuredClone;
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort(order).map(k=>[k,canon(x[k])])):x;
const key=x=>JSON.stringify(canon(x));
export function optimizeMethods(a,c,tick,{budget=4096,limit=32}={}){
 rankFabricationHypotheses(null,c,[],tick);if(a)assertFabricationLearning(a,a.observer,tick);
 check(Number.isSafeInteger(budget)&&budget>=1&&budget<=65536&&Number.isSafeInteger(limit)&&limit>=1&&limit<=128);
 const ids=c.targets.map((_,i)=>i),vol=i=>c.targets[i].sizeMm.reduce((p,n)=>p*BigInt(n),1n),orders=[ids,ids.slice().reverse(),ids.slice().sort((i,j)=>vol(i)>vol(j)?-1:vol(i)<vol(j)?1:i-j),ids.slice().sort((i,j)=>vol(i)<vol(j)?-1:vol(i)>vol(j)?1:i-j)];
 const unique=[...new Map(orders.map(o=>[key(o),o])).values()],out=new Map();let visited=0,truncated=false;
 for(let i=0;i<unique.length;i++){
  const remaining=budget-visited;if(remaining<=0){truncated=true;break;}
  const o=unique[i],d=discoverFabricationMethods({...c,targets:o.map(j=>c.targets[j])},{budget:Math.max(1,Math.floor(remaining/(unique.length-i))),limit});
  visited+=d.visited;truncated||=d.truncated;
  for(const x of d.candidates){
   const k=key(x.method);if(!out.has(k))out.set(k,{...x,targetOrder:o.slice(),cutCount:x.method.filter(s=>s.kind==='cut').length,remainingMassG:x.remainingPieces.reduce((n,p)=>n+BigInt(p.mass),0n).toString()});
  }
 }
 const exact=(a?.rows??[]).filter(r=>key(r.context)===key(c)),byMethod=new Map();
 for(const r of exact){const k=key(r.method),v=byMethod.get(k)??[];v.push(r);byMethod.set(k,v);}
 const candidates=[...out.values()].map(x=>{
  const rows=byMethod.get(key(x.method))??[],ok=rows.filter(r=>r.status==='native-inventory-realized-in-sandbox'),no=rows.filter(r=>r.refusal!==null),cost=ok.map(r=>BigInt(r.workSpentUJ));
  return {...x,realized:ok.length,refused:no.length,minimumObservedWorkUJ:cost.length?cost.reduce((a,b)=>a<b?a:b).toString():null,refusals:no.map(r=>({id:r.id,...r.refusal,workSpentUJ:r.workSpentUJ}))};
 }).sort((a,b)=>(b.realized-b.refused)-(a.realized-a.refused)||(a.minimumObservedWorkUJ!==null&&b.minimumObservedWorkUJ!==null?(BigInt(a.minimumObservedWorkUJ)<BigInt(b.minimumObservedWorkUJ)?-1:BigInt(a.minimumObservedWorkUJ)>BigInt(b.minimumObservedWorkUJ)?1:0):Number(b.minimumObservedWorkUJ!==null)-Number(a.minimumObservedWorkUJ!==null))||a.cutCount-b.cutCount||order(key(a.method),key(b.method)));
 // Different energy budgets are not equivalent. Report separate observed
 // constraints on otherwise identical contexts, without inferring a threshold.
 const geometryKey=x=>{const {energyUJ,...rest}=x;return key(rest);};
 const budgetEvidence=(a?.rows??[]).filter(r=>geometryKey(r.context)===geometryKey(c)).map(r=>({id:r.id,method:cp(r.method),energyUJ:r.context.energyUJ,status:r.status,refusal:cp(r.refusal),workSpentUJ:r.workSpentUJ}));
 return {visited,truncated:truncated||candidates.length>limit,candidates:candidates.slice(0,limit),budgetEvidence,interpretation:'symbolic alternatives, no predicted energy cost or native admission'};
}

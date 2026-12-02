// STRATEGIA: bounded planning in a declared, subjective model; no physical execution.
import {nativeExperimentalGoal} from './experimentum.mjs';
import {forecasts} from './praevisio.mjs';
const check=b=>{if(!b)throw RangeError('STRATEGIA invalid input');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const list=x=>{check(Array.isArray(x)&&x.length<=256&&Array.from(x).every(id)&&new Set(x).size===x.length);return [...x].sort(cmp);};
function stock(x){check(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length<=64);return Object.fromEntries(Object.keys(x).sort(cmp).map(k=>{check(id(k)&&nat(x[k]));return [k,x[k]];}));}
const qty=(s,k)=>Object.hasOwn(s,k)?s[k]:0;
const normalizeState=s=>({facts:list(s?.facts),resources:stock(s?.resources)});
function normalizeAction(a){
 check(a&&id(a.id)&&id(a.operation)&&nat(a.cost)&&a.cost>0&&Array.isArray(a.evidence)&&a.evidence.length>0&&typeof a.admissible==='boolean');
 const requires=list(a.requires),adds=list(a.adds),removes=list(a.removes),tools=list(a.tools),evidence=list(a.evidence);
 check(!adds.some(x=>removes.includes(x)));
 return {id:a.id,operation:a.operation,cost:a.cost,requires,adds,removes,tools,evidence,consume:stock(a.consume),produce:stock(a.produce),admissible:a.admissible};
}
function transition(s,a){
 if(!a.admissible||![...a.requires,...a.tools].every(x=>s.facts.includes(x))||Object.entries(a.consume).some(([k,n])=>qty(s.resources,k)<n))return null;
 const r={...s.resources};
 for(const [k,n] of Object.entries(a.consume))r[k]=qty(r,k)-n;
 for(const [k,n] of Object.entries(a.produce)){const v=qty(r,k)+n;check(nat(v));Object.defineProperty(r,k,{value:v,enumerable:true,writable:true,configurable:true});}
 return normalizeState({facts:[...new Set([...s.facts.filter(x=>!a.removes.includes(x)),...a.adds])],resources:r});
}
const reached=(s,g)=>g.facts.every(x=>s.facts.includes(x))&&Object.entries(g.resources).every(([k,n])=>qty(s.resources,k)>=n);
export function planStrategy({state,goal,actions,budget,maxDepth=6,maxExpanded=2048,excluded=[]}={}){
 const start=normalizeState(state),target=normalizeState(goal),blocked=list(excluded);
 check(Array.isArray(actions)&&actions.length<=128&&nat(budget)&&nat(maxDepth)&&maxDepth<=12&&nat(maxExpanded)&&maxExpanded>0&&maxExpanded<=10000);
 const ops=Array.from(actions,normalizeAction).sort((a,b)=>cmp(a.id,b.id));check(new Set(ops.map(a=>a.id)).size===ops.length);
 const queue=[{state:start,cost:0,steps:[]}],seen=new Map();let expanded=0;
 while(queue.length&&expanded<maxExpanded){
  queue.sort((a,b)=>a.cost-b.cost||a.steps.length-b.steps.length||cmp(JSON.stringify(a.steps.map(s=>s.id)),JSON.stringify(b.steps.map(s=>s.id))));
  const q=queue.shift(),key=JSON.stringify([q.state,q.steps.length]);if(seen.has(key)&&seen.get(key)<=q.cost)continue;seen.set(key,q.cost);expanded++;
  if(reached(q.state,target))return {status:'planned',goal:target,cost:q.cost,steps:q.steps,predictedState:q.state,expanded,assumption:'subjective-model'};
  if(q.steps.length===maxDepth)continue;
  for(const a of ops){if(blocked.includes(a.id)||a.cost>budget-q.cost)continue;const next=transition(q.state,a);if(!next)continue;
   if(queue.length>=maxExpanded)return {status:'search-limited',goal:target,steps:[],expanded};
   queue.push({state:next,cost:q.cost+a.cost,steps:[...q.steps,{id:a.id,operation:a.operation,requires:[...a.requires],tools:[...a.tools],consume:{...a.consume},evidence:[...a.evidence],predictedState:next}]});
  }
 }
 return {status:queue.length?'search-limited':'no-plan',goal:target,steps:[],expanded};
}
// Only a newly admitted observation can establish achieved subgoals. Never advance on an intent.
export function replanStrategy(options,{failedAction,observedState}={}){
 check(id(failedAction));return planStrategy({...options,state:observedState,excluded:[...new Set([...(options.excluded??[]),failedAction])]});
}
// A native vital priority can suspend a long-term goal, not command a motor.
export function strategicPriority(agent,{futureGoal,critical=35}={}){
 check(id(futureGoal)&&nat(critical)&&critical<=100);
 const vital=nativeExperimentalGoal(agent);return vital.deficit>100-critical?{kind:'vital',metric:vital.metric,deficit:vital.deficit}:{kind:'future',goal:futureGoal};
}
// Tools are only considered where the observer has actual supporting personal evidence.
export function knownToolOptions(history,goal,{tick,operations}){
 return forecasts(history,goal,{tick,operations}).filter(r=>r.effectiveWeight>=2&&r.expectedSignedDelta>0).map(r=>({operation:r.operation,evidence:r.evidence,expectedGain:r.expectedGain,expectedLoss:r.expectedLoss}));
}
// Coordination is voluntary: match explicit offers, not a global assignment of individuals.
export function coordinateOffers(requests,offers){
 check(Array.isArray(requests)&&requests.length<=256&&Array.isArray(offers)&&offers.length<=256);
 const normalize=x=>{check(x&&id(x.id)&&id(x.actor)&&id(x.goal)&&nat(x.cost));return {id:x.id,actor:x.actor,goal:x.goal,cost:x.cost};};
 const r=Array.from(requests,normalize).sort((a,b)=>cmp(a.id,b.id)),o=Array.from(offers,normalize).sort((a,b)=>a.cost-b.cost||cmp(a.id,b.id));
 check(new Set(r.map(x=>x.id)).size===r.length&&new Set(o.map(x=>x.id)).size===o.length);
 const busy=new Set(),out=[];
 for(const a of r){if(busy.has(a.actor))continue;const b=o.find(x=>x.goal===a.goal&&x.actor!==a.actor&&!busy.has(x.actor)&&x.cost<=a.cost);if(!b)continue;busy.add(a.actor);busy.add(b.actor);out.push({request:a.id,offer:b.id,actors:[a.actor,b.actor],goal:a.goal,status:'proposal'});}
 return out;
}

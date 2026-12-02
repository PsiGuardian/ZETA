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
export function planStrategy({state,goal,actions,budget,maxDepth=6,maxExpanded=2048,excluded=[],ceilings={}}={}){
 const start=normalizeState(state),target=normalizeState(goal),blocked=list(excluded),caps=stock(ceilings);
 const within=s=>Object.entries(caps).every(([k,n])=>qty(s.resources,k)<=n);check(within(start));
 check(Array.isArray(actions)&&actions.length<=128&&nat(budget)&&nat(maxDepth)&&maxDepth<=12&&nat(maxExpanded)&&maxExpanded>0&&maxExpanded<=10000);
 const ops=Array.from(actions,normalizeAction).sort((a,b)=>cmp(a.id,b.id));check(new Set(ops.map(a=>a.id)).size===ops.length);
 const queue=[{state:start,cost:0,steps:[]}],seen=new Map();let expanded=0;
 while(queue.length&&expanded<maxExpanded){
  queue.sort((a,b)=>a.cost-b.cost||a.steps.length-b.steps.length||cmp(JSON.stringify(a.steps.map(s=>s.id)),JSON.stringify(b.steps.map(s=>s.id))));
  const q=queue.shift(),key=JSON.stringify([q.state,q.steps.length]);if(seen.has(key)&&seen.get(key)<=q.cost)continue;seen.set(key,q.cost);expanded++;
  if(reached(q.state,target))return {status:'planned',goal:target,cost:q.cost,steps:q.steps,predictedState:q.state,expanded,assumption:'subjective-model'};
  if(q.steps.length===maxDepth)continue;
  for(const a of ops){if(blocked.includes(a.id)||a.cost>budget-q.cost)continue;const next=transition(q.state,a);if(!next||!within(next))continue;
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

// Receding-horizon planning in quantized vital points, derived from personal empirical forecasts.
export function nativeStrategy(history,agent,{tick,eligible}={}){
 const goal=nativeExperimentalGoal(agent);check(nat(tick)&&Array.isArray(eligible));
 if(goal.deficit>65||agent.energy<35)return null;
 const fields={energy:agent.energy,hydration:agent.vita?.hydration,rest:agent.vita?.rest,satiety:agent.vita?.satiety};
 const metrics=Object.keys(fields).filter(k=>Number.isFinite(fields[k]));
 const resources=Object.fromEntries(metrics.map(k=>[k,Math.floor(fields[k])-35]));
 const ceilings=Object.fromEntries(metrics.map(k=>[k,65]));
 const target=Math.min(65,resources[goal.metric]+5);if(target<=resources[goal.metric])return null;
 const rows=new Map(metrics.map(metric=>[metric,new Map(forecasts(history,{metric,unit:'native-vital-point'},{tick,operations:eligible}).map(r=>[r.operation,r]))]));
 const actions=[];
 for(const operation of eligible){
  const models=metrics.map(k=>[k,rows.get(k).get(operation)]);
  if(models.some(([,r])=>r.effectiveWeight<2||r.expectedSignedDelta===null))continue;
  const consume={},produce={},evidence=new Set();
  for(const [k,r] of models){const delta=Math.floor(r.expectedSignedDelta);if(delta<0)consume[k]=-delta;else if(delta>0)produce[k]=delta;for(const e of r.evidence)evidence.add(e);}
  actions.push({id:operation,operation,cost:1,requires:[],adds:[],removes:[],tools:[],consume,produce,evidence:[...evidence].slice(0,256),admissible:true});
 }
 const p=planStrategy({state:{facts:[],resources},goal:{facts:[],resources:{[goal.metric]:target}},actions,budget:4,maxDepth:4,maxExpanded:256,ceilings});
 return p.status==='planned'&&p.steps.length?{...p,operation:p.steps[0].operation,metric:goal.metric,bias:.18}:null;
}

// Persist the local planning cursor, not a physical transaction or an executor.
// After an ambiguous result, the same pending intention must be reconciled or explicitly abandoned.
export class StrategicAgenda{
 #observer;#goal;#actions;#budget;#excluded=[];#pending=null;#sequence=0;#tick=-1;
 constructor({observer,goal,actions,budget}){
  check(id(observer)&&Array.isArray(actions)&&actions.length<=128&&nat(budget));this.#observer=observer;this.#goal=normalizeState(goal);this.#actions=Array.from(actions,normalizeAction).sort((a,b)=>cmp(a.id,b.id));check(new Set(this.#actions.map(a=>a.id)).size===this.#actions.length);this.#budget=budget;
 }
 propose(observedState,tick){
  check(nat(tick)&&tick>=this.#tick);
  if(this.#pending)return {status:'pending',intent:structuredClone(this.#pending)};
  const plan=planStrategy({state:observedState,goal:this.#goal,actions:this.#actions,budget:this.#budget,excluded:this.#excluded});
  this.#tick=tick;
  if(plan.status!=='planned'||!plan.steps.length)return {status:plan.status==='planned'?'goal-observed':plan.status,plan};
  const a=this.#actions.find(a=>a.id===plan.steps[0].id),sequence=this.#sequence+1;check(nat(sequence));
  this.#sequence=sequence;this.#pending={sequence,observer:this.#observer,tick,actionId:a.id,operation:a.operation,cost:a.cost};
  return {status:'proposed',intent:structuredClone(this.#pending),plan};
 }
 settle({sequence,tick,status,evidence,observedState}={}){
  check(this.#pending&&sequence===this.#pending.sequence&&nat(tick)&&tick>=this.#tick&&tick>=this.#pending.tick&&['observed-success','observed-failure','uncertain'].includes(status));
  const evidenceIds=list(evidence);check(evidenceIds.length>0);
  const state=normalizeState(observedState);this.#tick=tick;
  if(status==='uncertain')return {status:'pending',intent:structuredClone(this.#pending)};
  const a=this.#actions.find(a=>a.id===this.#pending.actionId);
  // A positive observation is not enough if the required observable effect is missing.
  const effective=status==='observed-success'&&a.adds.every(x=>state.facts.includes(x))&&a.removes.every(x=>!state.facts.includes(x));
  this.#budget-=a.cost; // cost is a planning allowance, not a physical debit
  if(!effective)this.#excluded=list([...new Set([...this.#excluded,a.id])]);
  this.#pending=null;
  return {status:effective?'observed':'replan',goalObserved:reached(state,this.#goal),evidence:evidenceIds};
 }
 snapshot(){return structuredClone({version:1,observer:this.#observer,goal:this.#goal,actions:this.#actions,budget:this.#budget,excluded:this.#excluded,pending:this.#pending,sequence:this.#sequence,tick:this.#tick});}
 static restore(x){
  check(x?.version===1&&nat(x.sequence)&&(x.tick===-1||nat(x.tick))&&(x.tick!==-1||x.sequence===0));
  const a=new StrategicAgenda(x);a.#excluded=list(x.excluded);check(a.#excluded.every(id=>a.#actions.some(op=>op.id===id)));
  if(x.pending!==null){const p=x.pending,op=a.#actions.find(op=>op.id===p?.actionId);check(op&&op.admissible&&p.observer===x.observer&&p.sequence===x.sequence&&p.sequence>0&&nat(p.tick)&&p.tick<=x.tick&&p.operation===op.operation&&p.cost===op.cost&&p.cost<=x.budget&&!a.#excluded.includes(op.id));a.#pending={sequence:p.sequence,observer:p.observer,tick:p.tick,actionId:p.actionId,operation:p.operation,cost:p.cost};}
  a.#sequence=x.sequence;a.#tick=x.tick;return a;
 }
}

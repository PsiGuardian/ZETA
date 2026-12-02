// INTELLIGENTIA: local material agency. The host supplies observations and dispatches intentions.
import {associations} from './associatio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('INTELLIGENTIA invalid state');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const copy=structuredClone,order=(a,b)=>a<b?-1:a>b?1:0;
function action(a){check(id(a?.operation)&&id(a.from)&&id(a.to)&&a.from!==a.to&&nat(a.amount)&&a.amount>0&&id(a.unit));return {operation:a.operation,from:a.from,to:a.to,amount:a.amount,unit:a.unit};}
const key=a=>JSON.stringify(action(a));
function objective(g){check(id(g?.metric)&&id(g.unit)&&[1,-1].includes(g.direction??1)&&Number.isFinite(g.minimum??0)&&(g.minimum??0)>=0);return {metric:g.metric,unit:g.unit,direction:g.direction??1,minimum:g.minimum??0};}
export function destinationDeficit(g,s){
 if(s.capacity===undefined)return null;
 check(Number.isFinite(s.capacity)&&s.capacity>0&&s.value>=0&&s.value<=s.capacity&&Number.isFinite(s.sigma)&&s.sigma>=0);
 return (g.direction??1)===1?1-Math.min(1,(s.value+s.sigma)/s.capacity):Math.max(0,(s.value-s.sigma)/s.capacity);
}
function context(c){
 check(Array.isArray(c?.sites)&&c.sites.length<=64&&Array.isArray(c.operations)&&c.operations.length<=64&&Array.from(c.operations).every(id)&&new Set(c.operations).size===c.operations.length);
 const sites=Array.from(c.sites,s=>{check(id(s?.id)&&typeof s.reachable==='boolean'&&Number.isFinite(s.value)&&Number.isFinite(s.sigma)&&s.sigma>=0&&typeof s.destination==='boolean');if(s.capacity!==undefined)destinationDeficit({direction:1},s);return {id:s.id,reachable:s.reachable,value:s.value,sigma:s.sigma,destination:s.destination,...(s.capacity===undefined?{}:{capacity:s.capacity})};});
 check(new Set(sites.map(s=>s.id)).size===sites.length);return {sites,operations:[...c.operations]};
}
function plan(p){
 check(Array.isArray(p?.steps)&&p.steps.length>0&&p.steps.length<=2&&id(p.origin)&&Array.isArray(p.evidence)&&p.evidence.length<=256&&Array.from(p.evidence).every(id));
 const steps=Array.from(p.steps,action);check(steps.length===1||steps[0].to===steps[1].from&&steps[0].unit===steps[1].unit&&steps[0].amount>=steps[1].amount);
 return {steps,origin:p.origin,evidence:[...new Set(p.evidence)],status:'hypothesis-only'};
}
// A primitive affordance is a current local sensory record, not an observed successful recipe.
export function observedProbes(history,raw,tick,{limit=32}={}){
 const c=context(raw);check(nat(tick)&&nat(limit)&&limit<=128&&Array.isArray(history?.rows));
 const sites=new Map(c.sites.map(s=>[s.id,s])),out=[],seen=new Set();
 for(const r of history.rows){if(r.tick!==tick||!sites.has(r.subject)||!r.kind.startsWith('affordance:'))continue;
  const operation=r.kind.slice(11);if(!c.operations.includes(operation))continue;
  const s=r.signals.find(x=>x.name==='available-amount');if(!s||!id(s.unit)||!Number.isFinite(s.value)||!Number.isFinite(s.sigma)||s.sigma<0)continue;
  const amount=Math.floor(Math.min(Number.MAX_SAFE_INTEGER,s.value-s.sigma)/4);if(!nat(amount)||amount===0)continue;
  for(const d of [...c.sites].sort((a,b)=>order(a.id,b.id)))if(d.destination&&d.id!==r.subject){const a={operation,from:r.subject,to:d.id,amount,unit:s.unit},k=key(a);if(!seen.has(k)&&out.length<limit){seen.add(k);out.push({steps:[a],origin:'probe',evidence:[r.id],status:'hypothesis-only'});}}
 }
 return out;
}
// Prioritize an observed destination with low signed stock, not an externally assigned target.
// No destination or opportunity is fabricated; unknown risk remains a hypothesis.
export function chooseMaterialPlan({objective:raw,context:rawContext,proposals,knowledge,excluded=[],explore=true}){
 const g=objective(raw),c=context(rawContext),sites=new Map(c.sites.map(s=>[s.id,s]));
 check(Array.isArray(proposals)&&proposals.length<=128&&Array.isArray(knowledge)&&knowledge.length<=128&&Array.isArray(excluded)&&typeof explore==='boolean');
 const candidates=proposals.map(plan),known=new Map(knowledge.map(r=>[key(r.action),r]));
 for(const r of knowledge)if(r.status==='repeated-benefit')candidates.push(plan({steps:[r.action],origin:'exploit',evidence:r.evidence}));
 const measured=c.sites.some(s=>s.destination&&s.capacity!==undefined),eligibleDestination=s=>s?.destination&&(!measured||(destinationDeficit(g,s)??0)>0);
 const valid=candidates.filter(p=>(explore||p.origin!=='probe')&&p.steps.every(a=>sites.has(a.from)&&sites.has(a.to)&&c.operations.includes(a.operation)&&!excluded.includes(key(a))&&known.get(key(a))?.status!=='contested')&&eligibleDestination(sites.get(p.steps.at(-1).to)));
 const score=p=>{const target=sites.get(p.steps.at(-1).to),a=known.get(key(p.steps[0]));return [measured?-destinationDeficit(g,target):g.direction*target.value+target.sigma,explore?(p.origin==='new-destination'?0:p.origin==='composition'?1:p.origin==='parameter-variation'?2:3):(a?.self?0:1),-(a?.meanGain??0),p.steps.length,JSON.stringify(p.steps)];};
 valid.sort((a,b)=>{const x=score(a),y=score(b);for(let i=0;i<4;i++){if(x[i]!==y[i])return x[i]<y[i]?-1:1;}return order(x[4],y[4]);});
 return copy(valid[0]??null);
}
function pending(p,observer,slot,seq,tick,current,index){
 check(p?.observer===observer&&p.sequence===seq&&nat(p.tick)&&p.tick<=tick&&['navigate','material'].includes(p.kind)&&['proposed','uncertain','confirmed'].includes(p.dispatch)&&p.subject==='agency:'+slot+':'+seq&&current&&p.index===index);
 const a=current.steps[index];check(a);
 if(p.kind==='material')check(key(p.action)===key(a)&&p.target===null);
 else check(p.action===null&&[a.from,a.to].includes(p.target));
 return {observer,sequence:seq,tick:p.tick,kind:p.kind,dispatch:p.dispatch,subject:p.subject,index,target:p.target,action:p.action===null?null:action(p.action)};
}
export class MaterialAgency{
 #observer;#goal;#slot;#plan=null;#index=0;#pending=null;#sequence=0;#tick=-1;#lastProposal=-1;#blocked=new Map();#lastContributionTick=-1;
 constructor(observer,goal,slot=1){check(typeof observer==='string'&&observer.length>0&&observer.length<=256&&nat(slot)&&slot>=1&&slot<=16);this.#observer=observer;this.#goal=objective(goal);this.#slot=slot;}
 #abandon(tick){const a=this.#plan?.steps[this.#index];if(a){this.#blocked.set(key(a),Math.min(Number.MAX_SAFE_INTEGER,tick+8));if(this.#blocked.size>128)this.#blocked.delete(this.#blocked.keys().next().value);}this.#plan=null;this.#index=0;this.#pending=null;}
 decide({tick,physiology,context:raw,proposals,knowledge,explore=true}){
  check(nat(tick)&&tick>=this.#tick);const c=context(raw),sites=new Map(c.sites.map(s=>[s.id,s]));
  const vital=nativeExperimentalGoal({energy:physiology?.energy,vita:physiology});this.#tick=tick;
  for(const [k,until] of this.#blocked)if(until<=tick)this.#blocked.delete(k);
  if(this.#pending){
   if(this.#pending.kind==='navigate'&&this.#pending.dispatch==='confirmed'&&tick>this.#pending.tick&&sites.get(this.#pending.target)?.reachable)this.#pending=null;
   else return {status:'pending',intent:copy(this.#pending),vitalPriority:vital.deficit>65};
  }
  if(vital.deficit>65)return {status:'vital',metric:vital.metric};
  if(this.#lastProposal===tick)return {status:'defer'};
  if(this.#plan){const a=this.#plan.steps[this.#index],target=sites.get(this.#plan.steps.at(-1).to);if(!sites.has(a.from)||!sites.has(a.to)||!target?.destination||!c.operations.includes(a.operation)||knowledge.some(r=>key(r.action)===key(a)&&r.status==='contested'))this.#abandon(tick);else if(destinationDeficit(this.#goal,target)===0){this.#plan=null;this.#index=0;}}
  if(!this.#plan){this.#plan=chooseMaterialPlan({objective:this.#goal,context:c,proposals,knowledge,excluded:[...this.#blocked.keys()],explore});this.#index=0;}
  if(!this.#plan)return {status:'explore'};
  const a=this.#plan.steps[this.#index],target=[a.from,a.to].find(k=>!sites.get(k)?.reachable)??null;
  check(nat(this.#sequence+1));this.#sequence++;this.#lastProposal=tick;
  this.#pending={observer:this.#observer,sequence:this.#sequence,tick,kind:target?'navigate':'material',dispatch:'proposed',subject:'agency:'+this.#slot+':'+this.#sequence,index:this.#index,target,action:target?null:copy(a)};
  return {status:'proposed',goal:{...this.#goal,target:this.#plan.steps.at(-1).to},intent:copy(this.#pending),plan:copy(this.#plan)};
 }
 // A one-shot exact ACTIO contribution uses the same durable pending/settlement path.
 // No substitution, no speculative probe, and no retry under the same offer after a material proposal.
 decideContribution({tick,offerTick,offerId,physiology,context:raw,contribution}){
  check(nat(offerTick)&&offerTick<=tick&&id(offerId));const a=action(contribution),c=context(raw);
  if(this.#plan){const p=this.#plan;if(p.origin!=='actio'||p.evidence[0]!==offerId||p.steps.length!==1||key(p.steps[0])!==key(a))return {status:'busy'};
   if(this.#pending)return {status:'pending',intent:copy(this.#pending),vitalPriority:nativeExperimentalGoal({energy:physiology?.energy,vita:physiology}).deficit>65};
   return {status:'busy'};
  }
  if(offerTick<=this.#lastContributionTick)return {status:'contribution-consumed'};
  if(![a.from,a.to].every(k=>c.sites.find(s=>s.id===k)?.reachable))return {status:'navigation-needed'};
  const r=this.decide({tick,physiology,context:c,proposals:[{steps:[a],origin:'actio',evidence:[offerId]}],knowledge:[],explore:false});
  if(r.intent){check(r.intent.kind==='material'&&key(r.intent.action)===key(a));this.#lastContributionTick=offerTick;}
  return r;
 }
 dispatch(sequence,status,tick){
  const p=this.#pending;check(p&&sequence===p.sequence&&nat(tick)&&tick>=this.#tick&&['confirmed','refused','uncertain'].includes(status));check(p.dispatch!=='confirmed'||status==='confirmed');
  this.#tick=tick;if(status==='refused'){this.#abandon(tick);return {status:'replan'};}p.dispatch=status;return {status:'pending',intent:copy(p)};
 }
 // A context can disappear after a completed step. Release only the remaining, uncommitted plan.
 // Do not block its actions or learn from missing context. Never discard an outstanding transaction.
 releaseIdlePlan(tick){
  check(this.#plan!==null&&this.#pending===null&&nat(tick)&&tick>=this.#tick);
  this.#tick=tick;this.#plan=null;this.#index=0;
  return {status:'context-released',learned:false};
 }
 // Trusted journal owner has established that no command was admitted for this subject.
 // This is a local cancellation, not a physical refusal or an experimental outcome.
 discardUndispatched(sequence,tick){
  const p=this.#pending;check(p?.kind==='material'&&p.sequence===sequence&&p.dispatch==='proposed'&&nat(tick)&&tick>=this.#tick&&tick>p.tick);
  this.#tick=tick;this.#abandon(tick);return {status:'expired-undispatched',learned:false};
 }
 // A confirmed effect with no observable result can be closed without inventing evidence.
 // An uncertain or merely proposed transaction may not be cleared by a timeout.
 closeUnobserved(sequence,tick){
  const p=this.#pending;check(p&&p.sequence===sequence&&p.dispatch==='confirmed'&&nat(tick)&&tick>=this.#tick&&tick-p.tick>32);
  this.#tick=tick;this.#abandon(tick);return {status:'unobserved',learned:false};
 }
 // Only a matching admitted self-observation can settle a material step. Receipts cannot advance it.
 evidence(history,binding,tick){
  const p=this.#pending;check(p?.kind==='material'&&p.dispatch==='confirmed'&&nat(tick)&&tick>=this.#tick&&history?.observer===this.#observer&&key(binding?.action)===key(p.action));
  const e=associations(history,this.#goal).find(r=>r.operation===p.action.operation)?.episodes.find(r=>r.mode==='self'&&r.subject===p.subject&&r.actionId===binding.actionId&&r.outcomeId===binding.outcomeId&&r.actionTick>=p.tick&&r.outcomeTick<=tick);
  check(e);return copy(e);
 }
 settle(history,binding,tick,learn){
  const e=this.evidence(history,binding,tick);check(typeof learn==='function');learn();this.#tick=tick;
  if(e.result!=='positive'){this.#abandon(tick);return {status:'replan',result:e.result};}
  this.#pending=null;this.#index++;
  if(this.#index===this.#plan.steps.length){this.#plan=null;this.#index=0;return {status:'observed-complete',result:e.result};}
  return {status:'observed-step',result:e.result,index:this.#index};
 }
 snapshot(){return copy({version:1,observer:this.#observer,objective:this.#goal,slot:this.#slot,plan:this.#plan,index:this.#index,pending:this.#pending,sequence:this.#sequence,tick:this.#tick,lastProposal:this.#lastProposal,blocked:[...this.#blocked],...(this.#lastContributionTick>=0?{lastContributionTick:this.#lastContributionTick}:{})});}
 static restore(s){
  check(s?.version===1&&nat(s.sequence)&&(s.tick===-1||nat(s.tick))&&(s.lastProposal===-1||nat(s.lastProposal))&&s.lastProposal<=s.tick&&nat(s.index)&&Array.isArray(s.blocked)&&s.blocked.length<=128);
  check(nat(s.slot)&&s.slot>=1&&s.slot<=16);const a=new MaterialAgency(s.observer,s.objective,s.slot);a.#plan=s.plan===null?null:plan(s.plan);check(a.#plan?s.index<a.#plan.steps.length:s.index===0&&s.pending===null);
  a.#index=s.index;a.#sequence=s.sequence;a.#tick=s.tick;a.#lastProposal=s.lastProposal;
  if(s.lastContributionTick!==undefined){check(nat(s.lastContributionTick)&&s.lastContributionTick<=s.tick);a.#lastContributionTick=s.lastContributionTick;}
  if(s.pending!==null){check(s.sequence>0&&s.pending.tick===s.lastProposal);a.#pending=pending(s.pending,s.observer,s.slot,s.sequence,s.tick,a.#plan,s.index);}
  for(const row of s.blocked){check(Array.isArray(row)&&row.length===2&&typeof row[0]==='string'&&key(JSON.parse(row[0]))===row[0]&&nat(row[1])&&!a.#blocked.has(row[0]));a.#blocked.set(...row);}
  return a;
 }
}

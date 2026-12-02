// INVENTIO: observer-local, parameterized material experiments. No native physical authority.
import {EventMemory} from './perceptio-events.mjs';
import {associations} from './associatio.mjs';
const check=b=>{if(!b)throw RangeError('INVENTIO invalid experiment');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const order=(a,b)=>a<b?-1:a>b?1:0;
const copy=structuredClone;
function action(a){check(id(a?.operation)&&id(a.from)&&id(a.to)&&a.from!==a.to&&nat(a.amount)&&a.amount>0&&id(a.unit));return {operation:a.operation,from:a.from,to:a.to,amount:a.amount,unit:a.unit};}
const key=a=>JSON.stringify(action(a));
function goal(g){check(id(g?.metric)&&id(g.unit)&&[1,-1].includes(g.direction??1)&&Number.isFinite(g.minimum??0)&&(g.minimum??0)>=0);return {metric:g.metric,unit:g.unit,direction:g.direction??1,minimum:g.minimum??0};}
function episode(r){check(id(r?.actionId)&&id(r.outcomeId)&&r.actionId!==r.outcomeId&&id(r.subject)&&nat(r.tick)&&['self','witness'].includes(r.mode)&&['positive','negative','ambiguous'].includes(r.result)&&Number.isFinite(r.delta));check(r.teacher===undefined||r.mode==='witness'&&typeof r.teacher==='string'&&r.teacher.length<=256&&/:human:[1-9][0-9]*$/.test(r.teacher));return {action:action(r.action),actionId:r.actionId,outcomeId:r.outcomeId,subject:r.subject,tick:r.tick,mode:r.mode,result:r.result,delta:r.delta,...(r.teacher===undefined?{}:{teacher:r.teacher})};}
export class InventionLab{
 #observer;#goal;#limit;#rows=new Map();
 constructor(observer,objective,{limit=128}={}){check(typeof observer==='string'&&observer.length>0&&observer.length<=256&&nat(limit)&&limit>0&&limit<=4096);this.#observer=observer;this.#goal=goal(objective);this.#limit=limit;}
 // The trusted sensor binds local argument labels to the actually observed gesture.
 // Both events must be admitted, personal to this observer, and measure the objective.
 learn(history,binding){
  check(history?.observer===this.#observer&&id(binding?.actionId)&&id(binding.outcomeId));
  const h=EventMemory.restore(history,()=>true).snapshot(),a=action(binding.action);
  const e=associations(h,this.#goal).find(r=>r.operation===a.operation)?.episodes.find(r=>r.actionId===binding.actionId&&r.outcomeId===binding.outcomeId);
  check(e);
  const before=h.rows.find(r=>r.id===e.actionId),amount=before.signals.find(s=>s.name==='amount'&&s.unit===a.unit);
  check(amount&&amount.sigma===0&&amount.value===a.amount);
  const after=h.rows.find(r=>r.id===e.outcomeId),speaker=r=>r.signals.find(s=>s.name==='performer-id'&&s.unit==='native-id');
  const x=speaker(before),y=speaker(after);let teacher;
  if(e.mode==='witness'&&(x||y)){check(x&&y&&x.sigma===0&&y.sigma===0&&nat(x.value)&&x.value>0&&x.value===y.value);const prefix=this.#observer.match(/^(.*):human:[1-9][0-9]*$/)?.[1];check(prefix);teacher=prefix+':human:'+x.value;check(teacher!==this.#observer);}
  const r=episode({...e,tick:e.outcomeTick,action:a,...(teacher?{teacher}:{})}),old=this.#rows.get(r.outcomeId);
  if(old){check(JSON.stringify(old)===JSON.stringify(r));return false;}
  check(!this.#rows.size||r.tick>=[...this.#rows.values()].at(-1).tick);
  this.#rows.set(r.outcomeId,r);if(this.#rows.size>this.#limit)this.#rows.delete(this.#rows.keys().next().value);return true;
 }
 knowledge(){
  const groups=new Map();
  for(const r of this.#rows.values()){const k=key(r.action),g=groups.get(k)??{action:r.action,self:0,witness:0,negative:0,ambiguous:0,evidence:[],gain:0};
   if(r.result==='positive'){g[r.mode]++;if(r.mode==='self'){g.gain+=r.delta;check(Number.isFinite(g.gain));}}
   else if(r.result==='negative'&&r.mode==='self')g.negative++;else if(r.result==='ambiguous')g.ambiguous++;
   g.evidence.push(r.outcomeId);groups.set(k,g);}
  return copy([...groups.values()].map(g=>({...g,status:g.negative?'contested':g.self>=2?'repeated-benefit':g.self?'observed-benefit':g.witness?'witnessed-hypothesis':'insufficient',meanGain:g.self?g.gain/g.self:null})));
 }
 // Context is the local sensor's accessible object labels and operation affordances, not world state.
 propose({objects,operations,limit=32}={}){
  check(Array.isArray(objects)&&objects.length<=64&&Array.from(objects).every(id)&&new Set(objects).size===objects.length&&Array.isArray(operations)&&operations.length<=64&&Array.from(operations).every(id)&&nat(limit)&&limit>0&&limit<=128);
  const known=this.knowledge(),prior=new Map(known.map(g=>[key(g.action),g])),out=new Map();
  const accessible=a=>operations.includes(a.operation)&&objects.includes(a.from)&&objects.includes(a.to);
  const add=(steps,origin,evidence)=>{if(out.size>=limit||!steps.every(accessible))return;const k=JSON.stringify(steps);if(out.has(k)||steps.some(a=>prior.get(key(a))?.status==='contested'))return;out.set(k,{steps:copy(steps),origin,evidence:[...new Set(evidence)],status:'hypothesis-only'});};
  const positive=known.filter(g=>g.status==='witnessed-hypothesis'||g.status==='observed-benefit'||g.status==='repeated-benefit').slice(-64);
  for(const g of positive){const a=g.action;if(g.self<2)add([a],'reproduce',g.evidence);
   for(const to of [...objects].sort(order))if(to!==a.from&&to!==a.to){const b={...a,to};if(!prior.has(key(b)))add([b],'new-destination',g.evidence);}
   if(a.amount>1){const b={...a,amount:Math.max(1,Math.floor(a.amount/2))};if(!prior.has(key(b)))add([b],'parameter-variation',g.evidence);}
  }
  for(const g of positive)for(const h of positive)if(g.action.to===h.action.from&&g.action.unit===h.action.unit&&g.action.amount>=h.action.amount&&g.action.from!==h.action.to)add([g.action,h.action],'composition',[...g.evidence,...h.evidence]);
  return copy([...out.values()]);
 }
 // Bounded choice over the observer's own proposals. Target is an explicit subjective goal.
 // Deterministic draw belongs to the caller's native random stream, not global hidden state.
 choose({objects,operations,target,curiosity,draw}={}){
  check(id(target)&&Number.isFinite(curiosity)&&curiosity>=0&&curiosity<=1&&Number.isFinite(draw)&&draw>=0&&draw<1);
  const known=this.knowledge(),candidates=this.propose({objects,operations,limit:128}).filter(p=>p.steps.at(-1).to===target);
  const novel=candidates.filter(p=>p.origin!=='reproduce'),repeat=candidates.filter(p=>p.origin==='reproduce');
  if(draw<curiosity&&novel.length)return copy(novel[0]);
  if(repeat.length)return copy(repeat.sort((a,b)=>{const score=p=>known.find(g=>key(g.action)===key(p.steps[0]))?.meanGain??0;return score(b)-score(a);})[0]);
  return null;
 }
 // A social offer is a hypothesis; recipient must independently observe and test it.
 offer(actionValue){const g=this.knowledge().find(r=>key(r.action)===key(actionValue));return g?.status==='repeated-benefit'?{action:copy(g.action),status:'demonstration-proposal'}:null;}
 snapshot(){return copy({version:1,observer:this.#observer,objective:this.#goal,limit:this.#limit,rows:[...this.#rows.values()]});}
 static restore(s){check(s?.version===1&&Array.isArray(s.rows));const l=new InventionLab(s.observer,s.objective,{limit:s.limit});check(s.rows.length<=s.limit);let tick=-1;for(const raw of s.rows){const r=episode(raw);check(r.tick>=tick&&!l.#rows.has(r.outcomeId)&&(!r.teacher||r.teacher!==s.observer&&r.teacher.startsWith(s.observer.replace(/:human:[1-9][0-9]*$/,':human:'))));tick=r.tick;l.#rows.set(r.outcomeId,r);}return l;}
}

import {crossModalAnalogies} from './abstractio.mjs';
// No activity catalog: operation labels come from observed patterns and local affordances.
// The result is a proposal for a probe, not a physical action or demonstrated skill.
export function activityHypotheses(history,tick,{limit=32}={}){
 check(nat(limit)&&limit>0&&limit<=128);
 const analogies=crossModalAnalogies(history,tick,{limit:128}),out=new Map(),byTarget=new Map();
 const available=(subject,op)=>history.rows.some(r=>r.observer===history.observer&&r.tick===tick&&r.subject===subject&&r.kind==='affordance:'+op&&r.signals.some(s=>s.name==='available'&&s.unit==='boolean'&&s.value===1&&s.sigma===0));
 const add=(target,ops,evidence,origin)=>{
  const k=JSON.stringify([target,ops]);if(out.size>=limit||out.has(k))return;
  out.set(k,{subject:target,operations:ops,evidence:[...new Set(evidence)],origin,status:'hypothesis-only',executionAuthorized:false});
 };
 for(const a of analogies){
  if(!a.operation||!available(a.targetSubject,a.operation))continue;
  const candidates=byTarget.get(a.targetSubject)??[];
  candidates.push(a);byTarget.set(a.targetSubject,candidates);
  add(a.targetSubject,[a.operation],[a.sourceId,a.targetId],'analogical-imitation');
 }
 for(const [target,rows] of byTarget)for(const a of rows)for(const b of rows){
  if(a.operation===b.operation)continue;
  add(target,[a.operation,b.operation],[a.sourceId,b.sourceId,a.targetId,b.targetId],'novel-composition');
 }
 return copy([...out.values()]);
}
export function chooseActivityHypothesis(history,tick,{curiosity,draw,limit=32}={}){
 check(Number.isFinite(curiosity)&&curiosity>=0&&curiosity<=1&&Number.isFinite(draw)&&draw>=0&&draw<1);
 if(draw>=curiosity)return null;
 const candidates=activityHypotheses(history,tick,{limit});
 return candidates.find(x=>x.origin==='novel-composition')??candidates[0]??null;
}

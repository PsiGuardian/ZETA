// CONSENSUS A: local expression of goals, voluntary compatible interval proposals.
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('CONSENSUS boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
const copy=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),order=(a,b)=>a<b?-1:a>b?1:0;
const signal=(name,unit,value)=>({name,unit,value,sigma:0});
const label=(name,value)=>signal(name+':'+value,'label',1);
const sameMetric=(a,b)=>a.subject===b.subject&&a.metric===b.metric&&a.unit===b.unit;
const intersection=(a,b)=>sameMetric(a,b)&&Math.max(a.min,b.min)<=Math.min(a.max,b.max)?{...a,min:Math.max(a.min,b.min),max:Math.min(a.max,b.max)}:null;
const contains=(a,b)=>sameMetric(a,b)&&a.min<=b.min&&a.max>=b.max;
function goal(g){check(token(g?.subject)&&token(g.metric)&&token(g.unit)&&Number.isFinite(g.min)&&Number.isFinite(g.max)&&g.min<=g.max);return {subject:g.subject,metric:g.metric,unit:g.unit,min:g.min,max:g.max};}
function actorNumber(a){const m=identity(a);check(m&&Number.isSafeInteger(Number(m[2])));return Number(m[2]);}
const sameWorld=(a,b)=>identity(a)&&identity(b)&&identity(a)[1]===identity(b)[1];
const goalSignals=g=>[label('subject',g.subject),label('metric',g.metric),label('unit',g.unit),signal('min',g.unit,g.min),signal('max',g.unit,g.max)];
function readGoal(signals){
 const lab=k=>{const a=signals.filter(s=>s.name.startsWith(k+':')&&s.unit==='label'&&s.value===1&&s.sigma===0);check(a.length===1);return a[0].name.slice(k.length+1);};
 const unit=lab('unit'),value=k=>signals.find(s=>s.name===k&&s.unit===unit&&s.sigma===0)?.value;
 return goal({subject:lab('subject'),metric:lab('metric'),unit,min:value('min'),max:value('max')});
}
export function objectiveExpressionEvent(observer,actor,tick,raw){
 check(sameWorld(observer,actor)&&nat(tick));const g=goal(raw);
 const id='goal:'+tick+':'+actorNumber(actor)+':'+JSON.stringify([g.subject,g.metric,g.unit]);check(id.length<=256);
 return {id,observer,subject:g.subject,kind:'consensus-goal',tick,signals:[signal('performer-id','native-id',actorNumber(actor)),...goalSignals(g)]};
}
function local(history,tick){
 check(identity(history?.observer)&&nat(tick)&&Array.isArray(history.rows)&&history.rows.length<=4096);
 const rows=history.rows.filter(r=>r.observer===history.observer&&r.tick===tick);
 const peers=new Set([history.observer]),world=identity(history.observer)[1];
 for(const r of rows.filter(r=>r.kind==='social-presence')){
  const n=r.signals.find(s=>s.name==='performer-id'&&s.unit==='native-id'&&s.sigma===0)?.value;
  if(Number.isSafeInteger(n)&&n>0&&r.subject===world+':human:'+n)peers.add(r.subject);
 }
 const goals=[],seen=new Set();
 for(const r of rows.filter(r=>r.kind==='consensus-goal')){
  const n=r.signals.find(s=>s.name==='performer-id'&&s.unit==='native-id'&&s.sigma===0)?.value;
  check(Number.isSafeInteger(n)&&n>0);const a=world+':human:'+n,g=readGoal(r.signals);
  check(eq(r,objectiveExpressionEvent(history.observer,a,tick,g))&&!seen.has(r.id));seen.add(r.id);
  if(peers.has(a))goals.push({actor:a,goal:g});
 }
 return {rows,peers,goals:goals.sort((a,b)=>order(a.actor,b.actor)||order(JSON.stringify(a.goal),JSON.stringify(b.goal)))};
}
function availability(p,{busy=false,controlled=false}={}){
 check(typeof busy==='boolean'&&typeof controlled==='boolean');
 if(controlled)return 'controlled';if(busy)return 'busy';
 if(!Number.isFinite(p?.energy))return 'unavailable';
 return nativeExperimentalGoal({energy:p.energy,vita:p}).deficit>65?'vital':'available';
}
function normalize(p){
 check(identity(p?.proposer)&&nat(p.tick)&&Array.isArray(p.participants)&&p.participants.length>=2&&p.participants.length<=5&&p.participants.includes(p.proposer)&&new Set(p.participants).size===p.participants.length&&p.participants.every(x=>sameWorld(x,p.proposer))&&p.id==='consensus:'+p.tick+':'+actorNumber(p.proposer));
 return {version:1,id:p.id,proposer:p.proposer,tick:p.tick,participants:[...p.participants].sort(order),goal:goal(p.goal)};
}
export function proposeConsensus(history,tick,physiology,policy={}){
 const state=availability(physiology,policy);if(state!=='available')return {status:state,proposal:null};
 const l=local(history,tick),observer=history.observer;
 for(const own of l.goals.filter(x=>x.actor===observer)){
  let g=own.goal;const participants=[observer];
  for(const x of l.goals){if(participants.includes(x.actor)||participants.length>=5)continue;const match=intersection(g,x.goal);if(match){g=match;participants.push(x.actor);}}
  if(participants.length>=2)return {status:'proposed',proposal:normalize({id:'consensus:'+tick+':'+actorNumber(observer),proposer:observer,tick,participants,goal:g})};
 }
 return {status:'no-compatible-local-goal',proposal:null};
}
// These helpers encode communication for a trusted host; they do not deliver it.
export function consensusOfferEvent(raw,observer,tick){
 const p=normalize(raw);check(p.participants.includes(observer)&&observer!==p.proposer&&tick===p.tick+1);
 return {id:p.id+':offer',observer,subject:p.id,kind:'consensus-offer',tick,signals:[signal('performer-id','native-id',actorNumber(p.proposer)),...p.participants.map(a=>signal('participant:'+actorNumber(a),'label',1)),...goalSignals(p.goal)]};
}
function decodeOffer(r,observer,tick){
 const world=identity(observer)[1],n=r.signals.find(s=>s.name==='performer-id'&&s.unit==='native-id'&&s.sigma===0)?.value;
 const participants=r.signals.filter(s=>s.name.startsWith('participant:')&&s.unit==='label'&&s.value===1&&s.sigma===0).map(s=>world+':human:'+s.name.slice(12));
 const p=normalize({id:r.subject,proposer:world+':human:'+n,tick:tick-1,participants,goal:readGoal(r.signals)});
 check(eq(r,consensusOfferEvent(p,observer,tick)));return p;
}
export function respondConsensus(history,tick,physiology,policy={}){
 const l=local(history,tick),state=availability(physiology,policy);let accepted=false;
 return l.rows.filter(r=>r.kind==='consensus-offer').sort((a,b)=>order(a.id,b.id)).map(r=>{
  const p=decodeOffer(r,history.observer,tick);
  const reason=state!=='available'?state:!l.peers.has(p.proposer)?'proposer-not-observed':!l.goals.some(x=>x.actor===history.observer&&contains(x.goal,p.goal))?'incompatible-local-goal':accepted?'other-proposal':null;
  if(reason===null)accepted=true;
  return {proposal:p,observer:history.observer,tick,status:reason===null?'accepted':'declined',reason};
 });
}
// Reconsideration never implies group-wide dissolution, and never authorizes action.
export function reviewConsensus(history,raw,tick,physiology,policy={}){
 const p=normalize(raw);check(p.participants.includes(history.observer)&&tick>=p.tick+1);
 const l=local(history,tick),state=availability(physiology,policy);
 if(state!=='available')return {status:'suspend',reason:state};
 const own=l.goals.filter(x=>x.actor===history.observer&&sameMetric(x.goal,p.goal));
 if(!own.length)return {status:'suspend',reason:'local-goal-not-observed'};
 if(!own.some(x=>contains(x.goal,p.goal)))return {status:'withdraw',reason:'local-goal-no-longer-compatible'};
 return {status:'compatible',reason:null};
}

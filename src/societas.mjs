// SOCIETAS candidate: observer-local requests and independent responses, no executor.
import {nexusRelations,nexusPriority} from './nexus.mjs';
import {cooperationReport,cooperationPreference} from './cooperatio.mjs';
import {agendaCandidates} from './sapientia.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('SOCIETAS invalid observation');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
const peer=(observer,n)=>{const a=identity(observer);return a&&Number.isSafeInteger(n)&&n>0?a[1]+':human:'+n:null;};
const measuredId=r=>r.signals.find(s=>s.name==='performer-id'&&s.unit==='native-id'&&s.sigma===0)?.value;
const requestId=(a,b,op,tick)=>'societas:'+tick+':'+identity(a)[2]+':'+identity(b)[2]+':'+op;
function localRows(history,tick){
 check(identity(history?.observer)&&nat(tick)&&Array.isArray(history.rows)&&history.rows.length<=4096);
 return history.rows.filter(r=>r.observer===history.observer&&r.tick===tick);
}
// A repeated outcome in several objective books is one episode, not several successes.
// Contradictory assessments of the same outcome do not count as positive practice.
function uniqueEpisodes(rows,tick){
 check(Array.isArray(rows)&&rows.length<=2048&&nat(tick));const seen=new Map();
 for(const r of rows){
  check(id(r.action?.operation)&&id(r.outcomeId)&&nat(r.tick)&&r.tick<=tick&&['self','witness'].includes(r.mode)&&['positive','negative','ambiguous'].includes(r.result));
  const k=JSON.stringify([r.mode,r.outcomeId,r.action.operation,r.teacher??null]),old=seen.get(k);
  if(!old)seen.set(k,{...r});
  else if(old.result!==r.result)seen.set(k,{...old,result:'ambiguous'});
 }
 return [...seen.values()];
}
export function localSkills(observer,rows,tick){
 check(identity(observer));const groups=new Map();
 for(const r of uniqueEpisodes(rows,tick)){
  const actor=r.mode==='self'?observer:r.teacher;
  if(!identity(actor)||identity(actor)[1]!==identity(observer)[1]||r.mode==='witness'&&actor===observer)continue;
  const key=JSON.stringify([actor,r.action.operation]),g=groups.get(key)??{actor,operation:r.action.operation,successes:0,failures:0,evidence:[]};
  if(r.result==='positive'){g.successes++;g.evidence.push(r.outcomeId);}
  if(r.result==='negative')g.failures++;
  groups.set(key,g);
 }
 return [...groups.values()].map(g=>({...g,evidence:g.evidence.sort(cmp),status:g.successes>=2&&g.successes>g.failures?'practiced':'tentative'})).sort((a,b)=>cmp(a.actor,b.actor)||cmp(a.operation,b.operation));
}
function available(physiology,{busy=false,controlled=false}={}){
 check(typeof busy==='boolean'&&typeof controlled==='boolean');
 if(controlled)return 'controlled';if(busy)return 'busy';
 if(!Number.isFinite(physiology?.energy))return 'unavailable';
 if(nativeExperimentalGoal({energy:physiology.energy,vita:physiology}).deficit>65)return 'vital';
 return 'available';
}
function presence(history,tick){
 const observer=history.observer,peers=new Set();
 for(const r of localRows(history,tick))if(r.kind==='social-presence'){
  const p=peer(observer,measuredId(r));if(p&&p!==observer&&r.subject===p)peers.add(p);
 }
 return peers;
}
// An operation is only a possible contribution, not an assigned task or proven causal prerequisite.
export function proposeCooperation(history,rows,frames,tick,physiology,policy={}){
 const observer=history.observer,availability=available(physiology,policy);
 if(availability!=='available')return {status:availability,request:null};
 const present=presence(history,tick),skills=localSkills(observer,rows,tick),own=new Set(skills.filter(s=>s.actor===observer&&s.status==='practiced').map(s=>s.operation));
 const preferences=policy.cooperativeLearning===true?cooperationReport(history,tick):[];
 const preference=s=>cooperationPreference(preferences,'requester',s.actor,s.operation);
 const candidates=agendaCandidates(observer,frames).filter(x=>x.urgency>0);
 const observed=localRows(history,tick);
 const relations=policy.relationalLearning===true?nexusRelations(policy.fidesArchive??null,observer,tick):[];
 for(const c of candidates){
  const sites=new Set(c.frame.context.sites.map(s=>s.id));
  const localSites=s=>observed.filter(r=>r.kind==='affordance:'+s.operation&&sites.has(r.subject)&&r.signals.some(v=>v.name==='available-amount'&&v.unit===c.frame.objective.unit&&v.value>v.sigma)).map(r=>r.subject);
  const priority=s=>nexusPriority(relations,s.actor,s.operation,localSites(s));
  const possible=skills.filter(s=>s.actor!==observer&&present.has(s.actor)&&preference(s)!=='avoid'&&s.status==='practiced'&&!own.has(s.operation)&&c.frame.context.operations.includes(s.operation)&&observed.some(r=>r.kind==='affordance:'+s.operation&&sites.has(r.subject)&&r.signals.some(v=>v.name==='available-amount'&&v.unit===c.frame.objective.unit&&v.value>v.sigma))).sort((a,b)=>Number(preference(b)==='prefer')-Number(preference(a)==='prefer')||priority(b)-priority(a)||b.successes-a.successes||a.failures-b.failures||cmp(a.actor,b.actor)||cmp(a.operation,b.operation));
  if(possible.length){const s=possible[0];return {status:'proposed',request:{id:requestId(observer,s.actor,s.operation,tick),requester:observer,recipient:s.actor,operation:s.operation,tick}};}
 }
 return {status:'no-local-complement',request:null};
}
// Incoming requests must be locally perceived. No reading the requester's goals or skill book.
// One response can be affirmative per observer and tick; acceptance is not execution or a reservation.
export function respondCooperation(history,rows,tick,physiology,policy={}){
 const observer=history.observer,present=presence(history,tick),skills=localSkills(observer,rows,tick),own=new Set(skills.filter(s=>s.actor===observer&&s.status==='practiced').map(s=>s.operation));
 const availability=available(physiology,policy),requests=new Map();
 const preferences=policy.cooperativeLearning===true?cooperationReport(history,tick):[];
 for(const r of localRows(history,tick)){
  if(!r.kind.startsWith('cooperation-request:'))continue;
  const operation=r.kind.slice('cooperation-request:'.length),requester=peer(observer,measuredId(r));
  // Capture is atomic and occurs once per tick: a newly proposed message can only
  // be observed on the following tick. Late, premature and replayed requests expire.
  if(tick===0||!id(operation)||!requester||!present.has(requester)||r.subject!==requestId(requester,observer,operation,tick-1))continue;
  requests.set(r.subject,{id:r.subject,requester,recipient:observer,operation,tick:tick-1});
 }
 let accepted=false;
 return [...requests.values()].sort((a,b)=>cmp(a.id,b.id)).map(request=>{
  const reason=availability!=='available'?availability:!own.has(request.operation)?'unpracticed':cooperationPreference(preferences,'recipient',request.requester,request.operation)==='avoid'?'adverse-experience':accepted?'other-request':null;
  if(reason===null)accepted=true;
  return {request,status:reason===null?'accepted':'declined',reason};
 });
}

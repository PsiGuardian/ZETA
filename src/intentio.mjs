// INTENTIO candidate: compositional hypotheses from local experience; no physical executor.
import {agendaCandidates,objectiveKey} from './sapientia.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
import {structuralOffer,structuralSite,observedStructuralLoss} from './structura-intent.mjs';
const check=b=>{if(!b)throw RangeError('INTENTIO invalid local proposal');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const identity=x=>typeof x==='string'?x.match(/^([A-Za-z0-9][A-Za-z0-9_.:-]{0,95}):human:([1-9][0-9]*)$/):null;
const num=x=>Number(identity(x)?.[2]);
const copy=x=>structuredClone(x);
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const signal=(r,name,unit)=>r?.signals?.find(s=>s.name===name&&s.unit===unit&&s.sigma===0)?.value;
const rows=(h,t)=>{check(identity(h?.observer)&&nat(t)&&Array.isArray(h.rows)&&h.rows.length<=4096);return h.rows.filter(r=>r.observer===h.observer&&r.tick===t);};
const peer=(a,b)=>identity(a)&&identity(b)&&identity(a)[1]===identity(b)[1]&&a!==b&&Number.isSafeInteger(num(a))&&Number.isSafeInteger(num(b));
const present=(rs,a)=>rs.some(r=>r.kind==='social-presence'&&r.subject===a&&signal(r,'performer-id','native-id')===num(a));
function location(rs,site){
 const positions=rs.filter(r=>r.subject===site&&r.kind==='site-position:natura-world').map(r=>({x:signal(r,'x','m'),z:signal(r,'z','m')}));
 const p=positions[0];return p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&positions.every(q=>q.x===p.x&&q.z===p.z)?p:null;
}
function action(a){check(id(a?.operation)&&id(a.from)&&id(a.to)&&a.from!==a.to&&id(a.unit)&&nat(a.amount)&&a.amount>0);return {operation:a.operation,from:a.from,to:a.to,amount:a.amount,unit:a.unit};}
const key=a=>JSON.stringify(action(a));
function available(p,{busy=false,controlled=false}={}){
 check(typeof busy==='boolean'&&typeof controlled==='boolean');
 if(controlled)return 'controlled';if(busy)return 'busy';if(!Number.isFinite(p?.energy))return 'unavailable';
 return nativeExperimentalGoal({energy:p.energy,vita:p}).deficit>65?'vital':'available';
}
// Exact repeated practices only. Evidence stays private; no knowledge carried by a message.
function practices(episodes,observer,tick){
 check(Array.isArray(episodes)&&episodes.length<=2048);const seen=new Map();
 for(const r of episodes){
  check(id(r.outcomeId)&&nat(r.tick)&&r.tick<=tick&&['self','witness'].includes(r.mode)&&['positive','negative','ambiguous'].includes(r.result));
  const a=action(r.action),actor=r.mode==='self'?observer:r.teacher;
  if(actor!==observer&&!peer(observer,actor)||r.mode==='witness'&&actor===observer)continue;
  const k=JSON.stringify([actor,key(a),r.outcomeId]),old=seen.get(k);
  seen.set(k,{actor,action:a,result:old&&old.result!==r.result?'ambiguous':r.result});
 }
 const groups=new Map();
 for(const r of seen.values()){
  const k=JSON.stringify([r.actor,key(r.action)]),g=groups.get(k)??{actor:r.actor,action:r.action,positive:0,negative:0};
  if(r.result==='positive')g.positive++;if(r.result==='negative')g.negative++;groups.set(k,g);
 }
 return [...groups.values()].filter(g=>g.positive>=2&&g.positive>g.negative).sort((a,b)=>cmp(JSON.stringify(a),JSON.stringify(b)));
}
const offerId=(a,b,t)=>'intentio:'+t+':'+num(a)+':'+num(b);
export function normalizeIntentio(raw){
 check(raw&&peer(raw.requester,raw.recipient)&&nat(raw.tick)&&raw.tick<=Number.MAX_SAFE_INTEGER-10&&raw.id===offerId(raw.requester,raw.recipient,raw.tick));
 const first=action(raw.first),second=action(raw.second),g=JSON.parse(objectiveKey(raw.requester,raw.objective));
 check(first.to===second.from&&first.from!==second.to&&first.unit===second.unit&&first.amount>=second.amount&&id(raw.target)&&raw.target===second.to&&raw.meeting?.site===first.to&&Number.isFinite(raw.meeting.x)&&Number.isFinite(raw.meeting.z));
 return {id:raw.id,requester:raw.requester,recipient:raw.recipient,tick:raw.tick,objective:g,target:raw.target,meeting:{site:first.to,x:raw.meeting.x,z:raw.meeting.z},first,second};
}
function contextFor(observer,frames,offer){
 return agendaCandidates(observer,frames).find(c=>c.key===objectiveKey(observer,offer.objective)&&c.frame.context.sites.some(s=>s.id===offer.target&&s.destination));
}
function observedContext(rs,frame,offer,{requireSource=false}={}){
 const c=frame.context,sites=new Set(c.sites.map(s=>s.id)),p=location(rs,offer.meeting.site);
 if(![offer.first.from,offer.first.to,offer.second.to].every(s=>sites.has(s)&&location(rs,s))||!p||p.x!==offer.meeting.x||p.z!==offer.meeting.z)return false;
 if(![offer.first.operation,offer.second.operation].every(op=>c.operations.includes(op)))return false;
 if(requireSource&&!rs.some(r=>r.subject===offer.first.from&&r.kind==='affordance:'+offer.first.operation&&r.signals.some(s=>s.name==='available-amount'&&s.unit===offer.first.unit&&s.value-s.sigma>=offer.first.amount)))return false;
 return true;
}
// readEpisodes is the native individual's own objective-specific book (not a peer's).
export function proposeIntentio(history,readEpisodes,frames,tick,physiology,policy={}){
 const observer=history.observer,rs=rows(history,tick),state=available(physiology,policy);
 if(state!=='available')return {status:state,offer:null};
 check(typeof readEpisodes==='function');
 for(const c of agendaCandidates(observer,frames)){
  if(c.urgency<=0)continue;
  const known=practices(readEpisodes(c.frame.objective),observer,tick),mine=known.filter(x=>x.actor===observer),other=known.filter(x=>x.actor!==observer&&present(rs,x.actor));
  for(const a of mine)for(const b of other){
   const f=a.action,s=b.action,p=location(rs,f.to);
   if(!p||f.to!==s.from||f.from===s.to||f.unit!==s.unit||f.amount<s.amount||mine.some(x=>key(x.action)===key(s))||!c.frame.context.sites.some(x=>x.id===s.to&&x.destination))continue;
   const target=c.frame.context.sites.find(x=>x.id===s.to);
   // Select the actual unmet destination, not any other high-urgency site.
   if(!agendaCandidates(observer,[{...c.frame,context:{...c.frame.context,sites:[target]}}])[0].urgency)continue;
   const offer=normalizeIntentio({id:offerId(observer,b.actor,tick),requester:observer,recipient:b.actor,tick,objective:c.frame.objective,target:s.to,meeting:{site:f.to,...p},first:f,second:s});
   if(observedContext(rs,c.frame,offer,{requireSource:true})&&(offer.first.unit!=='link'||structuralOffer(offer)&&structuralSite(rs,offer.first)&&structuralSite(rs,offer.second)))return {status:'proposed',offer};
  }
 }
 return {status:'no-local-composition',offer:null};
}
// Numeric PERCEPTIO signals carry exact protocol labels. This is a structured
// experimental channel, not an assertion of learned language or physical state.
export function intentioEvent(raw,tick){
 const o=normalizeIntentio(raw);check(tick===o.tick+1);
 const label=(k,v)=>({name:k+':'+v,unit:'label',value:1,sigma:0}),s=(name,unit,value)=>({name,unit,value,sigma:0});
 return {id:o.id+':offer',observer:o.recipient,subject:o.id,kind:'intentio-offer',tick,signals:[s('performer-id','native-id',num(o.requester)),label('metric',o.objective.metric),label('metric-unit',o.objective.unit),s('direction','scalar',o.objective.direction),s('minimum','scalar',o.objective.minimum),label('first-op',o.first.operation),label('second-op',o.second.operation),label('from',o.first.from),label('meeting',o.meeting.site),label('to',o.target),label('action-unit',o.first.unit),s('first-amount',o.first.unit,o.first.amount),s('second-amount',o.second.unit,o.second.amount),s('meeting-x','m',o.meeting.x),s('meeting-z','m',o.meeting.z)]};
}
function decode(r,observer,tick){
 try{
  const actor=identity(observer)[1]+':human:'+signal(r,'performer-id','native-id'),l=k=>{const a=r.signals.filter(s=>s.name.startsWith(k+':')&&s.unit==='label'&&s.value===1&&s.sigma===0);check(a.length===1);return a[0].name.slice(k.length+1);};
  const site=l('meeting'),unit=l('action-unit'),target=l('to');
  const o=normalizeIntentio({id:r.subject,requester:actor,recipient:observer,tick:tick-1,objective:{metric:l('metric'),unit:l('metric-unit'),direction:signal(r,'direction','scalar'),minimum:signal(r,'minimum','scalar')},target,meeting:{site,x:signal(r,'meeting-x','m'),z:signal(r,'meeting-z','m')},first:{operation:l('first-op'),from:l('from'),to:site,unit,amount:signal(r,'first-amount',unit)},second:{operation:l('second-op'),from:site,to:target,unit,amount:signal(r,'second-amount',unit)}});
  const canonical=intentioEvent(o,tick);check(r.id===canonical.id&&JSON.stringify(r.signals)===JSON.stringify(canonical.signals));return o;
 }catch{return null;}
}
export function respondIntentio(history,readEpisodes,frames,tick,physiology,policy={}){
 const rs=rows(history,tick),observer=history.observer,state=available(physiology,policy),found=new Map();let accepted=false;
 for(const r of rs.filter(x=>x.kind==='intentio-offer').sort((a,b)=>cmp(a.id,b.id))){
  const o=decode(r,observer,tick);if(!o||!present(rs,o.requester)||found.has(o.id))continue;
  const c=contextFor(observer,frames,o),own=practices(readEpisodes(o.objective),observer,tick);
  const target=c?.frame.context.sites.find(x=>x.id===o.target);
  const unmet=target&&agendaCandidates(observer,[{...c.frame,context:{...c.frame.context,sites:[target]}}])[0].urgency>0;
  const reason=state!=='available'?state:!c||!observedContext(rs,c.frame,o)?'unobserved-context':!unmet?'no-local-deficit':o.first.unit==='link'&&(!structuralOffer(o)||!structuralSite(rs,o.first)||!structuralSite(rs,o.second))?'unobserved-structure':!own.some(x=>x.actor===observer&&key(x.action)===key(o.second))?'unpracticed-contribution':accepted?'other-request':null;
  if(reason===null)accepted=true;found.set(o.id,{offer:o,status:reason?'declined':'accepted',reason});
 }
 return [...found.values()];
}
// A previously observed agreement is re-evaluated, never treated as motor authority.
export function reviewIntentio(history,raw,frames,tick,physiology,policy={}){
 const o=normalizeIntentio(raw),observer=history.observer,rs=rows(history,tick);check([o.requester,o.recipient].includes(observer)&&tick>=o.tick+1);
 const result=(status,reason)=>({id:o.id,observer,tick,status,reason});
 if(tick>o.tick+9)return result('withdraw','expired');
 const state=available(physiology,policy);if(state==='vital')return result('withdraw','vital');if(state!=='available')return result('suspend',state);
 if(observedStructuralLoss(rs,o,tick))return result('withdraw','observed-structural-loss');
 if(rs.some(r=>r.kind==='site-unavailable'&&[o.first.from,o.first.to,o.target].includes(r.subject)&&signal(r,'unavailable','boolean')===1))return result('withdraw','observed-unavailable');
 const c=contextFor(observer,frames,o);if(!c||!observedContext(rs,c.frame,o))return result('suspend','unobserved-context');
 const target=c.frame.context.sites.find(x=>x.id===o.target);
 if(!agendaCandidates(observer,[{...c.frame,context:{...c.frame.context,sites:[target]}}])[0].urgency)return result('withdraw','deficit-no-longer-observed');
 return result('continue-hypothesis',null);
}

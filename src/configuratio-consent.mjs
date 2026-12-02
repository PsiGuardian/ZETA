// Optional geometric agreement protocol. No command authority or learning from a message.
import {discoverConfigurations} from './configuratio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const identity=x=>typeof x==='string'?x.match(/^([A-Za-z0-9][A-Za-z0-9_.:-]{0,95}):human:([1-9][0-9]*)$/):null;
const n=x=>Number(identity(x)?.[2]);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const check=b=>{if(!b)throw RangeError('CONFIGURATIO agreement');};
const sig=(r,k,u)=>r.signals?.find(s=>s.name===k&&s.unit===u&&s.sigma===0)?.value;
const label=(r,k)=>{const a=r.signals.filter(s=>s.name.startsWith(k+':')&&s.unit==='label'&&s.sigma===0&&s.value===1);return a.length===1&&token(a[0].name.slice(k.length+1))?a[0].name.slice(k.length+1):null;};
const peer=(a,b)=>identity(a)&&identity(b)&&identity(a)[1]===identity(b)[1]&&a!==b&&Number.isSafeInteger(n(a))&&Number.isSafeInteger(n(b));
const order=(a,b)=>a<b?-1:a>b?1:0;
const fields=['body','reference','movingFace','referenceFace','requesterHand','recipientHand'];
const id=(a,b,t)=>'configuratio:'+t+':'+n(a)+':'+n(b);
function local(h,t){check(identity(h?.observer)&&nat(t)&&Array.isArray(h.rows)&&h.rows.length<=4096);return h.rows.filter(r=>r.observer===h.observer&&r.tick===t);}
const present=(rows,who)=>rows.some(r=>r.kind==='social-presence'&&r.subject===who&&sig(r,'performer-id','native-id')===n(who));
function peerHand(rows,body,who,hand){
 const r=rows.filter(r=>r.kind==='configuratio-peer-contact'&&r.subject===body&&sig(r,'performer-id','native-id')===n(who));
 return r.length===1&&label(r[0],'manipulator')===hand;
}
const vital=(p,policy)=>policy.controlled?'controlled':policy.busy?'busy':!Number.isFinite(p?.energy)||nativeExperimentalGoal({energy:p.energy,vita:p}).deficit>65?'vital':null;
export function normalizeConfigurationOffer(o){
 check(peer(o?.requester,o?.recipient)&&nat(o.tick)&&o.tick<=Number.MAX_SAFE_INTEGER-10&&o.id===id(o.requester,o.recipient,o.tick)&&fields.every(k=>token(o[k]))&&new Set([o.body,o.reference,o.requesterHand,o.recipientHand]).size===4);
 return {id:o.id,requester:o.requester,recipient:o.recipient,tick:o.tick,...Object.fromEntries(fields.map(k=>[k,o[k]]))};
}
const matches=(h,o,hand)=>['body','reference','movingFace','referenceFace'].every(k=>h[k]===o[k])&&h.manipulator===hand;
export function proposeConfiguration(history,tick,physiology,policy={}){
 const rows=local(history,tick),reason=vital(physiology,policy);if(reason)return {status:reason,offer:null};
 const candidates=discoverConfigurations(history,tick,physiology,policy);
 for(const h of candidates){
  const witnesses=rows.filter(r=>r.kind==='configuratio-peer-contact'&&r.subject===h.body).sort((a,b)=>order(a.id,b.id));
  for(const w of witnesses){
   const k=sig(w,'performer-id','native-id'),who=identity(history.observer)[1]+':human:'+k,hand=label(w,'manipulator');
   if(!peer(history.observer,who)||!hand||[h.body,h.reference,h.manipulator].includes(hand)||!present(rows,who)||!peerHand(rows,h.body,who,hand))continue;
   return {status:'proposed',offer:normalizeConfigurationOffer({id:id(history.observer,who,tick),requester:history.observer,recipient:who,tick,body:h.body,reference:h.reference,movingFace:h.movingFace,referenceFace:h.referenceFace,requesterHand:h.manipulator,recipientHand:hand})};
  }
 }
 return {status:'no-local-partner',offer:null};
}
export function configurationOfferEvent(raw,tick){
 const o=normalizeConfigurationOffer(raw);check(tick===o.tick+1);
 return {id:o.id+':offer',observer:o.recipient,subject:o.id,kind:'configuratio-offer',tick,signals:[{name:'performer-id',unit:'native-id',value:n(o.requester),sigma:0},...fields.map(k=>({name:k+':'+o[k],unit:'label',value:1,sigma:0}))]};
}
function decode(r,observer,tick){
 try{
  const actor=identity(observer)[1]+':human:'+sig(r,'performer-id','native-id');
  const o=normalizeConfigurationOffer({id:r.subject,requester:actor,recipient:observer,tick:tick-1,...Object.fromEntries(fields.map(k=>[k,label(r,k)]))});
  return JSON.stringify(configurationOfferEvent(o,tick))===JSON.stringify(r)?o:null;
 }catch{return null;}
}
export function respondConfiguration(history,tick,physiology,policy={}){
 const rows=local(history,tick),reason=vital(physiology,policy),candidates=discoverConfigurations(history,tick,physiology,policy),answers=[];let accepted=false;
 for(const r of rows.filter(r=>r.kind==='configuratio-offer').sort((a,b)=>order(a.id,b.id))){
  const o=decode(r,history.observer,tick);
  if(!o||!present(rows,o.requester)||answers.some(x=>x.offer.id===o.id))continue;
  const why=reason??(!peerHand(rows,o.body,o.requester,o.requesterHand)?'unobserved-peer-contact':!candidates.some(h=>matches(h,o,o.recipientHand))?'no-local-configuration':accepted?'other-request':null);
  if(!why)accepted=true;answers.push({offer:o,status:why?'declined':'accepted',reason:why});
 }
 return answers;
}
// Re-evaluation from the participant's own current measurements; no global or
// historic consent can stand in for local readiness. The trusted transport
// must establish the active agreement before exposing this decision.
export function reviewConfiguration(history,raw,tick,physiology,policy={}){
 const o=normalizeConfigurationOffer(raw),rows=local(history,tick),observer=history.observer;check([o.requester,o.recipient].includes(observer)&&tick>=o.tick+2);
 const a=observer===o.requester,other=a?o.recipient:o.requester,hand=a?o.requesterHand:o.recipientHand,otherHand=a?o.recipientHand:o.requesterHand;
 const result=(status,reason,hypothesis=null)=>({id:o.id,observer,tick,status,reason,hypothesis});
 if(tick>o.tick+9)return result('withdraw','expired');
 const reason=vital(physiology,policy);if(reason)return result(reason==='vital'?'withdraw':'suspend',reason);
 if(!present(rows,other)||!peerHand(rows,o.body,other,otherHand))return result('suspend','unobserved-peer-contact');
 const candidate=discoverConfigurations(history,tick,physiology,policy).find(h=>matches(h,o,hand));
 return candidate?result('continue-hypothesis',null,candidate):result('suspend','no-local-configuration');
}

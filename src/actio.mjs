// ACTIO: observer-local readiness, precise contribution, never a physical executor.
import {normalizeIntentio,intentioEvent,reviewIntentio} from './intentio.mjs';
import {agendaCandidates,objectiveKey,routeEvidence} from './sapientia.mjs';
import {structuralOffer,structuralSite} from './structura-intent.mjs';
const check=b=>{if(!b)throw RangeError('ACTIO invalid contribution');};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sameAction=(a,b)=>!!a&&!!b&&['operation','from','to','amount','unit'].every(k=>a[k]===b[k]);
const witnessSubject=o=>'actio:'+o.id.slice('intentio:'.length)+':first';
const copy=x=>structuredClone(x);
const nativeId=x=>Number(x.split(':').at(-1));
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const sig=(r,n,u)=>r?.signals?.find(s=>s.name===n&&s.unit===u);
const exact=(r,n,u,v)=>{const s=sig(r,n,u);return s?.sigma===0&&s.value===v;};
// An actual before/after measurement of the intermediate stock, admitted by the
// trusted sensor. This is not a receipt, a message from the first actor, or a stock mutation.
export function firstWitnessEvent(raw,phase,tick,measurement){
 const o=normalizeIntentio(raw);
 check(['before','after'].includes(phase)&&nat(tick)&&tick>=o.tick+2&&tick<=o.tick+9&&o.objective.direction===1&&o.objective.unit===o.first.unit);
 check(Number.isFinite(measurement?.value)&&measurement.value>=0&&Number.isFinite(measurement.sigma)&&measurement.sigma>=0);
 const s=(name,unit,value,sigma=0)=>({name,unit,value,sigma});
 return {id:witnessSubject(o)+':'+phase,observer:o.recipient,subject:witnessSubject(o),kind:'actio-first-'+phase,tick,signals:[s('performer-id','native-id',nativeId(o.requester)),s('operation:'+o.first.operation,'label',1),s('from:'+o.first.from,'label',1),s('to:'+o.first.to,'label',1),s('amount',o.first.unit,o.first.amount),s('intermediate-stock',o.first.unit,measurement.value,measurement.sigma)]};
}
function firstEvidence(h,o,tick){
 const p=h.rows.filter(r=>r.observer===h.observer&&r.subject===witnessSubject(o)&&r.tick<=tick);
 const a=p.filter(r=>r.kind==='actio-first-before'),b=p.filter(r=>r.kind==='actio-first-after');
 if(a.length!==1||b.length!==1||a[0].tick>=b[0].tick)return null;
 try{
  for(const [r,phase] of [[a[0],'before'],[b[0],'after']])if(!same(r,firstWitnessEvent(o,phase,r.tick,sig(r,'intermediate-stock',o.first.unit))))return null;
  const x=sig(a[0],'intermediate-stock',o.first.unit),y=sig(b[0],'intermediate-stock',o.first.unit);
  const gain=y.value-y.sigma-x.value-x.sigma;
  return gain>=o.second.amount&&gain>o.objective.minimum?{before:a[0].id,after:b[0].id,conservativeGain:gain}:null;
 }catch{return null;}
}
function practiced(episodes,a){
 const seen=new Map();
 for(const r of episodes)if(r.mode==='self'&&sameAction(r.action,a)){const old=seen.get(r.outcomeId);seen.set(r.outcomeId,old&&old!==r.result?'ambiguous':r.result);}
 const values=[...seen.values()];return values.filter(x=>x==='positive').length>=2&&!values.includes('negative');
}
// Host selects an active, previously transported offer; the actor independently
// evaluates its exact contribution. Never read the peer's knowledge or receipt.
export function actioIntent(history,episodes,raw,frames,tick,physiology,policy={}){
 const o=normalizeIntentio(raw),observer=history.observer,first=observer===o.requester;
 check((first||observer===o.recipient)&&nat(tick)&&tick>=o.tick+2&&Array.isArray(episodes)&&Array.isArray(history.rows));
 const stop=reason=>({status:'blocked',reason,action:null});
 if(o.objective.direction!==1||o.objective.unit!==o.first.unit||o.first.unit==='link'&&!structuralOffer(o))return stop('unsupported-metric');
 const seen=first?history.rows.some(r=>r.observer===observer&&r.id===o.id+':reply'&&r.subject===o.id&&r.kind==='intentio-reply:accepted'&&r.tick===o.tick+2&&exact(r,'performer-id','native-id',nativeId(o.recipient))):history.rows.some(r=>same(r,intentioEvent(o,o.tick+1)));
 if(!seen)return stop('agreement-not-perceived');
 const review=reviewIntentio(history,o,frames,tick,physiology,policy);
 if(review.status!=='continue-hypothesis')return {status:review.status,reason:review.reason,action:null};
 const a=first?o.first:o.second;
 if(!practiced(episodes,a))return stop('unpracticed-contribution');
 const evidence=first?null:firstEvidence(history,o,tick);
 if(!first&&!evidence)return {status:'await-first-observation',reason:null,action:null};
 const frame=agendaCandidates(observer,frames).find(c=>c.key===objectiveKey(observer,o.objective)).frame;
 const sites=[a.from,a.to].map(id=>frame.context.sites.find(s=>s.id===id));if(sites.some(s=>!s))return stop('unobserved-sites');
 // Require current local stock, independently of any old positive witness.
 const available=history.rows.some(r=>r.observer===observer&&r.tick===tick&&r.subject===a.from&&r.kind==='affordance:'+a.operation&&r.signals.some(s=>s.name==='available-amount'&&s.unit===a.unit&&Number.isFinite(s.value)&&Number.isFinite(s.sigma)&&s.sigma>=0&&s.value-s.sigma>=a.amount));
 if(!available)return stop('insufficient-local-stock');
 const structural=o.first.unit==='link'?structuralSite(history.rows.filter(r=>r.observer===observer&&r.tick===tick),a):null;
 if(o.first.unit==='link'&&!structural)return stop('unobserved-structure');
 const target=sites.find(s=>!s.reachable);
 if(target){
  const r=history.rows.findLast(r=>r.observer===observer&&r.tick===tick&&r.subject===target.id&&r.kind==='site-position:natura-world'),route=r&&{observer,subject:o.id,target:target.id,eventId:r.id};
  return route&&routeEvidence(history,route,tick)?{status:'navigation-needed',reason:null,action:null,route}:stop('unobserved-route');
 }
 return {status:'ready',reason:null,action:copy(a),evidence,...(structural?{structural}:{}),context:{operations:[a.operation],sites:sites.map(s=>({...s,destination:s.id===a.to}))}};
}

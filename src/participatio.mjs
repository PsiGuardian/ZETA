// PARTICIPATIO A: local expression and independent consent, host-only agreement ledger.
// No physical execution, scheduling, collective control or access to peer memory.
import {parameterEvidence} from './exploratio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('PARTICIPATIO boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
const number=a=>{const m=identity(a);check(m&&Number.isSafeInteger(Number(m[2])));return Number(m[2]);};
const sameWorld=(a,b)=>identity(a)&&identity(b)&&identity(a)[1]===identity(b)[1];
const copy=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),order=(a,b)=>a<b?-1:a>b?1:0;
const sig=(name,unit,value)=>({name,unit,value,sigma:0});
const lab=(name,value)=>sig(name+':'+value,'label',1);
const expressionId=(actor,tick)=>'participation:expression:'+number(actor)+':'+tick;
const invitationId=(actor,tick)=>'participation:invitation:'+number(actor)+':'+tick;
export const MAX_PARTICIPANTS=5,MAX_START_HORIZON=64;
function expression(x){
 check(identity(x?.actor)&&nat(x.tick)&&token(x.subject)&&token(x.modality)&&token(x.operation)&&token(x.parameter)&&token(x.unit)&&Number.isFinite(x.value)&&nat(x.earliest)&&nat(x.latest)&&x.earliest>=x.tick+2&&x.latest>=x.earliest&&x.latest-x.tick<=MAX_START_HORIZON);
 return {actor:x.actor,tick:x.tick,subject:x.subject,modality:x.modality,operation:x.operation,parameter:x.parameter,unit:x.unit,value:x.value,earliest:x.earliest,latest:x.latest};
}
function compatible(x,y){return x.subject===y.subject&&x.operation!==y.operation;}
function rowsAt(history,tick){
 check(identity(history?.observer)&&nat(tick)&&Array.isArray(history.rows)&&history.rows.length<=4096);
 return history.rows.filter(r=>r.observer===history.observer&&r.tick===tick);
}
function peers(history,tick){
 const p=new Set([history.observer]),world=identity(history.observer)[1];
 for(const r of rowsAt(history,tick)){
  if(r.kind!=='social-presence')continue;
  const n=r.signals.find(s=>s.name==='performer-id'&&s.unit==='native-id'&&s.sigma===0)?.value;
  if(nat(n)&&n>0&&r.subject===world+':human:'+n)p.add(r.subject);
 }
 return p;
}
function available(history,tick,x){
 const matches=rowsAt(history,tick).filter(r=>r.subject===x.subject&&r.kind==='affordance:'+x.operation).map(parameterEvidence).filter(Boolean);
 return matches.length===1&&matches[0].parameter===x.parameter&&matches[0].unit===x.unit&&x.value>=matches[0].min&&x.value<=matches[0].max;
}
function ready(p,{busy=false,controlled=false}={}){
 check(typeof busy==='boolean'&&typeof controlled==='boolean');
 if(controlled)return 'controlled';if(busy)return 'busy';
 if(!Number.isFinite(p?.energy))return 'unavailable';
 return nativeExperimentalGoal({energy:p.energy,vita:p}).deficit>65?'vital':'available';
}
function voluntary({willingness,draw}){
 check(Number.isFinite(willingness)&&willingness>=0&&willingness<=1&&Number.isFinite(draw)&&draw>=0&&draw<1);
 return draw<willingness;
}
// Explicit publication of a single locally chosen contribution. Never publishes
// a full private creation, source evidence, another individual's plan or memory.
export function creationContribution(archive,history,tick,creationId,index,window,physiology,policy={}){
 check(archive?.observer===history?.observer&&Array.isArray(archive.rows)&&nat(index));
 if(ready(physiology,policy)!=='available'||!voluntary(policy))return null;
 const c=archive.rows.find(r=>r.id===creationId&&r.tick<tick),s=c?.proposal.steps[index];if(!s)return null;
 const x=expression({actor:history.observer,tick,subject:c.proposal.subject,modality:s.modality,operation:s.operation,parameter:s.parameter,unit:s.unit,value:s.value,earliest:window.earliest,latest:window.latest});
 return available(history,tick,x)?x:null;
}
// Trusted host transports a genuine local expression, not private knowledge.
export function contributionExpressionEvent(raw,observer){
 const x=expression(raw);check(sameWorld(observer,x.actor));
 return {id:expressionId(x.actor,x.tick),observer,subject:x.subject,kind:'participation-expression',tick:x.tick,signals:[sig('performer-id','native-id',number(x.actor)),lab('modality',x.modality),lab('operation',x.operation),lab('parameter',x.parameter),sig('value',x.unit,x.value),sig('earliest','tick',x.earliest),sig('latest','tick',x.latest)]};
}
function decodeExpression(r,observer){
 const get=(n,u)=>r.signals.find(s=>s.name===n&&s.unit===u&&s.sigma===0)?.value;
 const label=k=>{const a=r.signals.filter(s=>s.name.startsWith(k+':')&&s.unit==='label'&&s.value===1&&s.sigma===0);check(a.length===1);return a[0].name.slice(k.length+1);};
 const v=r.signals.find(s=>s.name==='value');check(v);
 const x=expression({actor:identity(observer)[1]+':human:'+get('performer-id','native-id'),tick:r.tick,subject:r.subject,modality:label('modality'),operation:label('operation'),parameter:label('parameter'),unit:v.unit,value:v.value,earliest:get('earliest','tick'),latest:get('latest','tick')});
 check(eq(r,contributionExpressionEvent(x,observer)));return x;
}
function localExpressions(history,tick){
 const seen=new Set(),out=[];
 for(const r of rowsAt(history,tick).filter(r=>r.kind==='participation-expression')){
  const x=decodeExpression(r,history.observer);check(!seen.has(x.actor));seen.add(x.actor);out.push(x);
 }
 return out.sort((a,b)=>order(a.actor,b.actor));
}
function normalize(p){
 check(identity(p?.proposer)&&nat(p.tick)&&p.id===invitationId(p.proposer,p.tick)&&Array.isArray(p.contributions)&&p.contributions.length>=2&&p.contributions.length<=MAX_PARTICIPANTS);
 const cs=p.contributions.map(expression).sort((a,b)=>order(a.actor,b.actor));
 check(cs.some(x=>x.actor===p.proposer)&&new Set(cs.map(x=>x.actor)).size===cs.length&&new Set(cs.map(x=>x.operation)).size===cs.length&&cs.every(x=>sameWorld(x.actor,p.proposer)&&x.tick===p.tick&&x.subject===cs[0].subject));
 const earliest=Math.max(...cs.map(x=>x.earliest)),latest=Math.min(...cs.map(x=>x.latest));check(earliest<=latest);
 return {version:1,id:p.id,proposer:p.proposer,tick:p.tick,subject:cs[0].subject,earliest,latest,contributions:cs,executionAuthorized:false};
}
export function proposeParticipation(history,tick,physiology,policy){
 if(ready(physiology,policy)!=='available'||!voluntary(policy))return null;
 const local=localExpressions(history,tick),present=peers(history,tick),own=local.find(x=>x.actor===history.observer);
 if(!own||!available(history,tick,own))return null;
 const cs=[own];let earliest=own.earliest,latest=own.latest;
 for(const x of local){
  if(x.actor===own.actor||!present.has(x.actor)||cs.length>=MAX_PARTICIPANTS||!cs.every(y=>compatible(x,y)))continue;
  const lo=Math.max(earliest,x.earliest),hi=Math.min(latest,x.latest);
  if(lo>hi)continue;cs.push(x);earliest=lo;latest=hi;
 }
 return cs.length>=2?normalize({id:invitationId(own.actor,tick),proposer:own.actor,tick,contributions:cs}):null;
}
// Recipient sees only its invitation and common window. Others' consent is never
// represented by delivery of an invitation. Proposer must also reaffirm.
export function participationInviteEvent(raw,observer,tick){
 const p=normalize(raw);check(p.contributions.some(x=>x.actor===observer)&&tick===p.tick+1);
 return {id:p.id+':offer',observer,subject:p.id,kind:'participation-invitation',tick,signals:[sig('proposer-id','native-id',number(p.proposer)),lab('expression',expressionId(observer,p.tick)),sig('earliest','tick',p.earliest),sig('latest','tick',p.latest)]};
}
function decodeInvite(r,observer,tick){
 const value=k=>r.signals.find(s=>s.name===k&&s.unit===(k==='proposer-id'?'native-id':'tick')&&s.sigma===0)?.value;
 const proposer=identity(observer)[1]+':human:'+value('proposer-id'),id=invitationId(proposer,tick-1),earliest=value('earliest'),latest=value('latest');
 check(nat(earliest)&&nat(latest)&&earliest>=tick+1&&latest>=earliest&&latest-(tick-1)<=MAX_START_HORIZON);
 check(eq(r,{id:id+':offer',observer,subject:id,kind:'participation-invitation',tick,signals:[sig('proposer-id','native-id',number(proposer)),lab('expression',expressionId(observer,tick-1)),sig('earliest','tick',earliest),sig('latest','tick',latest)]}));
 return {id,proposer,earliest,latest};
}
export function respondParticipation(history,tick,physiology,policy){
 const state=ready(physiology,policy),willing=voluntary(policy),present=peers(history,tick),previous=tick>0?localExpressions(history,tick-1).find(x=>x.actor===history.observer):null;
 let accepted=false;
 return rowsAt(history,tick).filter(r=>r.kind==='participation-invitation').sort((a,b)=>order(a.id,b.id)).map(r=>{
  const p=decodeInvite(r,history.observer,tick);
  const reason=state!=='available'?state:!willing?'not-willing':!present.has(p.proposer)?'proposer-not-observed':!previous||p.earliest<previous.earliest||p.latest>previous.latest?'expression-not-compatible':!available(history,tick,previous)?'affordance-unavailable':accepted?'other-invitation':null;
  if(reason===null)accepted=true;
  return {invitationId:p.id,observer:history.observer,tick,earliest:p.earliest,latest:p.latest,status:reason===null?'accepted':'declined',reason};
 });
}
// Host diagnostic only: consent is attested by caller, not authenticated here.
const reasons=['controlled','busy','unavailable','vital','not-willing','proposer-not-observed','expression-not-compatible','affordance-unavailable','other-invitation'];
export function participationAgreement(raw,responses){
 const p=normalize(raw);check(Array.isArray(responses)&&responses.length<=p.contributions.length);
 const seen=new Set(),rows=[];
 for(const x of responses){
  check(p.contributions.some(c=>c.actor===x?.observer)&&!seen.has(x.observer)&&x.invitationId===p.id&&x.tick===p.tick+1&&x.earliest===p.earliest&&x.latest===p.latest&&((x.status==='accepted'&&x.reason===null)||(x.status==='declined'&&reasons.includes(x.reason))));
  seen.add(x.observer);rows.push(copy(x));
 }
 rows.sort((a,b)=>order(a.observer,b.observer));
 return {version:1,proposal:p,responses:rows,reviews:[]};
}
export function reviewParticipation(history,raw,tick,physiology,{withdraw=false,...policy}={}){
 const p=normalize(raw),x=p.contributions.find(c=>c.actor===history.observer);check(x&&nat(tick)&&tick>p.tick+1&&typeof withdraw==='boolean');
 const state=ready(physiology,policy);
 const reason=withdraw?'voluntary':tick>p.latest?'window-expired':state!=='available'?state:!available(history,tick,x)?'affordance-unavailable':null;
 return {invitationId:p.id,observer:history.observer,tick,status:withdraw?'withdrawn':reason==='window-expired'?'expired':reason?'suspended':'compatible',reason};
}
export function participationState(record,tick){
 const p=normalize(record?.proposal);check(nat(tick)&&tick>=p.tick+1&&Array.isArray(record.reviews)&&record.version===1);
 const base=participationAgreement(p,record.responses);check(eq(base.responses,record.responses)&&eq(base.proposal,record.proposal));
 const accepted=new Set(base.responses.filter(r=>r.status==='accepted').map(r=>r.observer)),states=new Map([...accepted].map(a=>[a,'accepted']));
 let priorTick=p.tick+1,priorObserver='';
 for(const r of record.reviews){
  check(r.invitationId===p.id&&accepted.has(r.observer)&&nat(r.tick)&&r.tick<=tick&&r.tick>p.tick+1&&(r.tick>priorTick||r.tick===priorTick&&order(priorObserver,r.observer)<0)&&!['withdrawn','expired'].includes(states.get(r.observer)));
  check((r.status==='withdrawn'&&r.reason==='voluntary')||(r.status==='expired'&&r.reason==='window-expired'&&r.tick>p.latest)||(r.status==='suspended'&&r.tick<=p.latest&&['controlled','busy','unavailable','vital','affordance-unavailable'].includes(r.reason))||(r.status==='compatible'&&r.tick<=p.latest&&r.reason===null));
  states.set(r.observer,r.status);priorTick=r.tick;priorObserver=r.observer;
 }
 const current=p.contributions.map(x=>({actor:x.actor,operation:x.operation,modality:x.modality,status:states.has(x.actor)?tick>p.latest&&!['withdrawn','expired'].includes(states.get(x.actor))?'window-closed':states.get(x.actor):base.responses.some(r=>r.observer===x.actor)?'declined':'unanswered'}));
 const active=current.filter(x=>['accepted','compatible'].includes(x.status));
 return {invitationId:p.id,tick,earliest:p.earliest,latest:p.latest,contributions:current,status:tick>p.latest?'window-closed':active.length>=2?'compatible-intentions':'insufficient-consent',executionAuthorized:false};
}
export function reviseParticipation(record,reviews,tick){
 participationState(record,tick);check(Array.isArray(reviews)&&reviews.every(r=>r.tick===tick));
 const next={...copy(record),reviews:[...copy(record.reviews),...reviews.map(r=>copy(r)).sort((a,b)=>order(a.observer,b.observer))]};participationState(next,tick);return next;
}

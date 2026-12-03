// CONCORDIA: bounded voluntary offers and counteroffers; CONSTITUTIO remains sole ratification authority.
import {assertRule,ruleReception,ruleProposal,constitutionReport,compareRules} from './constitutio.mjs';
import {parameterEvidence} from './exploratio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('CONCORDIA boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0,finite=Number.isFinite;
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const key=x=>JSON.stringify(canonical(x)),eq=(a,b)=>key(a)===key(b),keys=(x,k)=>x&&Object.keys(x).sort().join(',')===k.slice().sort().join(',');
const ordered=e=>[...e].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
const members=q=>q.members.map(m=>({actor:m.actor,operation:m.operation}));
const descriptors=q=>q.members.map(({value,...m})=>m);
function ready(phys,{willingness,draw,busy=false,controlled=false}={}){
 check(finite(willingness)&&willingness>=0&&willingness<=1&&finite(draw)&&draw>=0&&draw<1&&typeof busy==='boolean'&&typeof controlled==='boolean');
 return !busy&&!controlled&&finite(phys?.energy)&&nativeExperimentalGoal({energy:phys.energy,vita:phys}).deficit<=65&&draw<willingness;
}
function graph(q,edges){const next={...q,dependencies:ordered(edges)};assertRule(next);return next.dependencies;}
function localRows(h,tick){check(Array.isArray(h?.rows)&&h.rows.length<=4096&&nat(tick));return h.rows.filter(r=>r.observer===h.observer&&r.tick===tick);}
function currentAffordance(q,h,tick){
 const m=q.members.find(m=>m.actor===h.observer),rows=localRows(h,tick).filter(e=>e.subject===q.goal.subject&&e.kind==='affordance:'+m.operation),p=rows.map(parameterEvidence).filter(Boolean);
 if(rows.length!==1||p.length!==1||p[0].parameter!==m.parameter||p[0].unit!==m.unit)return {evidence:null,interval:null};
 return {evidence:cp(rows[0]),interval:[p[0].min,p[0].max]};
}
export function localDisagreement(q,h,tick,{action='object',dependencies=null}={}){
 assertRule(q);check(tick>q.tick&&tick<=q.expiresTick&&q.members.some(m=>m.actor===h.observer)&&['object','leave'].includes(action));
 const reception=ruleReception(q,h,q.tick+1);if(!reception)return null;
 const x=currentAffordance(q,h,tick),m=q.members.find(m=>m.actor===h.observer);
 const proposed=dependencies===null?null:graph(q,dependencies);
 check(action!=='leave'||proposed===null);
 if(proposed!==null)check(!eq(proposed,q.dependencies));
 const incompatible=x.interval!==null&&(m.value<x.interval[0]||m.value>x.interval[1]);
 return {ruleId:q.id,observer:h.observer,tick,action,reason:action==='leave'?'voluntary-exit':incompatible?'observed-parameter-incompatibility':proposed?'dependency-preference':'voluntary-disagreement',preferredDependencies:proposed,reception,affordance:x.evidence,accessibleInterval:x.interval,executionAuthorized:false};
}
function verifyDisagreement(q,x){
 check(keys(x,['ruleId','observer','tick','action','reason','preferredDependencies','reception','affordance','accessibleInterval','executionAuthorized']));
 const r=x.reception,rows=[...r.packet,...(r.presence?[r.presence]:[]),...(r.affordance?[r.affordance]:[])];
 if(x.tick===r.tick&&r.affordance){check(eq(x.affordance,r.affordance));}
 else if(x.affordance)rows.push(x.affordance);
 const actual=localDisagreement(q,{observer:x.observer,rows},x.tick,{action:x.action,dependencies:x.preferredDependencies});
 check(actual&&eq(actual,x));return true;
}
export function counterCandidates(q,objection,a,h,tick,acquisition,phys,policy){
 assertRule(q);verifyDisagreement(q,objection);check(h.observer===objection.observer&&objection.action==='object'&&tick>objection.tick&&tick<=q.expiresTick);
 if(!ready(phys,policy))return [];
 const desired=objection.preferredDependencies,variants=[q.dependencies];
 if(desired!==null){
  variants.push(desired,q.dependencies.filter(e=>desired.some(x=>eq(e,x))));
  const union=[...q.dependencies,...desired.filter(e=>!q.dependencies.some(x=>eq(e,x)))];try{variants.push(graph(q,union));}catch(e){if(!(e instanceof RangeError))throw e;}
 }
 // Removing one explicitly disputed ordering is a candidate, not an inferred permission.
 if(desired!==null)for(const e of q.dependencies.filter(e=>!desired.some(x=>eq(e,x))))variants.push(q.dependencies.filter(x=>!eq(x,e)));
 const out=[],seen=new Set();
 for(const edges of variants){
  const k=key(ordered(edges));if(seen.has(k))continue;seen.add(k);
  let p;try{p=ruleProposal(a,h,tick,acquisition,members(q),ordered(edges),phys,policy);}catch(e){if(!(e instanceof RangeError))throw e;continue;}
  if(!p||!eq(p.goal,q.goal)||!eq(descriptors(p),descriptors(q))||eq(p.members,q.members)&&eq(p.dependencies,q.dependencies))continue;
  const own=p.members.find(m=>m.actor===h.observer),otherChanges=p.members.filter(m=>m.actor!==h.observer).some(m=>!eq(m,q.members.find(x=>x.actor===m.actor)));
  if(otherChanges)continue;
  const satisfiesPreference=desired===null||eq(p.dependencies,desired);
  out.push({proposal:p,sourceRule:q.id,objectionTick:objection.tick,ownValue:own.value,satisfiesPreference,removed:q.dependencies.filter(e=>!p.dependencies.some(x=>eq(x,e))),added:p.dependencies.filter(e=>!q.dependencies.some(x=>eq(x,e))),status:'counter-proposal-hypothesis',executionAuthorized:false});
 }
 return out;
}
// Ledger stores only communication provenance; no votes, social assignments or executive authority.
function reduce(book,constitution,organisations){
 check(keys(book,['version','scope','tick','events'])&&book.version===1&&book.scope===constitution.scope&&nat(book.tick)&&constitution.tick<=book.tick&&Array.isArray(book.events)&&book.events.length<=8192);
 const rules=new Map(constitutionReport({...constitution,tick:book.tick},organisations).map(r=>[r.id,r])),notes=new Map(),links=new Map(),left=new Map();let last=-1;
 for(const e of book.events){
  check(nat(e?.tick)&&e.tick>=last&&e.tick<=book.tick);last=e.tick;
  if(e.kind==='response'){
   check(keys(e,['kind','tick','response'])&&e.tick===e.response.tick);const x=e.response,r=rules.get(x.ruleId);check(r);verifyDisagreement(r.proposal,x);
   const id=key([x.ruleId,x.observer,x.tick]);check(!notes.has(id)&&!left.has(key([x.ruleId,x.observer])));notes.set(id,cp(x));if(x.action==='leave')left.set(key([x.ruleId,x.observer]),x.tick);
  }else{
   check(e.kind==='counter'&&keys(e,['kind','tick','sourceRule','ruleId','observer','objectionTick','inputs','candidate']));
   const r=rules.get(e.sourceRule),next=rules.get(e.ruleId),x=notes.get(key([e.sourceRule,e.observer,e.objectionTick]));
   check(r&&next&&x&&x.action==='object'&&x.tick<e.tick&&next.proposal.tick===e.tick&&next.proposal.proposer===e.observer&&!links.has(e.ruleId)&&!left.has(key([e.sourceRule,e.observer])));
   const i=e.inputs;check(keys(i,['memory','history','acquisition','physiology','policy'])&&i.history.observer===e.observer&&i.history.rows.every(r=>r.observer===e.observer&&r.tick===e.tick));
   const candidates=counterCandidates(r.proposal,x,i.memory,i.history,e.tick,i.acquisition,i.physiology,i.policy);
   const admitted=constitution.events.find(x=>x.kind==='propose'&&x.proposal.id===e.ruleId);check(candidates.some(c=>eq(c,e.candidate))&&eq(next.proposal,e.candidate.proposal)&&eq(admitted?.acquisition,i.memory.rows.find(x=>x.id===i.acquisition)));links.set(e.ruleId,{sourceRule:e.sourceRule,observer:e.observer,objectionTick:e.objectionTick});
  }
 }
 return {rules,notes,links,left};
}
export function appendConcordia(previous,constitution,organisations,tick,event=null){
 check(nat(tick)&&(!previous||previous.scope===constitution.scope&&tick>=previous.tick));
 const b=previous?cp(previous):{version:1,scope:constitution.scope,tick,events:[]};b.tick=tick;if(event!==null){check(event.tick===tick);b.events.push(cp(event));}reduce(b,constitution,organisations);return b;
}
export function concordiaReport(book,constitution,organisations=null){
 const {rules,notes,links,left}=reduce(book,constitution,organisations);
 return [...rules.values()].filter(r=>[...notes.values()].some(x=>x.ruleId===r.id)||links.has(r.id)||[...links.values()].some(x=>x.sourceRule===r.id)).map(r=>({ruleId:r.id,parent:cp(links.get(r.id)??null),ratification:r.status,responses:[...notes.values()].filter(x=>x.ruleId===r.id).map(x=>({observer:x.observer,tick:x.tick,action:x.action,reason:x.reason,preferredDependencies:cp(x.preferredDependencies),accessibleInterval:cp(x.accessibleInterval)})),counterRules:[...links].filter(([,x])=>x.sourceRule===r.id).map(([id])=>id),left:r.proposal.members.filter(m=>left.has(key([r.id,m.actor]))).map(m=>m.actor),outcomes:cp(r.rounds),executionAuthorized:false}));
}
export function compareConcordia(book,constitution,organisations,ids){
 reduce(book,constitution,organisations);return compareRules(constitution,organisations,ids);
}

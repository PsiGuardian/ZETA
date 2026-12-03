// PLURALITAS A: derived institutional coexistence and explicit inter-group participation.
// CONSTITUTIO ratifies; ORGANISATIO records rounds; no resource allocation or physical execution here.
import {constitutionReport,compareRules,ruleReception} from './constitutio.mjs';
import {concordiaReport} from './concordia.mjs';
import {organisationReport} from './organisatio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('PLURALITAS boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0,finite=Number.isFinite;
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x;
const eq=(a,b)=>JSON.stringify(canon(a))===JSON.stringify(canon(b)),keys=(x,k)=>x&&Object.keys(x).sort().join(',')===k.slice().sort().join(',');
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
const pattern=q=>({activities:q.members.map(({actor,...x})=>x).sort((a,b)=>a.operation.localeCompare(b.operation)),dependencies:q.dependencies});
function at(c,o,t){
 check(nat(t)&&t<=c.tick);
 return constitutionReport({...c,tick:t,events:c.events.filter(e=>e.tick<=t)},o?{...o,tick:Math.min(o.tick,t),events:o.events.filter(e=>e.tick<=t)}:null);
}
function validated(c,o,t){check(nat(t)&&c.tick<=t);const current={...c,tick:t};return {current,rows:constitutionReport(current,o)};}
export function pluralityReport(c,o,t,{live=null}={}){
 const {rows}=validated(c,o,t);
 check(live===null||Array.isArray(live)&&new Set(live).size===live.length&&live.every(x=>identity(x)?.[1]===c.scope));
 const liveSet=live===null?null:new Set(live),institutions=rows.map(r=>{
  const members=r.proposal.members.map(m=>m.actor),absent=liveSet?members.filter(m=>!liveSet.has(m)):null;
  return {ruleId:r.id,status:r.status,members,absent,available:r.status==='adopted'?(absent===null?null:absent.length===0):false,goal:cp(r.proposal.goal),pattern:cp(pattern(r.proposal)),rounds:cp(r.rounds)};
 });
 const affiliations=new Map();
 for(const r of institutions.filter(r=>r.status==='adopted'))for(const actor of r.members.filter(a=>!liveSet||liveSet.has(a))){const ids=affiliations.get(actor)??[];ids.push(r.ruleId);affiliations.set(actor,ids);}
 return {tick:t,institutions,affiliations:[...affiliations].sort(([a],[b])=>a.localeCompare(b)).map(([actor,ruleIds])=>({actor,ruleIds,simultaneous:ruleIds.length>1})),populationObserved:live!==null,executionAuthorized:false};
}
// Exact coexistence duration over historical event boundaries, no per-tick simulation.
export function divergenceReport(c,o,dialogue,t,ids,{minimumTicks=3}={}){
 const {current,rows}=validated(c,o,t);check(Array.isArray(ids)&&ids.length===2&&ids[0]!==ids[1]&&nat(minimumTicks)&&minimumTicks>=1&&minimumTicks<=64);
 const pair=ids.map(id=>rows.find(r=>r.id===id));check(pair.every(Boolean)&&eq(pair[0].proposal.goal,pair[1].proposal.goal));
 const [a,b]=pair.map(r=>pattern(r.proposal)),different=!eq(a,b),boundaries=new Set([0,t+1]);
 for(const e of c.events)if(e.tick<=t&&ids.includes(e.kind==='propose'?e.proposal.id:e.ruleId))boundaries.add(e.tick);
 for(const r of pair)if(r.proposal.expiresTick<t)boundaries.add(r.proposal.expiresTick+1);
 // Only a constitutional event/expiry can change ratification.
 const times=[...boundaries].sort((a,b)=>a-b),intervals=[];
 if(different)for(let k=0;k<times.length-1;k++){
  const start=times[k],end=times[k+1]-1;if(end<start)continue;
  const r=at(current,o,start);
  if(ids.every(id=>r.some(x=>x.id===id&&x.status==='adopted'))){
   const last=intervals.at(-1);if(last&&last.end+1===start)last.end=end;else intervals.push({start,end});
  }
 }
 const longest=Math.max(0,...intervals.map(i=>i.end-i.start+1));
 if(dialogue)check(dialogue.tick<=t);const dialogueRows=dialogue?concordiaReport({...dialogue,tick:t},current,o):[];
 const linked=dialogueRows.some(r=>ids.includes(r.ruleId)&&ids.includes(r.parent?.sourceRule));
 return {ruleIds:cp(ids),different,intervals,longestTicks:longest,persistent:different&&longest>=minimumTicks,coexistingNow:intervals.some(i=>i.end===t),directCounteroffer:linked,comparison:compareRules(current,o,ids),interpretation:'ratified coexistence, not proof of material incompatibility, hostility or demographic endurance',executionAuthorized:false};
}
// Voluntary declaration refers to one's own ratified rule, never delegated authority.
export function affiliationExpression(q,h,tick,invitationId,phys,policy){
 const {willingness,draw,busy=false,controlled=false}=policy??{};
 check(finite(willingness)&&willingness>=0&&willingness<=1&&finite(draw)&&draw>=0&&draw<1&&typeof busy==='boolean'&&typeof controlled==='boolean');
 check(typeof invitationId==='string'&&/^participation:invitation:[1-9][0-9]*:[0-9]+$/.test(invitationId)&&nat(tick)&&tick>q.tick&&tick<=q.expiresTick&&h?.observer&&q.members.some(m=>m.actor===h.observer));
 if(busy||controlled||!finite(phys?.energy)||nativeExperimentalGoal({energy:phys.energy,vita:phys}).deficit>65||draw>=willingness)return null;
 const reception=ruleReception(q,h,q.tick+1);if(!reception)return null;
 const observer=h.observer,event={id:'pluralitas:'+invitationId+':'+q.id,observer,subject:invitationId,kind:'pluralitas-affiliation',tick,signals:[{name:'rule:'+q.id,unit:'label',value:1,sigma:0}]};
 return {ruleId:q.id,observer,tick,event,reception,executionAuthorized:false};
}
function verifyExpression(q,x,round){
 check(keys(x,['ruleId','observer','tick','event','reception','executionAuthorized'])&&x.ruleId===q.id&&x.executionAuthorized===false&&x.tick===round.openedTick&&round.contributions.some(c=>c.actor===x.observer));
 const r=x.reception,h={observer:x.observer,rows:[...r.packet,...(r.presence?[r.presence]:[]),...(r.affordance?[r.affordance]:[])]};
 // Same reception verification; no inferred willingness from the archived packet.
 check(eq(ruleReception(q,h,q.tick+1),r));
 const expected={id:'pluralitas:'+round.id+':'+q.id,observer:x.observer,subject:round.id,kind:'pluralitas-affiliation',tick:x.tick,signals:[{name:'rule:'+q.id,unit:'label',value:1,sigma:0}]};
 check(eq(x.event,expected));
}
function reduce(book,c,o){
 check(keys(book,['version','scope','tick','links'])&&book.version===1&&book.scope===c.scope&&nat(book.tick)&&c.tick<=book.tick&&o?.scope===book.scope&&o.tick<=book.tick&&Array.isArray(book.links)&&book.links.length<=4096);
 const {current}=validated(c,o,book.tick),rounds=organisationReport(o),seen=new Set();let last=-1;
 for(const link of book.links){
  check(keys(link,['tick','roundId','expressions'])&&nat(link.tick)&&link.tick>=last&&link.tick<=book.tick&&!seen.has(link.roundId));last=link.tick;seen.add(link.roundId);
  const r=rounds.find(r=>r.id===link.roundId);check(r&&r.openedTick===link.tick&&Array.isArray(link.expressions)&&link.expressions.length===r.contributions.length&&new Set(link.expressions.map(x=>x.observer)).size===r.contributions.length);
  const historical=at(current,o,link.tick),ids=new Set();
  for(const x of link.expressions){const q=historical.find(q=>q.id===x.ruleId);check(q?.status==='adopted'&&q.proposal.members.some(m=>m.actor===x.observer));verifyExpression(q.proposal,x,r);ids.add(x.ruleId);}
  check(ids.size>=2);
 }
 return rounds;
}
export function appendPlurality(previous,c,o,t,link=null){
 check(nat(t)&&(!previous||previous.scope===c.scope&&previous.tick<=t));const b=previous?cp(previous):{version:1,scope:c.scope,tick:t,links:[]};b.tick=t;if(link){check(link.tick===t);b.links.push(cp(link));}reduce(b,c,o);return b;
}
export function interinstitutionalReport(book,c,o){
 const rounds=reduce(book,c,o);return book.links.map(l=>{const r=rounds.find(r=>r.id===l.roundId);return {roundId:r.id,tick:l.tick,affiliations:l.expressions.map(x=>({actor:x.observer,ruleId:x.ruleId})),subject:r.goal.subject,goal:cp(r.goal),status:r.status,outcome:cp(r.outcome),resourceReservation:null,collectiveAuthority:null,executionAuthorized:false};});
}

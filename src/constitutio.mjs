// CONSTITUTIO A: consent to exact scoped rules, not a governmental or executive authority.
import {assertInstitutionMemory,reconstructInstitution} from './institutio-vivens.mjs';
import {organisationReport} from './organisatio.mjs';
import {parameterEvidence} from './exploratio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('CONSTITUTIO boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0,finite=Number.isFinite,token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null,world=x=>identity(x)?.[1],number=x=>Number(identity(x)?.[2]);
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x,eq=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const keys=(o,k)=>o&&Object.keys(o).sort().join(',')===k.slice().sort().join(',');
const sig=(name,unit,value)=>({name,unit,value,sigma:0}),label=(name,value)=>sig(name+':'+value,'label',1);
const af=['operation','modality','parameter','unit','value'],gf=['subject','metric','unit','direction','threshold'],rid=x=>typeof x==='string'&&/^constitution:[1-9][0-9]*:[0-9]+$/.test(x);
const present=(r,observer,peer,tick)=>r?.observer===observer&&r.tick===tick&&r.subject===peer&&r.kind==='social-presence'&&r.signals?.some(s=>s.name==='performer-id'&&s.unit==='native-id'&&s.sigma===0&&s.value===number(peer));
function local(h,tick){check(identity(h?.observer)&&nat(tick)&&Array.isArray(h.rows)&&h.rows.length<=4096);return h.rows.filter(r=>r.observer===h.observer&&r.tick===tick);}
function willing(phys,{willingness,draw,busy=false,controlled=false}={}){
 check(finite(willingness)&&willingness>=0&&willingness<=1&&finite(draw)&&draw>=0&&draw<1&&typeof busy==='boolean'&&typeof controlled==='boolean');
 return !busy&&!controlled&&finite(phys?.energy)&&nativeExperimentalGoal({energy:phys.energy,vita:phys}).deficit<=65&&draw<willingness;
}
function affordance(rows,goal,x){
 const rs=rows.filter(r=>r.subject===goal.subject&&r.kind==='affordance:'+x.operation),parsed=rs.map(parameterEvidence).filter(Boolean);
 return rs.length===1&&parsed.length===1&&parsed[0].parameter===x.parameter&&parsed[0].unit===x.unit&&x.value>=parsed[0].min&&x.value<=parsed[0].max?rs[0]:null;
}
export function assertRule(q){
 check(keys(q,['version','id','scope','proposer','tick','expiresTick','sourceRound','acquisition','parent','revisionReason','goal','members','dependencies','executionAuthorized'])&&q.version===1&&token(q.scope)&&world(q.proposer)===q.scope&&Number.isSafeInteger(number(q.proposer))&&nat(q.tick)&&q.id==='constitution:'+number(q.proposer)+':'+q.tick&&nat(q.expiresTick)&&q.expiresTick>=q.tick+2&&q.expiresTick-q.tick<=64&&/^participation:invitation:[1-9][0-9]*:[0-9]+$/.test(q.sourceRound)&&token(q.acquisition)&&(q.parent===null||rid(q.parent)&&q.parent!==q.id)&&['initial','voluntary-revision','observed-outcome'].includes(q.revisionReason)&&(q.parent===null)===(q.revisionReason==='initial')&&q.executionAuthorized===false);
 const g=q.goal;check(keys(g,gf)&&[g.subject,g.metric,g.unit].every(token)&&['increase','decrease'].includes(g.direction)&&finite(g.threshold)&&g.threshold>=0);
 check(Array.isArray(q.members)&&q.members.length>=2&&q.members.length<=5&&q.members.every(m=>keys(m,['actor',...af])&&world(m.actor)===q.scope&&Number.isSafeInteger(number(m.actor))&&af.slice(0,4).every(k=>token(m[k]))&&finite(m.value))&&q.members.some(m=>m.actor===q.proposer)&&new Set(q.members.map(m=>m.actor)).size===q.members.length&&new Set(q.members.map(m=>m.operation)).size===q.members.length&&eq(q.members,[...q.members].sort((a,b)=>a.actor.localeCompare(b.actor))));
 const ops=q.members.map(m=>m.operation),edges=q.dependencies;check(Array.isArray(edges)&&edges.length<=20&&edges.every(e=>Array.isArray(e)&&e.length===2&&e[0]!==e[1]&&e.every(x=>ops.includes(x)))&&new Set(edges.map(e=>JSON.stringify(e))).size===edges.length&&eq(edges,[...edges].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))));
 const pending=new Set(ops);while(pending.size){const next=[...pending].filter(o=>!edges.some(([a,b])=>b===o&&pending.has(a)));check(next.length);next.forEach(o=>pending.delete(o));}return true;
}
export function ruleProposal(a,h,tick,id,assignments,dependencies,phys,policy,{expiresTick=tick+16,parent=null,revisionReason=parent===null?'initial':'voluntary-revision'}={}){
 assertInstitutionMemory(a,h.observer,tick);if(!willing(phys,policy))return null;
 const row=a.rows.find(r=>r.id===id&&r.tick<tick);if(!row)return null;
 check(Array.isArray(assignments)&&assignments.length===row.offer.activities.length&&assignments.every(m=>keys(m,['actor','operation'])&&world(m.actor)===world(h.observer))&&new Set(assignments.map(x=>x.actor)).size===assignments.length&&new Set(assignments.map(x=>x.operation)).size===assignments.length);
 const own=assignments.find(m=>m.actor===h.observer);check(own);
 const rows=local(h,tick);if(assignments.some(m=>m.actor!==h.observer&&!rows.some(r=>present(r,h.observer,m.actor,tick))))return null;
 const q=reconstructInstitution(a,h,tick,id,own.operation,phys,policy,{dependencies});if(!q)return null;
 const members=assignments.map(m=>{const x=row.offer.activities.find(x=>x.operation===m.operation);check(x);return {actor:m.actor,...cp(m.actor===h.observer?q.contribution:x)};}).sort((a,b)=>a.actor.localeCompare(b.actor));
 const proposal={version:1,id:'constitution:'+number(h.observer)+':'+tick,scope:world(h.observer),proposer:h.observer,tick,expiresTick,sourceRound:row.offer.sourceRound,acquisition:id,parent,revisionReason,goal:cp(q.goal),members,dependencies:cp(dependencies).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))),executionAuthorized:false};
 assertRule(proposal);return proposal;
}
// Recipient-specific complete packet; all content, including member mapping and DAG, is explicit.
export function ruleEvents(q,observer){
 assertRule(q);check(q.members.some(m=>m.actor===observer));
 const event=(suffix,kind,signals)=>({id:q.id+':'+suffix,observer,subject:q.goal.subject,kind:'constitution-'+kind,tick:q.tick+1,signals});
 return [event('head','head',[sig('proposer','native-id',number(q.proposer)),label('round',q.sourceRound),label('acquisition',q.acquisition),label('parent',q.parent??'none'),label('revision',q.revisionReason),label('metric',q.goal.metric),label('unit',q.goal.unit),label('direction',q.goal.direction),sig('threshold',q.goal.unit,q.goal.threshold),sig('expires','tick',q.expiresTick),sig('members','count',q.members.length),sig('edges','count',q.dependencies.length)]),
 ...q.members.map((m,k)=>event('m'+k,'member',[sig('actor','native-id',number(m.actor)),label('operation',m.operation),label('modality',m.modality),label('parameter',m.parameter),sig('value',m.unit,m.value)])),
 ...q.dependencies.map(([a,b],k)=>event('e'+k,'edge',[label('from',a),label('to',b)]))];
}
function exactPacket(q,observer,rows){const expected=ruleEvents(q,observer);return rows.length===expected.length&&expected.every(e=>rows.filter(r=>eq(r,e)).length===1);}
export function ruleReception(q,h,tick){
 assertRule(q);check(tick===q.tick+1&&q.members.some(m=>m.actor===h.observer));
 const rows=local(h,tick),packet=rows.filter(r=>r.id.startsWith(q.id+':')&&r.kind.startsWith('constitution-'));
 if(!exactPacket(q,h.observer,packet))return null;
 const presence=h.observer===q.proposer?null:rows.find(r=>present(r,h.observer,q.proposer,tick));if(h.observer!==q.proposer&&!presence)return null;
 const evidence=affordance(rows,q.goal,q.members.find(m=>m.actor===h.observer));
 return {ruleId:q.id,observer:h.observer,tick,packet:cp(packet),presence:cp(presence),affordance:cp(evidence)};
}
export function ruleDecision(q,h,tick,phys,policy){
 const r=ruleReception(q,h,tick);if(!r)return null;
 const {ruleId,observer,packet,presence,affordance}=r;return {ruleId,observer,tick,status:willing(phys,policy)&&affordance?'accepted':'declined',packet,presence,affordance};
}
function assertDecision(q,d){
 check(keys(d,['ruleId','observer','tick','status','packet','presence','affordance'])&&d.ruleId===q.id&&d.tick===q.tick+1&&q.members.some(m=>m.actor===d.observer)&&['accepted','declined'].includes(d.status)&&Array.isArray(d.packet)&&exactPacket(q,d.observer,d.packet)&&(d.observer===q.proposer?d.presence===null:present(d.presence,d.observer,q.proposer,d.tick)));
 const evidence=d.affordance;
 check(evidence===null||evidence.observer===d.observer&&evidence.tick===d.tick&&affordance([evidence],q.goal,q.members.find(m=>m.actor===d.observer)));
 check(d.status!=='accepted'||evidence!==null);
}
function status(r,tick){
 if(r.challenges.some(x=>x.action==='withdraw'))return 'withdrawn';
 if(r.challenges.length)return 'contested';
 if(r.decisions.some(d=>d.status==='declined'))return 'declined';
 if(tick>r.proposal.expiresTick)return 'expired';
 if(r.decisions.length===r.proposal.members.length)return 'adopted';
 return tick>r.proposal.tick+1?'unratified':'proposed';
}
function exactRound(q,r){
 const p=r.agreement.proposal,byOp=new Map(q.members.map(m=>[m.operation,m.actor]));
 const edges=q.dependencies.map(([a,b])=>[byOp.get(a),byOp.get(b)]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
 return p.tick>=q.tick+1&&p.tick<=q.expiresTick&&p.latest<=q.expiresTick&&eq(r.goal,q.goal)&&p.contributions.length===q.members.length&&p.contributions.every(c=>q.members.some(m=>m.actor===c.actor&&af.every(k=>m[k]===c[k])))&&eq(edges,[...r.plan.edges].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));
}
function reduce(book,organisations){
 check(keys(book,['version','scope','tick','events'])&&book.version===1&&token(book.scope)&&nat(book.tick)&&Array.isArray(book.events)&&book.events.length<=8192);
 const rounds=organisations?organisationReport(organisations):[],rules=new Map(),bound=new Set();if(organisations)check(organisations.scope===book.scope&&organisations.tick<=book.tick);
 let last=-1;
 for(const e of book.events){
  check(nat(e?.tick)&&e.tick>=last&&e.tick<=book.tick);last=e.tick;
  if(e.kind==='propose'){
   check(keys(e,['kind','tick','proposal','acquisition','outcomeRound'])&&e.tick===e.proposal.tick&&e.proposal.scope===book.scope&&!rules.has(e.proposal.id));const q=e.proposal;assertRule(q);
   assertInstitutionMemory({version:1,observer:q.proposer,rows:[e.acquisition]},q.proposer,e.tick);
   const p=e.acquisition.offer;check(e.acquisition.id===q.acquisition&&e.acquisition.tick<q.tick&&p.sourceRound===q.sourceRound&&eq(p.goal,q.goal)&&q.members.length===p.activities.length&&q.members.every(m=>p.activities.some(a=>af.slice(0,4).every(k=>a[k]===m[k])&&(m.actor===q.proposer||a.value===m.value))));
   if(q.parent!==null){
    const old=rules.get(q.parent);check(old&&old.proposal.tick<q.tick&&eq(old.proposal.goal,q.goal)&&old.decisions.length===old.proposal.members.length&&old.decisions.every(d=>d.status==='accepted'));
    if(q.revisionReason==='observed-outcome'){const r=rounds.find(r=>r.id===e.outcomeRound);check(r?.outcome&&r.after.tick<q.tick&&old.rounds.includes(r.id)&&r.outcome.observer===q.proposer);}
    else check(e.outcomeRound===null);
   }else check(e.outcomeRound===null);
   rules.set(q.id,{proposal:cp(q),decisions:[],challenges:[],rounds:[]});continue;
  }
  const r=rules.get(e.ruleId);check(r);
  if(e.kind==='decision'){
   check(keys(e,['kind','tick','ruleId','decision'])&&e.tick===e.decision.tick&&!r.challenges.length&&!r.decisions.some(d=>d.observer===e.decision.observer));assertDecision(r.proposal,e.decision);r.decisions.push(cp(e.decision));
  }else if(e.kind==='challenge'){
   check(keys(e,['kind','tick','ruleId','observer','action'])&&['contest','withdraw'].includes(e.action)&&e.tick>r.proposal.tick+1&&r.decisions.some(d=>d.observer===e.observer&&d.status==='accepted')&&!r.challenges.some(c=>c.observer===e.observer&&(c.action==='withdraw'||c.action===e.action)));
   r.challenges.push(cp(e));
  }else{
   check(e.kind==='bind'&&keys(e,['kind','tick','ruleId','roundId'])&&status(r,e.tick)==='adopted'&&!bound.has(e.roundId));
   const round=rounds.find(x=>x.id===e.roundId);check(round&&round.openedTick===e.tick&&exactRound(r.proposal,round));
   r.rounds.push(e.roundId);bound.add(e.roundId);
  }
 }
 return [...rules.values()];
}
export function assertConstitution(book,organisations=null){reduce(book,organisations);return true;}
export function appendConstitution(previous,scope,tick,event=null,organisations=null){
 check(token(scope)&&nat(tick)&&(!previous||previous.scope===scope&&previous.tick<=tick));
 const b=previous?cp(previous):{version:1,scope,tick,events:[]};b.tick=tick;if(event!==null){check(event.tick===tick);b.events.push(cp(event));}assertConstitution(b,organisations);return b;
}
export function constitutionReport(book,organisations=null){
 const rules=reduce(book,organisations),rounds=organisations?organisationReport(organisations):[];
 return rules.map(r=>({id:r.proposal.id,proposal:cp(r.proposal),status:status(r,book.tick),decisions:cp(r.decisions),challenges:cp(r.challenges),rounds:r.rounds.map(id=>{const x=rounds.find(x=>x.id===id);return {id,status:x.status,outcome:cp(x.outcome)};}),executionAuthorized:false}));
}
export function compareRules(book,organisations,ids){
 check(Array.isArray(ids)&&ids.length>=2&&ids.length<=64&&new Set(ids).size===ids.length);
 const all=constitutionReport(book,organisations),rows=ids.map(id=>all.find(r=>r.id===id));check(rows.every(Boolean)&&rows.every(r=>eq(r.proposal.goal,rows[0].proposal.goal)));
 return rows.map(r=>({id:r.id,status:r.status,measured:r.rounds.filter(x=>x.outcome!==null).map(x=>({roundId:x.id,...cp(x.outcome)})),unmeasured:r.rounds.filter(x=>x.outcome===null).length,interpretation:'same objective only; different contexts and participants, no causal ranking'}));
}

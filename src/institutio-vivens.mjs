// INSTITUTIO VIVENS: explicit local communication, no assignment or inherited authority.
import {contributionExpressionEvent} from './participatio.mjs';
import {organisationReport} from './organisatio.mjs';
import {parameterEvidence} from './exploratio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
import {assertPhysicalFabrication} from './physical-fabrication-learning.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('INSTITUTIO VIVENS boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0,finite=Number.isFinite,token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null,world=x=>identity(x)?.[1],number=x=>Number(identity(x)?.[2]);
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x,eq=(a,b)=>JSON.stringify(canon(a))===JSON.stringify(canon(b));
const keys=(o,k)=>o&&Object.keys(o).sort().join(',')===k.slice().sort().join(',');
const sig=(name,unit,value)=>({name,unit,value,sigma:0}),label=(name,value)=>sig(name+':'+value,'label',1);
const fields=['operation','modality','parameter','unit','value'],goalFields=['subject','metric','unit','direction','threshold'];
function graph(activities,edges){
 check(Array.isArray(activities)&&activities.length>=2&&activities.length<=5&&activities.every(a=>keys(a,fields)&&fields.slice(0,4).every(k=>token(a[k]))&&finite(a.value))&&new Set(activities.map(a=>a.operation)).size===activities.length);
 const ops=activities.map(a=>a.operation);
 check(Array.isArray(edges)&&edges.length<=20&&edges.every(e=>Array.isArray(e)&&e.length===2&&e[0]!==e[1]&&e.every(x=>ops.includes(x)))&&new Set(edges.map(e=>JSON.stringify(e))).size===edges.length);
 const left=new Set(ops),layers=[];while(left.size){const next=[...left].filter(o=>!edges.some(([a,b])=>b===o&&left.has(a))).sort();check(next.length>0);layers.push(next);next.forEach(o=>left.delete(o));}return layers;
}
function validateOffer(p){
 check(keys(p,['sender','recipient','tick','sourceRound','goal','activities','dependencies','status','executionAuthorized'])&&world(p.sender)&&world(p.sender)===world(p.recipient)&&p.sender!==p.recipient&&nat(p.tick)&&Number.isSafeInteger(number(p.sender))&&Number.isSafeInteger(number(p.recipient))&&/^participation:invitation:[1-9][0-9]*:[0-9]+$/.test(p.sourceRound)&&p.status==='voluntary-pattern-offer'&&p.executionAuthorized===false);
 const g=p.goal;check(keys(g,goalFields)&&[g.subject,g.metric,g.unit].every(token)&&['increase','decrease'].includes(g.direction)&&finite(g.threshold)&&g.threshold>=0);graph(p.activities,p.dependencies);return true;
}
export function institutionOfferEvents(p){
 validateOffer(p);const tick=p.tick+1,id='institution:'+number(p.sender)+':'+p.tick,observer=p.recipient,subject=p.goal.subject;
 const event=(suffix,kind,signals)=>({id:id+':'+suffix,observer,subject,kind:'institution-'+kind,tick,signals});
 return [event('offer','offer',[sig('sender','native-id',number(p.sender)),label('round',p.sourceRound),label('metric',p.goal.metric),label('unit',p.goal.unit),label('direction',p.goal.direction),sig('threshold',p.goal.unit,p.goal.threshold),sig('activities','count',p.activities.length),sig('edges','count',p.dependencies.length)]),
 ...p.activities.map((a,k)=>event('a'+k,'activity',[label('operation',a.operation),label('modality',a.modality),label('parameter',a.parameter),sig('value',a.unit,a.value)])),
 ...p.dependencies.map(([a,b],k)=>event('e'+k,'edge',[label('from',a),label('to',b)]))];
}
function decode(rows,observer,id,tick){
 const select=s=>{const a=rows.filter(r=>r.id===id+':'+s);check(a.length===1);return a[0];};
 const head=select('offer'),lab=(r,k)=>{const a=r.signals.filter(s=>s.name.startsWith(k+':')&&s.unit==='label'&&s.value===1&&s.sigma===0);check(a.length===1);return a[0].name.slice(k.length+1);},value=(r,k)=>{const a=r.signals.filter(s=>s.name===k&&s.sigma===0);check(a.length===1);return a[0].value;};
 const n=value(head,'activities'),m=value(head,'edges');check(nat(n)&&n>=2&&n<=5&&nat(m)&&m<=20);
 const sender=world(observer)+':human:'+value(head,'sender'),p={sender,recipient:observer,tick:tick-1,sourceRound:lab(head,'round'),goal:{subject:head.subject,metric:lab(head,'metric'),unit:lab(head,'unit'),direction:lab(head,'direction'),threshold:value(head,'threshold')},activities:Array.from({length:n},(_,k)=>{const r=select('a'+k);return {operation:lab(r,'operation'),modality:lab(r,'modality'),parameter:lab(r,'parameter'),unit:r.signals.find(s=>s.name==='value')?.unit,value:value(r,'value')};}),dependencies:Array.from({length:m},(_,k)=>{const r=select('e'+k);return [lab(r,'from'),lab(r,'to')];}),status:'voluntary-pattern-offer',executionAuthorized:false};
 const expected=institutionOfferEvents(p);check(expected[0].id===head.id&&rows.length===expected.length&&expected.every(e=>rows.some(r=>eq(r,e))));return p;
}
function present(e,observer,sender,tick){return e?.observer===observer&&e.tick===tick&&e.subject===sender&&e.kind==='social-presence'&&e.signals?.some(s=>s.name==='performer-id'&&s.unit==='native-id'&&s.sigma===0&&s.value===number(sender));}
function willing(phys,{willingness,draw,busy=false,controlled=false}={}){
 check(finite(willingness)&&willingness>=0&&willingness<=1&&finite(draw)&&draw>=0&&draw<1&&typeof busy==='boolean'&&typeof controlled==='boolean');
 return !busy&&!controlled&&finite(phys?.energy)&&nativeExperimentalGoal({energy:phys.energy,vita:phys}).deficit<=65&&draw<willingness;
}
export function assertInstitutionMemory(a,observer,tick){
 check(keys(a,['version','observer','rows'])&&a.version===1&&a.observer===observer&&identity(observer)&&nat(tick)&&Array.isArray(a.rows)&&a.rows.length<=4096);
 let last=-1;const ids=new Set();
 for(const r of a.rows){check(keys(r,['id','tick','offer','events','presence'])&&nat(r.tick)&&r.tick>=last&&r.tick<=tick&&!ids.has(r.id)&&Array.isArray(r.events)&&eq(r.offer,decode(r.events,observer,r.id,r.tick))&&present(r.presence,observer,r.offer.sender,r.tick));last=r.tick;ids.add(r.id);}
 return true;
}
export function acquireInstitution(previous,h,tick,id,phys,policy){
 const a=previous?cp(previous):{version:1,observer:h.observer,rows:[]};assertInstitutionMemory(a,h.observer,tick);
 if(!willing(phys,policy))return {memory:a,acquisition:null};
 const old=a.rows.find(r=>r.id===id);if(old)return {memory:a,acquisition:cp(old)};
 const rows=h.rows.filter(r=>r.observer===h.observer&&r.tick===tick&&r.id.startsWith(id+':')&&r.kind.startsWith('institution-'));
 if(!rows.length)return {memory:a,acquisition:null};
 const offer=decode(rows,h.observer,id,tick),presence=h.rows.find(r=>present(r,h.observer,offer.sender,tick));if(!presence)return {memory:a,acquisition:null};
 const row={id,tick,offer,events:cp(rows),presence:cp(presence)};a.rows.push(row);assertInstitutionMemory(a,h.observer,tick);return {memory:a,acquisition:cp(row)};
}
export function reconstructInstitution(a,h,tick,id,operation,phys,policy,{dependencies=null}={}){
 assertInstitutionMemory(a,h.observer,tick);if(!willing(phys,policy))return null;
 const r=a.rows.find(r=>r.id===id&&r.tick<tick),x=r?.offer.activities.find(x=>x.operation===operation);if(!x)return null;
 const p=r.offer,edges=dependencies??p.dependencies,layers=graph(p.activities,edges);
 const current=h.rows.filter(e=>e.observer===h.observer&&e.tick===tick&&e.subject===p.goal.subject&&e.kind==='affordance:'+operation).map(parameterEvidence).filter(Boolean);
 if(current.length!==1||current[0].parameter!==x.parameter||current[0].unit!==x.unit)return null;
 const q=current[0],value=Math.max(q.min,Math.min(q.max,x.value));
 return {observer:a.observer,tick,acquisition:id,sourceRound:p.sourceRound,goal:cp(p.goal),contribution:{...cp(x),value},affordanceEvidence:q.id,dependencies:cp(edges),layers,modified:value!==x.value||!eq(edges,p.dependencies),status:'institutional-hypothesis',executionAuthorized:false};
}
export function institutionContribution(a,h,tick,id,operation,window,phys,policy,variant){
 const q=reconstructInstitution(a,h,tick,id,operation,phys,policy,variant);if(!q)return null;
 check(window&&nat(window.earliest)&&nat(window.latest));
 const expression={actor:a.observer,tick,subject:q.goal.subject,...cp(q.contribution),earliest:window.earliest,latest:window.latest};
 contributionExpressionEvent(expression,a.observer);
 return {hypothesis:q,expression,status:'voluntary-contribution-expression',executionAuthorized:false};
}
function pattern(r){const cs=r.agreement.proposal.contributions,ops=new Map(cs.map(c=>[c.actor,c.operation]));return {goal:r.goal,activities:cs.map(c=>Object.fromEntries(fields.map(k=>[k,c[k]]))).sort((a,b)=>a.operation.localeCompare(b.operation)),dependencies:r.plan.edges.map(([a,b])=>[ops.get(a),ops.get(b)]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))};}
function normalize(p){return {goal:p.goal,activities:[...p.activities].sort((a,b)=>a.operation.localeCompare(b.operation)),dependencies:[...p.dependencies].sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))};}
export function institutionHistory(previous,book,tick,links=[]){
 check(nat(tick)&&tick>=book.tick&&Array.isArray(links)&&links.length<=64);
 const history=previous?cp(previous):{version:1,scope:book.scope,tick,links:[]};check(history.version===1&&history.scope===book.scope&&nat(history.tick)&&history.tick<=tick&&Array.isArray(history.links)&&history.links.length<=4096);
 history.tick=tick;history.links.push(...cp(links));check(history.links.length<=4096);
 const rounds=organisationReport(book),dest=new Set();
 for(const l of history.links){
  check(keys(l,['roundId','acquisition'])&&l.acquisition?.offer);
  const a=l.acquisition,p=a.offer,observer=p.recipient;
  assertInstitutionMemory({version:1,observer,rows:[a]},observer,tick);
  const old=rounds.find(r=>r.id===p.sourceRound),next=rounds.find(r=>r.id===l.roundId);
  check(old&&next&&old.outcome?.status==='effective'&&old.after.tick<p.tick&&p.tick<a.tick&&a.tick<next.agreement.proposal.tick&&old.outcome.observer===p.sender&&eq(pattern(old),normalize(p))&&eq(old.goal,next.goal)&&next.contributions.some(c=>c.actor===observer)&&!dest.has(next.id));
  const own=next.agreement.proposal.contributions.find(c=>c.actor===observer);
  check(p.activities.some(x=>['operation','modality','parameter','unit'].every(k=>x[k]===own[k])));
  dest.add(next.id);
 }
 return history;
}
export function institutionReport(history,book){
 const h=institutionHistory(history,book,history.tick),rounds=organisationReport(book),parents=new Map(h.links.map(l=>[l.roundId,l.acquisition.offer.sourceRound])),byId=new Map(rounds.map(r=>[r.id,r]));
 const depth=id=>{let n=0;while(parents.has(id)){id=parents.get(id);n++;}return n;};
 return {rounds:rounds.map(r=>({id:r.id,source:parents.get(r.id)??null,depth:depth(r.id),status:r.status,outcome:r.outcome?.status??null,pattern:pattern(r),changed:parents.has(r.id)?!eq(pattern(r),pattern(byId.get(parents.get(r.id)))):null})),interpretation:'attested reception and later compatible objective, not causal transmission or biological generation'};
}
// Link an independently admitted native receipt to the exact observed mass change of one slot.
export function institutionMaterialEvidence(book,roundId,archive,tick,transactionId){
 const r=organisationReport(book).find(r=>r.id===roundId);if(!r?.outcome||r.goal.metric!=='mass'||r.goal.unit!=='g'||archive?.observer!==r.outcome.observer)return null;
 assertPhysicalFabrication(archive,archive.observer,tick);
 const x=archive.rows.find(x=>x.experience.id===transactionId&&x.experience.scope===book.scope&&x.observedTick<=tick)?.experience,c=x?.changes.find(c=>c.slotId===r.goal.subject);
 if(!x||x.status!=='committed'||!c||c.beforeMassG===null||c.afterMassG===null||x.transactionTick<r.before.tick||x.transactionTick>r.after.tick)return null;
 const a=r.before.signals[1],b=r.after.signals[1];
 if(Math.abs(c.beforeMassG-a.value)>a.sigma||Math.abs(c.afterMassG-b.value)>b.sigma)return null;
 return {roundId,transactionId,provenance:x.provenance,slotId:c.slotId,beforeMassG:c.beforeMassG,afterMassG:c.afterMassG,baseRevision:x.baseRevision,finalRevision:x.finalRevision,workUJ:x.workUJ,collectiveCausality:null,interpretation:'matching locally admitted native receipt; no attribution of individual or collective causality'};
}

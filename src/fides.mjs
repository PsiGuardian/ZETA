// FIDES A: private commitment observations; no reputation, obligation or executor.
const check=b=>{if(!b)throw RangeError('FIDES boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
const copy=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),order=(a,b)=>a<b?-1:a>b?1:0;
const sort=(a,b)=>a.tick-b.tick||order(a.id,b.id);
const sig=(name,unit,value)=>({name,unit,value,sigma:0});
const lab=(name,value)=>sig(name+':'+value,'label',1);
const results=['fulfilled','incapable','withdrawn','nonfulfilled-observed'];
function canonicalRequest(q,observer){
 const a=identity(q?.requester),b=identity(q?.recipient);
 check(a&&b&&a[1]===b[1]&&a[2]!==b[2]&&(observer===q.requester||observer===q.recipient)&&nat(q.tick)&&token(q.operation)&&q.id==='societas:'+q.tick+':'+a[2]+':'+b[2]+':'+q.operation&&q.id.length<=235);
 return {id:q.id,requester:q.requester,recipient:q.recipient,tick:q.tick,operation:q.operation};
}
// Host sensor attests actual local delivery and both consents; this function
// neither issues a promise nor substitutes for SOCIETAS independent decision.
export function commitmentDecisionEvent(q,observer,tick,{context,deadline,requesterConsent,recipientConsent}){
 q=canonicalRequest(q,observer);
 check(tick===q.tick+1&&nat(tick)&&token(context)&&nat(deadline)&&deadline>tick&&requesterConsent===true&&typeof recipientConsent==='boolean');
 return {id:q.id+':fides-decision',observer,subject:q.id,kind:'fides-decision',tick,signals:[lab('context',context),sig('deadline','tick',deadline),sig('requester-consent','boolean',1),sig('recipient-consent','boolean',Number(recipientConsent))]};
}
// The host must attest an actual observation. Missing observations or an elapsed
// deadline never generate a negative result. No inference of malicious intent.
export function commitmentOutcomeEvent(q,observer,tick,{context,outcome,evidenceId}){
 q=canonicalRequest(q,observer);
 check(nat(tick)&&tick>=q.tick+2&&token(context)&&results.includes(outcome)&&token(evidenceId));
 return {id:q.id+':fides-outcome',observer,subject:q.id,kind:'fides-outcome',tick,signals:[lab('context',context),lab('outcome',outcome),lab('evidence',evidenceId)]};
}
export function isFidesEvent(r){return r?.kind==='fides-decision'||r?.kind==='fides-outcome';}
function decode(r,observer){
 const w=identity(observer),m=typeof r?.subject==='string'&&r.subject.match(/^societas:([0-9]+):([1-9][0-9]*):([1-9][0-9]*):(.+)$/);
 check(w&&m&&r.observer===observer&&Array.isArray(r.signals)&&isFidesEvent(r));
 const q=canonicalRequest({id:r.subject,tick:Number(m[1]),requester:w[1]+':human:'+m[2],recipient:w[1]+':human:'+m[3],operation:m[4]},observer);
 const read=(name,unit)=>r.signals.find(s=>s.name===name&&s.unit===unit&&s.sigma===0)?.value;
 const label=name=>{const a=r.signals.filter(s=>typeof s.name==='string'&&s.name.startsWith(name+':')&&s.unit==='label'&&s.value===1&&s.sigma===0);check(a.length===1);return a[0].name.slice(name.length+1);};
 const context=label('context');
 if(r.kind==='fides-decision'){
  const recipientConsent=read('recipient-consent','boolean');check(recipientConsent===0||recipientConsent===1);
  const fields={context,deadline:read('deadline','tick'),requesterConsent:read('requester-consent','boolean')===1,recipientConsent:recipientConsent===1};
  check(eq(r,commitmentDecisionEvent(q,observer,r.tick,fields)));return {q,...fields};
 }
 const fields={context,outcome:label('outcome'),evidenceId:label('evidence')};
 check(eq(r,commitmentOutcomeEvent(q,observer,r.tick,fields)));return {q,...fields};
}
function replay(archive,tick){
 check(archive?.version===1&&identity(archive.observer)&&Array.isArray(archive.rows)&&nat(tick));
 const commitments=new Map(),evidence=new Set();let prior=null;
 for(const r of archive.rows){
  check(nat(r.tick)&&r.tick<=tick&&(!prior||sort(prior,r)<0));prior=r;
  const x=decode(r,archive.observer),k=x.q.id;
  if(r.kind==='fides-decision'){
   check(!commitments.has(k));
   commitments.set(k,{request:x.q,context:x.context,deadline:x.deadline,decisionTick:r.tick,status:x.recipientConsent?'pending':'refused',outcomeTick:null,evidenceId:null});
  }else{
   const c=commitments.get(k);check(c&&c.status==='pending'&&c.context===x.context&&r.tick>c.decisionTick&&!evidence.has(x.evidenceId));
   // Late fulfillment remains observed, but is not on-time reliability.
   if(x.outcome==='nonfulfilled-observed')check(r.tick>=c.deadline);
   evidence.add(x.evidenceId);c.status=x.outcome==='fulfilled'&&r.tick>c.deadline?'fulfilled-late':x.outcome;c.outcomeTick=r.tick;c.evidenceId=x.evidenceId;
  }
 }
 return [...commitments.values()];
}
export function assertFides(archive,observer,tick){check(archive?.observer===observer);replay(archive,tick);return true;}
export function updateFides(previous,observer,events,tick){
 check(identity(observer)&&Array.isArray(events)&&nat(tick));
 if(previous!==null)assertFides(previous,observer,tick);
 const fresh=events.filter(isFidesEvent).map(r=>copy(r)).sort(sort);
 check(fresh.every(r=>r.tick===tick&&r.observer===observer));
 const archive={version:1,observer,rows:[...copy(previous?.rows??[]),...fresh]};
 assertFides(archive,observer,tick);return archive;
}
// Requester's own observations only. Refusal, inability, withdrawal and silence
// are reported separately and never treated as proven defection.
export function fidesReport(archive,tick){
 const groups=new Map();
 for(const c of replay(archive,tick)){
  if(c.request.requester!==archive.observer)continue;
  const peer=c.request.recipient,operation=c.request.operation,k=JSON.stringify([peer,operation,c.context]);
  const g=groups.get(k)??{peer,operation,context:c.context,commitments:[]};groups.set(k,g);
  g.commitments.push({...copy(c),status:c.status==='pending'&&tick>c.deadline?'unobserved-expired':c.status});
 }
 return [...groups.entries()].sort((a,b)=>order(a[0],b[0])).map(([,g])=>{
  const resolved=g.commitments.filter(c=>['fulfilled','fulfilled-late','nonfulfilled-observed'].includes(c.status)).sort((a,b)=>a.outcomeTick-b.outcomeTick||order(a.request.id,b.request.id)).slice(-8);
  const onTime=resolved.filter(c=>c.status==='fulfilled').length,late=resolved.filter(c=>c.status==='fulfilled-late').length,unfulfilled=resolved.length-onTime-late;
  return {...g,onTime,late,unfulfilled,sampleSize:resolved.length,reliability:resolved.length?onTime/resolved.length:null};
 });
}

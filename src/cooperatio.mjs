// COOPERATIO candidate: private, attested assessments, never a physical executor.
const check=b=>{if(!b)throw RangeError('COOPERATIO boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
const operation=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,220}$/.test(x);
const order=(a,b)=>a<b?-1:a>b?1:0;
const key=(role,peer,op)=>JSON.stringify([role,peer,op]);
function requestInfo(request){
 const a=identity(request?.requester),b=identity(request?.recipient);
 check(a&&b&&a[1]===b[1]&&a[2]!==b[2]&&nat(request.tick)&&operation(request.operation)&&request.id==='societas:'+request.tick+':'+a[2]+':'+b[2]+':'+request.operation);
 return {a,b};
}
// Only a trusted local sensor may admit these events. A receipt label is a reference,
// not proof of receipt authenticity. The host must attest both consents and measured
// personal energy debit/credit; never synthesize an outcome from acceptance alone.
export function cooperationAssessmentEvent(request,observer,tick,{receiptId,debitedUJ,creditedUJ,bilateralConsent}){
 requestInfo(request);check(observer===request.requester||observer===request.recipient);
 check(nat(tick)&&tick>=request.tick+2&&token(receiptId)&&nat(debitedUJ)&&nat(creditedUJ)&&bilateralConsent===true);
 const s=(name,unit,value)=>({name,unit,value,sigma:0});
 return {id:request.id+':assessment',observer,subject:request.id,kind:'cooperation-assessment',tick,signals:[s('bilateral-consent','boolean',1),s('receipt:'+receiptId,'label',1),s('debited','uJ',debitedUJ),s('credited','uJ',creditedUJ)]};
}
function decode(r,observer){
 const who=identity(observer),m=typeof r.subject==='string'&&r.subject.match(/^societas:([0-9]+):([1-9][0-9]*):([1-9][0-9]*):(.+)$/);
 check(who&&m&&nat(Number(m[1]))&&r.observer===observer);
 const request={id:r.subject,tick:Number(m[1]),requester:who[1]+':human:'+m[2],recipient:who[1]+':human:'+m[3],operation:m[4]};
 const sig=(name,unit)=>r.signals.find(s=>s.name===name&&s.unit===unit&&s.sigma===0)?.value;
 const receipt=r.signals.filter(s=>s.name.startsWith('receipt:')&&s.unit==='label'&&s.value===1&&s.sigma===0);
 check(receipt.length===1);
 const row={receiptId:receipt[0].name.slice(8),debitedUJ:sig('debited','uJ'),creditedUJ:sig('credited','uJ'),bilateralConsent:sig('bilateral-consent','boolean')===1};
 const canonical=cooperationAssessmentEvent(request,observer,r.tick,row);
 check(r.id===canonical.id&&JSON.stringify(r.signals)===JSON.stringify(canonical.signals));
 const role=observer===request.requester?'requester':'recipient',peer=role==='requester'?request.recipient:request.requester;
 return {requestId:request.id,tick:r.tick,role,peer,operation:request.operation,receiptId:row.receiptId,debitedUJ:row.debitedUJ,creditedUJ:row.creditedUJ,outcome:row.creditedUJ>row.debitedUJ?'favorable':row.creditedUJ<row.debitedUJ?'unfavorable':'neutral'};
}
// Four latest distinct observed settlements per role, peer and operation.
// This is an observed net-energy heuristic, not a causal comparison with solo work.
export function cooperationReport(history,tick){
 check(identity(history?.observer)&&nat(tick)&&Array.isArray(history.rows)&&history.rows.length<=4096);
 const groups=new Map(),seen=new Set(),receipts=new Set();
 const rows=history.rows.filter(r=>r.observer===history.observer&&r.kind==='cooperation-assessment'&&r.tick<=tick).sort((a,b)=>a.tick-b.tick||order(a.id,b.id));
 for(const r of rows){
  const x=decode(r,history.observer);
  check(!seen.has(x.requestId)&&!receipts.has(x.receiptId));seen.add(x.requestId);receipts.add(x.receiptId);
  const k=key(x.role,x.peer,x.operation),g=groups.get(k)??{role:x.role,peer:x.peer,operation:x.operation,episodes:[]};
  g.episodes.push(x);if(g.episodes.length>4)g.episodes.shift();groups.set(k,g);
 }
 return [...groups.entries()].sort((a,b)=>order(a[0],b[0])).map(([,g])=>{
  const favorable=g.episodes.filter(x=>x.outcome==='favorable').length,unfavorable=g.episodes.filter(x=>x.outcome==='unfavorable').length;
  return {...g,favorable,unfavorable,neutral:g.episodes.length-favorable-unfavorable,preference:unfavorable>=2&&unfavorable>favorable?'avoid':favorable>=2&&favorable>unfavorable?'prefer':'undetermined'};
 });
}
export function cooperationPreference(report,role,peer,op){
 return report.find(r=>r.role===role&&r.peer===peer&&r.operation===op)?.preference??'undetermined';
}

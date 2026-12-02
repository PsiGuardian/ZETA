// RECIPROCITAS A: receipt-backed associations, not proof of assistance or debt.
const check=b=>{if(!b)throw RangeError('RECIPROCITAS boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const id=x=>typeof x==='string'&&x.length>0&&x.length<=256;
const ident=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
const op=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const copy=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),order=(a,b)=>a<b?-1:a>b?1:0;
const sortRows=(a,b)=>a.tick-b.tick||a.revision-b.revision||order(a.receiptId,b.receiptId);
function request(raw,beneficiary,tick){
 const a=ident(raw?.requester),b=ident(raw?.recipient);
 check(a&&b&&a[1]===b[1]&&a[2]!==b[2]&&raw.requester===beneficiary&&nat(raw.tick)&&raw.tick<=tick-2&&op(raw.operation)&&raw.id==='societas:'+raw.tick+':'+a[2]+':'+b[2]+':'+raw.operation);
 return {id:raw.id,requester:raw.requester,recipient:raw.recipient,tick:raw.tick,operation:raw.operation};
}
function label(raw,receipt,bindings){
 check(raw?.receiptId===receipt.nativeReceiptId&&['solo','assisted'].includes(raw.mode));
 if(raw.mode==='solo'){check(Object.keys(raw).sort().join(',')==='mode,receiptId');return {mode:'solo',request:null};}
 check(Object.keys(raw).sort().join(',')==='bilateralConsent,mode,receiptId,request'&&raw.bilateralConsent===true);
 const q=request(raw.request,receipt.organismId,receipt.tick);
 check(bindings.some(b=>b.organismId===q.recipient));
 return {mode:'assisted',request:q};
}
function receiptRow(receipt,association){
 return {receiptId:receipt.nativeReceiptId,organismId:receipt.organismId,actorId:receipt.actorId,tick:receipt.tick,revision:receipt.revision,from:receipt.from,to:receipt.to,constituent:copy(receipt.constituent),phase:receipt.phase,grams:receipt.grams,handlingWorkUJ:receipt.handlingWorkUJ,workCreditedUJ:receipt.workCreditedUJ,...association};
}
function validRow(r){
 check(id(r.receiptId)&&id(r.organismId)&&id(r.actorId)&&nat(r.tick)&&nat(r.revision)&&id(r.from)&&id(r.to)&&r.from!==r.to&&id(r.constituent?.id)&&nat(r.constituent.revision)&&r.constituent.revision>0&&['solid','liquid'].includes(r.phase)&&nat(r.grams)&&r.grams>0&&nat(r.handlingWorkUJ)&&nat(r.workCreditedUJ));
 if(r.mode==='solo')check(r.request===null);
 else {check(r.mode==='assisted');check(eq(r.request,request(r.request,r.organismId,r.tick)));}
}
// Called only after METABOLICA has admitted native intake rows. The host
// labels an association; it cannot supply an energy measurement or a receipt.
export function updateReciprocitas(previous,current,labels,bindings){
 check(Array.isArray(labels)&&labels.length<=64&&Array.isArray(bindings));
 if(previous!==null)check(previous.version===1&&previous.scope===current.scope&&previous.tick===current.tick-1&&previous.revision<current.revision);
 const fresh=labels.map(l=>{
  const r=current.intakes.find(r=>r.nativeReceiptId===l?.receiptId);check(r);
  return receiptRow(r,label(l,r,bindings));
 }).sort(sortRows);
 const archive={version:1,scope:current.scope,tick:current.tick,revision:current.revision,startTick:previous?.startTick??current.tick,rows:[...copy(previous?.rows??[]),...fresh]};
 assertReciprocitas(archive,current,bindings);return archive;
}
export function assertReciprocitas(archive,current,bindings){
 check(archive?.version===1&&archive.scope===current.scope&&archive.tick===current.tick&&archive.revision===current.revision&&nat(archive.startTick)&&archive.startTick<=current.tick&&Array.isArray(archive.rows));
 const known=new Set(current.receiptIds),used=new Set(),requests=new Set();let prior=null;
 for(const r of archive.rows){
  validRow(r);check(known.has(r.receiptId)&&!used.has(r.receiptId)&&r.tick>=archive.startTick&&r.tick<=current.tick&&r.revision<=current.revision&&(!prior||sortRows(prior,r)<0));
  used.add(r.receiptId);prior=r;
  if(r.request){check(!requests.has(r.request.id));requests.add(r.request.id);}
  if(r.tick===current.tick){
   const native=current.intakes.find(x=>x.nativeReceiptId===r.receiptId);
   check(native&&bindings.some(b=>b.organismId===r.organismId&&b.actorId===r.actorId));
   if(r.request)check(bindings.some(b=>b.organismId===r.request.recipient));
   check(eq(r,receiptRow(native,{mode:r.mode,request:r.request})));
  }
 }
 return true;
}
const net=r=>r.workCreditedUJ-r.handlingWorkUJ;
const context=r=>JSON.stringify([r.actorId,r.from,r.to,r.constituent,r.phase,r.grams]);
// Personal receipt view. Exact matched receipt context, not a controlled
// physiological experiment. Prior solo observations only; no future leakage.
export function personalReciprocityReport(archive,observer){
 check(archive?.version===1&&id(observer));
 const own=archive.rows.filter(r=>r.organismId===observer),solo=new Map(),episodes=[];
 for(const r of own){
  const k=context(r);
  if(r.mode==='solo'){const rows=solo.get(k)??[];rows.push(r);if(rows.length>4)rows.shift();solo.set(k,rows);continue;}
  const baseline=(solo.get(k)??[]).filter(s=>s.tick<r.tick);
  episodes.push({receiptId:r.receiptId,tick:r.tick,peer:r.request.recipient,operation:r.request.operation,handlingWorkUJ:r.handlingWorkUJ,workCreditedUJ:r.workCreditedUJ,netUJ:net(r),soloReferences:baseline.map(s=>s.receiptId),soloNetRangeUJ:baseline.length?[Math.min(...baseline.map(net)),Math.max(...baseline.map(net))]:null});
 }
 return {observer,episodes};
}
// Observer/host diagnostic only. Match reverse-direction associations FIFO,
// once each, strictly later barriers. No claims of intent, causality or debt.
export function reciprocalAssociations(archive){
 check(archive?.version===1&&Array.isArray(archive.rows));
 const waiting=new Map(),pairs=[];
 const k=(a,b)=>JSON.stringify([a,b]);
 for(const r of archive.rows){
  if(r.mode!=='assisted')continue;
  const from=r.request.recipient,to=r.organismId,reverse=waiting.get(k(to,from))??[];
  if(reverse.length&&reverse[0].tick<r.tick){
   const p=reverse.shift();
   pairs.push({firstReceiptId:p.receiptId,returnReceiptId:r.receiptId,firstHelper:to,firstBeneficiary:from,firstTick:p.tick,returnTick:r.tick,delayTicks:r.tick-p.tick});
  }else{const q=waiting.get(k(from,to))??[];q.push(r);waiting.set(k(from,to),q);}
 }
 return {pairs,unmatched:[...waiting.values()].flat().sort(sortRows).map(r=>r.receiptId),interpretation:'opposite-direction receipt associations, not obligations or verified assistance'};
}

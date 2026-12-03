// ADAPTATIO: local provenance of recomposition hypotheses and later observed campaigns.
import {assertSynergia} from './synergia.mjs';
import {recompositionCandidates} from './recompositio.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('ADAPTATIO boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0;
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x,eq=(a,b)=>JSON.stringify(canon(a))===JSON.stringify(canon(b));
function source(a,c){return a.rows.find(r=>r.id===c.experienceId);}
function evidence(a,c,link){
 const row=a.rows.find(r=>r.id===link.experienceId),p=row?.programs?.find(p=>p.id===link.candidateId),result=row?.report.results.find(r=>r.candidateId===link.candidateId&&r.contextId===link.contextId);
 check(row&&row.tick>c.tick&&p&&result&&eq(p.program,c.program)&&eq(row.report.objectives,c.objectives));
 return {row,result,digest:row.contextDigests[row.report.contexts.findIndex(r=>r.id===link.contextId)]};
}
export function assertAdaptations(book,a,tick){
 check(book?.version===1&&book.observer===a?.observer&&nat(tick)&&Array.isArray(book.rows));assertSynergia(a,a.observer,tick);
 let last=-1;const ids=new Set(),links=new Set();
 for(const r of book.rows){
  check(nat(r.tick)&&r.tick>last&&r.tick<=tick&&r.id==='adaptation:'+r.tick&&r.candidate?.tick===r.tick&&r.history?.observer===book.observer&&Array.isArray(r.history.rows)&&r.history.rows.length<=4096&&r.history.rows.every(x=>x.tick===r.tick&&x.observer===book.observer));last=r.tick;
  const prior={...a,rows:a.rows.filter(x=>x.tick<r.tick)};
  check(recompositionCandidates(prior,r.history,r.tick,r.options).some(c=>eq(c,r.candidate))&&!ids.has(r.id));ids.add(r.id);
  if(r.link!==null){
   const {row}=evidence(a,r.candidate,r.link),k=JSON.stringify([r.link.experienceId,r.link.candidateId,r.link.contextId]);check(!links.has(k)&&row.tick<=tick);links.add(k);
  }
 }
 return true;
}
export function openAdaptation(previous,a,h,tick,options,offerId){
 const b=previous?cp(previous):{version:1,observer:a.observer,rows:[]};assertAdaptations(b,a,tick);check(a.observer===h.observer);
 if(b.rows.some(r=>r.tick===tick))return {book:b,adaptation:null};
 const local={observer:h.observer,rows:h.rows.filter(r=>r.observer===h.observer&&r.tick===tick)},prior={...a,rows:a.rows.filter(x=>x.tick<tick)};
 const candidates=recompositionCandidates(prior,local,tick,options).filter(c=>c.offerId===offerId);if(candidates.length!==1)return {book:b,adaptation:null};
 const candidate=candidates[0],r={id:'adaptation:'+tick,tick,history:cp(local),options:cp(options),candidate:cp(candidate),link:null};b.rows.push(r);assertAdaptations(b,a,tick);return {book:b,adaptation:cp(r)};
}
export function linkAdaptation(book,a,tick,id,link){
 assertAdaptations(book,a,tick);const b=cp(book),r=b.rows.find(r=>r.id===id);check(r&&link&&Object.keys(link).sort().join(',')==='candidateId,contextId,experienceId');
 evidence(a,r.candidate,link);if(r.link!==null){check(eq(r.link,link));return b;}r.link=cp(link);assertAdaptations(b,a,tick);return b;
}
export function adaptationReport(book,a,tick){
 assertAdaptations(book,a,tick);
 return book.rows.map(r=>{
  if(!r.link)return {id:r.id,tick:r.tick,candidate:cp(r.candidate),status:'awaiting-observed-experiment',result:null};
  const c=r.candidate,{row,result,digest}=evidence(a,c,r.link),old=source(a,c),previousDigest=old.contextDigests[old.report.contexts.findIndex(x=>x.id===c.contextId)];
  const sameContext=digest===previousDigest,sameObjective=eq(old.report.objectives,row.report.objectives);
  return {id:r.id,tick:r.tick,candidate:cp(c),link:cp(r.link),provenance:row.provenance,status:result.status,result:cp(result),sameContext,sameObjective,workDifferenceUJ:sameContext&&sameObjective&&result.status==='effective'&&c.originalOutcome==='effective'?result.workUJ-c.originalWorkUJ:null,interpretation:'later observed matching detached program; no inferred causal failure or universal improvement'};
 });
}
// Compare only alternatives effective for the same campaign/context/objectives.
export function observedCostFrontier(a,tick,experienceId,contextId){
 assertSynergia(a,a.observer,tick);const row=a.rows.find(r=>r.id===experienceId);if(!row)return [];
 const results=row.report.results.filter(r=>r.contextId===contextId&&r.status==='effective');
 return results.map(r=>({candidateId:r.candidateId,workUJ:r.workUJ,durationS:r.durationS,provenance:row.provenance,nonDominated:!results.some(q=>q.workUJ<=r.workUJ&&q.durationS<=r.durationS&&(q.workUJ<r.workUJ||q.durationS<r.durationS)),interpretation:'cost and duration only among alternatives meeting the same objective'}));
}

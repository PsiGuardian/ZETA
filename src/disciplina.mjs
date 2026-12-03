// DISCIPLINA: private journal of locally requested lessons and actual observed attempts.
import {observedSequences,compareImitation,imitationCandidates} from './imitatio.mjs';
import {lessonRequestEvent} from './magisterium.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('DISCIPLINA boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function assertDisciplina(a,i,tick){
 check(a?.version===1&&a.observer===i?.observer&&nat(tick)&&Array.isArray(a.rows));const ids=new Set(),models=new Map(observedSequences(i,tick).map(g=>[g.sequence,g]));let last=-1;
 for(const r of a.rows){
  const q=r.request;check(q?.learner===a.observer&&nat(q.tick)&&q.tick>=last&&q.tick<=tick&&!ids.has(q.id));lessonRequestEvent(q,q.teacher,q.tick+1);
  const g=models.get(q.model);check(g&&g.performerId===Number(q.teacher.split(':').at(-1))&&g.steps.at(-1).tick<q.tick);
  check(Array.isArray(r.demonstrations)&&new Set(r.demonstrations).size===r.demonstrations.length);let prior=q.tick+1;
  for(const id of r.demonstrations){
   const d=models.get(id);check(d&&d.performerId===g.performerId&&d.subject===q.subject&&d.steps[0].tick>prior&&d.length===g.length&&d.steps.every((s,k)=>['modality','operation','parameter','unit'].every(f=>s[f]===g.steps[k][f])));prior=d.steps.at(-1).tick;
  }
  ids.add(q.id);last=q.tick;
 }
 return true;
}
export function rememberLesson(previous,i,q,tick){
 const a=previous?cp(previous):{version:1,observer:i.observer,rows:[]};assertDisciplina(a,i,tick);check(q.tick===tick);
 const old=a.rows.find(r=>r.request.id===q.id);if(old){check(eq(old.request,q));return a;}
 a.rows.push({request:cp(q),demonstrations:[]});assertDisciplina(a,i,tick);return a;
}
export function observeLesson(a,i,requestId,sequence,tick){
 assertDisciplina(a,i,tick);const next=cp(a),r=next.rows.find(r=>r.request.id===requestId);check(r);
 if(r.demonstrations.includes(sequence))return next;
 check(!next.rows.some(r=>r.demonstrations.includes(sequence)));
 r.demonstrations.push(sequence);assertDisciplina(next,i,tick);return next;
}
export function disciplinaReport(a,i,tick){
 assertDisciplina(a,i,tick);const own=observedSequences(i,tick).filter(g=>g.performerId===Number(a.observer.split(':').at(-1))).sort((a,b)=>a.steps[0].tick-b.steps[0].tick||a.sequence.localeCompare(b.sequence));
 return a.rows.map(r=>({...cp(r),observed:r.demonstrations.map((model,index)=>{
  const nextModel=r.demonstrations[index+1],nextTick=nextModel?observedSequences(i,tick).find(g=>g.sequence===nextModel).steps[0].tick:Infinity;
  const attempts=own.flatMap(g=>{if(g.subject!==r.request.subject||g.steps.at(-1).tick>=nextTick)return [];try{return [compareImitation(i,tick,model,g.sequence)];}catch(e){if(!(e instanceof RangeError))throw e;return [];}});
  const recurring=attempts.length<2?[]:attempts[0].steps.flatMap((s,k)=>{const all=attempts.map(a=>a.steps[k].interval),lo=Math.max(...all.map(x=>x[0])),hi=Math.min(...all.map(x=>x[1]));return lo<=hi&&(lo>0||hi<0)?[{index:k,unit:s.unit,interval:[lo,hi],samples:all.length}]:[];});
  return {model,attempts,recurring};
 }),interpretation:'local request and later witnessed compatible demonstrations; no evidence of consent or causality from temporal association alone'}));
}
export function correctionProposal(a,i,h,tick,requestId,phys,{willingness,draw,busy=false,controlled=false}={}){
 check(a?.observer===h?.observer&&Number.isFinite(willingness)&&willingness>=0&&willingness<=1&&Number.isFinite(draw)&&draw>=0&&draw<1&&typeof busy==='boolean'&&typeof controlled==='boolean');
 if(busy||controlled||!Number.isFinite(phys?.energy)||nativeExperimentalGoal({energy:phys.energy,vita:phys}).deficit>65||draw>=willingness)return null;
 const r=disciplinaReport(a,i,tick).find(r=>r.request.id===requestId),last=r?.observed.at(-1);
 if(!last||!last.recurring.length)return null;
 const proposal=imitationCandidates(i,h,tick).find(c=>c.model===last.model&&c.subject===r.request.subject);
 return proposal?{...cp(proposal),recurring:cp(last.recurring),requestId,executionAuthorized:false}:null;
}

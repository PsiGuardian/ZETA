// PERITIA: repeatability, observed effectiveness and preference are independent.
import {explorationReport,parameterEvidence} from './exploratio.mjs';
import {disciplinaReport} from './disciplina.mjs';
import {behavioralPreferences} from './praeferentia.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('PERITIA boundary');},finite=Number.isFinite;
const key=p=>JSON.stringify([p.subject,p.steps.map(s=>[s.operation,s.parameter,s.unit,s.value])]);
export function repeatability(a,i,tick){
 return disciplinaReport(a,i,tick).flatMap(r=>r.observed.map(o=>({requestId:r.request.id,model:o.model,attempts:o.attempts.length,steps:o.attempts.length<2?[]:o.attempts[0].steps.map((s,k)=>{
 const values=o.attempts.map(t=>t.steps[k]),lo=Math.max(...values.map(t=>t.interval[0])),hi=Math.min(...values.map(t=>t.interval[1]));
 return {index:k,unit:s.unit,commonDeviation:lo<=hi?[lo,hi]:null,observedSpread:Math.max(...values.map(t=>t.realization))-Math.min(...values.map(t=>t.realization)),functionalError:null};
 }),interpretation:'repeatability of measured values only; similarity to a model is not effectiveness'})));
}
export function practiceEvidence(a,tick,{subject,metric,unit,direction,threshold}){
 check(typeof subject==='string'&&typeof metric==='string'&&typeof unit==='string'&&['increase','decrease'].includes(direction)&&finite(threshold)&&threshold>=0);
 const groups=new Map(),prefs=new Map(behavioralPreferences(a,tick).map(p=>[p.key,p]));
 for(const r of explorationReport(a,tick)){
  if(r.proposal.subject!==subject||!r.outcome||r.outcome.metric!==metric||r.outcome.unit!==unit)continue;
  const k=key(r.proposal),g=groups.get(k)??{key:k,proposal:cp(r.proposal),samples:[],effective:0,unmet:0,uncertain:0};
  const interval=direction==='increase'?r.outcome.interval:[-r.outcome.interval[1],-r.outcome.interval[0]];
  const status=interval[0]>=threshold?'effective':interval[1]<threshold?'unmet':'uncertain';
  g[status]++;g.samples.push({trialId:r.id,tick:r.outcome.tick,interval:cp(interval),status});groups.set(k,g);
 }
 return [...groups.values()].map(g=>({...g,observedReproducibleEffect:g.effective>=2&&g.unmet===0&&g.uncertain===0,preference:prefs.get(g.key)?.disposition??'undetermined',scope:'exact subject, operations, parameters and measured objective; no transfer inferred'}));
}
export function reusablePractices(a,h,tick,goal){
 check(a?.observer===h?.observer&&Array.isArray(h.rows)&&h.rows.length<=4096);
 return practiceEvidence(a,tick,goal).filter(g=>g.observedReproducibleEffect&&g.preference!=='avoid').flatMap(g=>{
 const evidence=[];
 for(const s of g.proposal.steps){
  const rows=h.rows.filter(r=>r.observer===a.observer&&r.tick===tick&&r.subject===g.proposal.subject&&r.kind==='affordance:'+s.operation).map(parameterEvidence).filter(Boolean);
  if(rows.length!==1||rows[0].parameter!==s.parameter||rows[0].unit!==s.unit||s.value<rows[0].min||s.value>rows[0].max)return [];
  evidence.push(rows[0].id);
 }
 return [{proposal:cp(g.proposal),goal:cp(goal),trialIds:g.samples.map(s=>s.trialId),accessEvidence:evidence,preference:g.preference,status:'practice-hypothesis',executionAuthorized:false}];
 });
}

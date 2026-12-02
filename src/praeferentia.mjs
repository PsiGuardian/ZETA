// PRAEFERENTIA A: learned observer-local disposition from attested voluntary
// choices after observed trials. No pleasure oracle, global taste or reward catalogue.
import {explorationReport,explorationCandidates,registerExplorationCandidate} from './exploratio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('PRAEFERENTIA boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const order=(a,b)=>a<b?-1:a>b?1:0;
const copy=structuredClone;
const exact=p=>JSON.stringify([p.subject,p.steps.map(s=>[s.operation,s.parameter,s.unit,s.value])]);
const family=p=>JSON.stringify([p.subject,p.steps.map(s=>[s.operation,s.parameter,s.unit])]);
export const PREFERENCE_WINDOW=8,HABITUATION_WINDOW=16;
// Appraisals are separate observations, not computed from delta, metric labels
// or utility to survival. Vital-context choices are reported but not scored.
export function behavioralPreferences(archive,tick){
 const groups=new Map();
 for(const r of explorationReport(archive,tick)){
  if(!r.appraisal)continue;
  const k=exact(r.proposal),g=groups.get(k)??{key:k,family:family(r.proposal),proposal:copy(r.proposal),choices:[],vitalChoices:0};groups.set(k,g);
  if(r.appraisal.context==='vital'){g.vitalChoices++;continue;}
  g.choices.push({trialId:r.id,tick:r.appraisal.tick,choice:r.appraisal.choice});
 }
 return [...groups.values()].sort((a,b)=>order(a.key,b.key)).map(g=>{
  const choices=g.choices.sort((a,b)=>a.tick-b.tick||order(a.trialId,b.trialId)).slice(-PREFERENCE_WINDOW);
  const renew=choices.filter(x=>x.choice==='renew').length,avoid=choices.filter(x=>x.choice==='avoid').length;
  const score=choices.length?(renew-avoid)/choices.length:null;
  return {...g,choices,renew,avoid,indifferent:choices.length-renew-avoid,sampleSize:choices.length,score,disposition:renew>=2&&renew>avoid?'prefer':avoid>=2&&avoid>renew?'avoid':'undetermined'};
 });
}
// Repeated observed discretionary choices in a recent window reduce the
// priority of the exact variant, not its stored preference. Unknown variants
// are eligible for curiosity; a family is not automatically liked.
export function preferenceCandidates(archive,history,tick){
 check(archive?.observer===history?.observer&&nat(tick));
 const prefs=new Map(behavioralPreferences(archive,tick).map(p=>[p.key,p]));
 const report=explorationReport(archive,tick),tried=new Set(report.map(r=>exact(r.proposal)));
 const recent=new Map(),likedFamilies=new Set([...prefs.values()].filter(p=>p.disposition==='prefer').map(p=>p.family));
 for(const r of report){if(r.appraisal?.context!=='discretionary'||r.appraisal.tick<=tick-HABITUATION_WINDOW)continue;const k=exact(r.proposal);recent.set(k,(recent.get(k)??0)+1);}
 return explorationCandidates(archive,history,tick).map(proposal=>{
  const k=exact(proposal),p=prefs.get(k),repetitions=recent.get(k)??0;
  const disposition=p?.disposition??'undetermined',score=p?.score??null;
  const priority=disposition==='prefer'?score/(1+repetitions):0;
  return {proposal,disposition,score,priority,repetitions,novel:!tried.has(k),relatedToPreference:likedFamilies.has(family(proposal))};
 });
}
// Candidate for a freely chosen probe; eligibility never grants execution.
export function choosePreferredActivity(archive,history,tick,physiology,{busy=false,controlled=false,curiosity,draw}={}){
 check(typeof busy==='boolean'&&typeof controlled==='boolean'&&Number.isFinite(curiosity)&&curiosity>=0&&curiosity<=1&&Number.isFinite(draw)&&draw>=0&&draw<1);
 if(busy||controlled||!Number.isFinite(physiology?.energy)||nativeExperimentalGoal({energy:physiology.energy,vita:physiology}).deficit>65)return null;
 const candidates=preferenceCandidates(archive,history,tick),novel=candidates.filter(c=>c.novel).sort((a,b)=>Number(b.relatedToPreference)-Number(a.relatedToPreference)||order(exact(a.proposal),exact(b.proposal)));
 const liked=candidates.filter(c=>c.disposition==='prefer').sort((a,b)=>b.priority-a.priority||order(exact(a.proposal),exact(b.proposal)));
 // Unknown does not mean disliked; no repeated activity without observed support.
 const best=draw<curiosity&&novel.length?novel[0]:liked[0];
 return best?{proposal:copy(best.proposal),motivation:best.novel?'novelty':'acquired-preference'}:null;
}
export function openPreferredActivity(archive,history,tick,physiology,options){
 const selection=choosePreferredActivity(archive,history,tick,physiology,options);
 if(!selection)return {archive:copy(archive),trial:null,motivation:null};
 const next=registerExplorationCandidate(archive,history,tick,selection.proposal);
 return {...next,motivation:next.trial?selection.motivation:null};
}

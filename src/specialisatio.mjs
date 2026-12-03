// SPECIALISATIO: local, reversible patterns of experience; no profession registry.
import {practiceEvidence,reusablePractices} from './peritia.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('SPECIALISATIO boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0;
const signature=g=>JSON.stringify([g.subject,g.metric,g.unit,g.direction,g.threshold]);
export function specialisationReport(a,h,tick,goals,{window=64,minSamples=3}={}){
 check(a?.observer===h?.observer&&nat(tick)&&nat(window)&&window>=1&&window<=4096&&nat(minSamples)&&minSamples>=2&&minSamples<=64&&Array.isArray(goals)&&goals.length<=32&&new Set(goals.map(signature)).size===goals.length);
 const out=[];
 for(const goal of goals){
  const reusable=new Map(reusablePractices(a,h,tick,goal).map(x=>[JSON.stringify(x.proposal.steps.map(s=>[s.operation,s.parameter,s.unit,s.value])),x]));
  for(const g of practiceEvidence(a,tick,goal)){
   const recent=g.samples.filter(s=>s.tick>tick-window&&s.tick<=tick),effective=recent.filter(s=>s.status==='effective').length,unmet=recent.filter(s=>s.status==='unmet').length,uncertain=recent.length-effective-unmet;
   const candidate=reusable.get(JSON.stringify(g.proposal.steps.map(s=>[s.operation,s.parameter,s.unit,s.value])))??null;
   const supported=recent.length>=minSamples&&effective===recent.length;
   out.push({goal:cp(goal),key:g.key,proposal:cp(g.proposal),recentSamples:cp(recent),lifetimeSamples:g.samples.length,effective,unmet,uncertain,preference:g.preference,workUJ:null,currentCandidate:candidate,status:g.preference==='avoid'?'avoided':!recent.length?'inactive':!supported?'developing':!candidate?'unavailable-or-contrary-evidence':'recurrent-capability',interpretation:'local exact-objective evidence; inactivity is not loss of competence'});
  }
 }
 return out;
}
// Independent willingness and native state gate; no mandatory occupation.
export function chooseSpecialisation(a,h,tick,goal,phys,{willingness,draw,busy=false,controlled=false,window=64,minSamples=3}={}){
 check(Number.isFinite(willingness)&&willingness>=0&&willingness<=1&&Number.isFinite(draw)&&draw>=0&&draw<1&&typeof busy==='boolean'&&typeof controlled==='boolean');
 if(busy||controlled||!Number.isFinite(phys?.energy)||nativeExperimentalGoal({energy:phys.energy,vita:phys}).deficit>65||draw>=willingness)return null;
 const rows=specialisationReport(a,h,tick,[goal],{window,minSamples}).filter(r=>r.status==='recurrent-capability');
 // Within a single explicit goal only. Unknown work stays unknown.
 const rank=r=>r.preference==='prefer'?1:0;
 rows.sort((a,b)=>rank(b)-rank(a)||b.effective-a.effective||a.key.localeCompare(b.key));
 if(!rows.length)return null;
 const best=rows.filter(r=>rank(r)===rank(rows[0])&&r.effective===rows[0].effective),r=best[Math.min(best.length-1,Math.floor(draw/willingness*best.length))];
 return {...cp(r.currentCandidate),recentSamples:r.recentSamples.map(s=>s.trialId),workUJ:null,executionAuthorized:false};
}

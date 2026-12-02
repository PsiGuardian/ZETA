// METACOGNITIO: evaluate personal evidence and frozen predictions, not hidden truth.
import {forecasts,validateForecastTrials,onlineForecastAudit} from './praevisio.mjs';
import {ConceptMemory} from './abstractio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('METACOGNITIO invalid input');};
const cmp=(a,b)=>a<b?-1:a>b?1:0;
export function assessKnowledge(history,goal,{tick,operations,trials=[]}={}){
 const validated=validateForecastTrials(trials,4096,tick),book=new ConceptMemory(history.observer,goal);book.learn(history);
 const concepts=book.concepts(),predictions=forecasts(history,goal,{tick,operations});
 return predictions.map(p=>{
  const own=validated.filter(r=>r.operation===p.operation&&r.metric===goal.metric&&goal.unit==='native-vital-point'&&(goal.minimum??0)===0&&(goal.direction??1)===1);
  const recent=own.filter(r=>r.observed!==null).slice(-16),audit=onlineForecastAudit(recent);
  const conflicts=concepts.filter(c=>c.operation===p.operation&&c.status==='contested').flatMap(c=>c.counterexamples);
  const errors=recent.filter(r=>Math.abs(r.probability-r.observed)>=.75).map(r=>({tick:r.tick,prediction:r.probability,observed:r.observed}));
  const insufficient=p.effectiveWeight<2||p.effectiveSampleSize<2||recent.length<3;
  const unreliable=conflicts.length>0||(recent.length>=3&&audit.meanBrier>.25);
  return {...p,status:unreliable?'contested':insufficient?'insufficient':'supported',conflicts,errors,scored:recent.length,meanBrier:audit.meanBrier,modelPolicy:unreliable?'recheck':insufficient?'collect-evidence':'retain-provisionally'};
 });
}
// Only bounded preferences. A knowledge deficit is not permission to override native eligibility.
export function metacognitivePreference(history,agent,{tick,eligible,trials=[],draw}={}){
 check(Number.isFinite(draw)&&draw>=0&&draw<1&&Number.isFinite(agent.curiosity)&&agent.curiosity>=0&&agent.curiosity<=1);
 const goal=nativeExperimentalGoal(agent);
 if(agent.energy<35||goal.deficit>65)return {mode:'vital',operation:null,bias:0};
 const rows=assessKnowledge(history,goal,{tick,operations:eligible,trials});
 // Avoid preferentially repeating known harmful actions. Unknown risk is not zero risk.
 const safe=r=>r.expectedLoss!==null&&r.expectedLoss<=1&&r.expectedSignedDelta>=0;
 const contested=rows.filter(r=>r.status==='contested'&&safe(r)).sort((a,b)=>b.conflicts.length-a.conflicts.length||cmp(a.operation,b.operation));
 const supported=rows.filter(r=>r.status==='supported'&&safe(r)&&r.expectedSignedDelta>0&&r.probability>.5).sort((a,b)=>b.expectedSignedDelta-a.expectedSignedDelta||cmp(a.operation,b.operation));
 const uncertain=rows.filter(r=>r.status==='insufficient'&&(r.expectedLoss===null||safe(r))).sort((a,b)=>a.effectiveWeight-b.effectiveWeight||cmp(a.operation,b.operation));
 let chosen,mode;
 if(draw<agent.curiosity&&contested.length){chosen=contested[0];mode='verify';}
 else if(draw<agent.curiosity&&uncertain.length){chosen=uncertain[0];mode='explore';}
 else if(supported.length){chosen=supported[0];mode='exploit';}
 else return {mode:'defer',operation:null,bias:0};
 return {mode,operation:chosen.operation,bias:mode==='exploit'?.16:.08,goal,evidence:chosen.evidence,modelPolicy:chosen.modelPolicy};
}

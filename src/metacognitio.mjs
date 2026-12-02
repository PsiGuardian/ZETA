// METACOGNITIO: evaluate personal evidence and frozen predictions, not hidden truth.
import {forecasts,forecastAudit,validateForecastTrials,onlineForecastAudit,NATIVE_FORECAST_OPERATIONS} from './praevisio.mjs';
import {ConceptMemory} from './abstractio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('METACOGNITIO invalid input');};
const cmp=(a,b)=>a<b?-1:a>b?1:0;
// Compare fixed candidate time scales on exactly the same completed personal episodes.
// This is retrospective prequential model selection, not an independent held-out score.
export function reviseModels(history,goal,{tick,operations}={}){
 check(Number.isSafeInteger(tick)&&tick>=0&&Array.isArray(operations)&&operations.length<=256&&history?.rows?.every(r=>r.tick<=tick));
 const models=[8,32,128].map(halfLife=>({halfLife,trials:forecastAudit(history,goal,{halfLife}).trials}));
 return operations.map(operation=>{
  const scored=models.map(m=>{const rows=m.trials.filter(r=>r.operation===operation).slice(-16);return {halfLife:m.halfLife,count:rows.length,meanBrier:rows.length?rows.reduce((s,r)=>s+r.brier,0)/rows.length:null};});
  const baseline=scored[1],ranked=[...scored].sort((a,b)=>(a.meanBrier??Infinity)-(b.meanBrier??Infinity)||Math.abs(a.halfLife-32)-Math.abs(b.halfLife-32)||a.halfLife-b.halfLife),best=ranked[0];
  const revised=baseline.count>=8&&best.halfLife!==32&&baseline.meanBrier-best.meanBrier>=.015;
  return {operation,halfLife:revised?best.halfLife:32,revised,comparison:scored,assessment:'retrospective-prequential'};
 });
}
export function assessKnowledge(history,goal,{tick,operations,trials=[]}={}){
 const validated=validateForecastTrials(trials,4096,tick),book=new ConceptMemory(history.observer,goal);book.learn(history);
 const concepts=book.concepts(),models=reviseModels(history,goal,{tick,operations});
 const predictions=models.map(m=>({...forecasts(history,goal,{tick,operations:[m.operation],halfLife:m.halfLife})[0],model:m}));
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
 return {mode,operation:chosen.operation,bias:mode==='exploit' ? .16 : .08,goal,evidence:chosen.evidence,modelPolicy:chosen.modelPolicy};
}

// Freeze the selected model's prediction before the native action. Old snapshots remain valid.
export function prepareMetacognitiveForecast(history,physiology,tick){
 const goal=nativeExperimentalGoal({energy:physiology.energy,vita:physiology});
 const models=reviseModels(history,goal,{tick,operations:NATIVE_FORECAST_OPERATIONS});
 return {tick,metric:goal.metric,initial:Math.round(physiology[goal.metric]),forecasts:models.map(m=>{
  const p=forecasts(history,goal,{tick,operations:[m.operation],halfLife:m.halfLife})[0];
  return {operation:p.operation,probability:p.probability,expectedSignedDelta:p.expectedSignedDelta,evidence:p.evidence,modelHalfLife:m.halfLife};
 })};
}

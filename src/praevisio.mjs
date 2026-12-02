// PRAEVISIO: empirical one-step predictions from personal, admitted observations.
// A forecast is not a physical result or an identified causal effect.
import {associations} from './associatio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('PRAEVISIO invalid input');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const order=(a,b)=>a<b?-1:a>b?1:0;
function settings(o={}){const {halfLife=32,maxLag=32}=o;check(nat(halfLife)&&halfLife>0&&nat(maxLag)&&maxLag>0);return {halfLife,maxLag};}
function personal(history,goal,options){
 const {maxLag}=settings(options);
 return associations(history,{...goal,maxLag}).flatMap(a=>a.episodes.filter(e=>e.mode==='self'&&e.result!=='ambiguous').map(e=>({...e,operation:a.operation}))).sort((a,b)=>a.outcomeTick-b.outcomeTick||order(a.outcomeId,b.outcomeId));
}
function estimate(rows,t,halfLife,operation){
 const data=rows.filter(e=>e.operation===operation&&e.outcomeTick<=t);
 let w=0,w2=0,positive=0,mean=0,second=0,gain=0,loss=0,harmWeight=0;
 for(const e of data){const q=2**(-(t-e.outcomeTick)/halfLife);w+=q;w2+=q*q;positive+=q*Number(e.result==='positive');mean+=q*e.delta;second+=q*e.delta*e.delta;gain+=q*Math.max(0,e.delta);loss+=q*Math.max(0,-e.delta);harmWeight+=q*Number(e.delta<0);}
 check([w,w2,mean,second,gain,loss,harmWeight].every(Number.isFinite));
 return {operation,asOfTick:t,count:data.length,effectiveWeight:w,effectiveSampleSize:w2?w*w/w2:0,probability:(1+positive)/(2+w),expectedSignedDelta:w?mean/w:null,expectedGain:w?gain/w:null,expectedLoss:w?loss/w:null,observedLossFrequency:w?harmWeight/w:null,spread:w?Math.sqrt(Math.max(0,second/w-(mean/w)**2)):null,evidence:data.map(e=>e.outcomeId),assumption:'recency-weighted observational association'};
}
export function forecasts(history,goal,{tick,operations,...options}={}){
 check(nat(tick)&&Array.isArray(operations)&&operations.length<=256&&Array.from(operations).every(token)&&new Set(operations).size===operations.length);
 const {halfLife}=settings(options),rows=personal(history,goal,options);
 return operations.map(op=>estimate(rows,tick,halfLife,op));
}
// Strict prequential evaluation: only outcomes available before an action can inform its forecast.
// Equal-tick outcomes are conservatively excluded because intra-tick order is not known.
export function forecastAudit(history,goal,options={}){
 const {halfLife}=settings(options),rows=personal(history,goal,options);
 const trials=rows.map(e=>{const f=estimate(rows.filter(r=>r.outcomeTick<e.actionTick),e.actionTick,halfLife,e.operation),y=Number(e.result==='positive'),p=f.probability;return {operation:e.operation,outcomeId:e.outcomeId,actionTick:e.actionTick,outcomeTick:e.outcomeTick,prediction:p,observed:y,brier:(p-y)**2,logLoss:-Math.log(y?p:1-p),baselineBrier:.25,evidence:f.evidence};});
 const n=trials.length,avg=k=>n?trials.reduce((s,r)=>s+r[k],0)/n:null;
 const calibration=Array.from({length:5},(_,i)=>{const a=trials.filter(r=>Math.min(4,Math.floor(r.prediction*5))===i);return {lower:i/5,upper:(i+1)/5,count:a.length,meanPrediction:a.length?a.reduce((s,r)=>s+r.prediction,0)/a.length:null,observedFrequency:a.length?a.reduce((s,r)=>s+r.observed,0)/a.length:null};});
 return {count:n,meanBrier:avg('brier'),meanLogLoss:avg('logLoss'),baselineBrier:avg('baselineBrier'),calibration,trials};
}
export function nativeForecastPreference(history,agent,{tick,eligible}={}){
 const goal=nativeExperimentalGoal(agent);
 if(agent.energy<35||goal.deficit>65)return null;
 const rows=forecasts(history,goal,{tick,operations:eligible});
 // Conservative shrinkage: no preference for unseen actions; no claim of calibrated risk.
 const ranked=rows.filter(r=>r.effectiveWeight>=2&&r.expectedSignedDelta>0&&r.probability>.5).sort((a,b)=>b.probability-a.probability||order(a.operation,b.operation));
 const best=ranked[0];return best?{...best,goal,bias:Math.min(.2,.4*(best.probability-.5))}:null;
}

// Frozen before-action forecasts and actual one-step self measurements. Private, bounded journal.
export const NATIVE_FORECAST_OPERATIONS=Object.freeze(['forage','explore','experiment','rest']);
export function prepareNativeForecast(history,physiology,tick){
 const goal=nativeExperimentalGoal({energy:physiology.energy,vita:physiology});
 const initial=Math.round(physiology[goal.metric]);
 return {tick,metric:goal.metric,initial,forecasts:forecasts(history,goal,{tick,operations:NATIVE_FORECAST_OPERATIONS}).map(r=>({operation:r.operation,probability:r.probability,expectedSignedDelta:r.expectedSignedDelta,evidence:[...r.evidence]}))};
}
function checkedTrial(r){
 check(r&&nat(r.tick)&&nat(r.outcomeTick)&&r.outcomeTick===r.tick+1&&['energy','hydration','rest','satiety'].includes(r.metric)&&NATIVE_FORECAST_OPERATIONS.includes(r.operation)&&Number.isFinite(r.probability)&&r.probability>0&&r.probability<1&&(r.expectedSignedDelta===null||Number.isFinite(r.expectedSignedDelta))&&[r.initial,r.final].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=100)&&Array.isArray(r.evidence)&&r.evidence.length<=4096&&Array.from(r.evidence).every(token)&&new Set(r.evidence).size===r.evidence.length);
 check(r.modelHalfLife===undefined||[8,32,128].includes(r.modelHalfLife));
 const delta=r.final-r.initial;const observed=delta>1?1:delta<=-1?0:null;
 return {tick:r.tick,outcomeTick:r.outcomeTick,metric:r.metric,operation:r.operation,probability:r.probability,expectedSignedDelta:r.expectedSignedDelta,initial:r.initial,final:r.final,evidence:[...r.evidence],observed,...(r.modelHalfLife===undefined?{}:{modelHalfLife:r.modelHalfLife})};
}
export function settleNativeForecast(prepared,operation,physiology,tick){
 const f=prepared.forecasts.find(r=>r.operation===operation);
 if(!f||!Number.isFinite(physiology[prepared.metric]))return null;
 return checkedTrial({tick:prepared.tick,outcomeTick:tick,metric:prepared.metric,initial:prepared.initial,final:Math.round(physiology[prepared.metric]),...f});
}
export function validateForecastTrials(rows,limit,tick){
 check(Array.isArray(rows)&&rows.length<=limit&&nat(tick));let last=-1;
 return Array.from(rows,r=>{const x=checkedTrial(r);check(x.tick>last&&x.outcomeTick<=tick&&x.observed===r.observed);last=x.tick;return x;});
}
export function onlineForecastAudit(rows){
 const scored=rows.filter(r=>r.observed!==null),n=scored.length;
 return {count:rows.length,scored:n,ambiguous:rows.length-n,meanBrier:n?scored.reduce((s,r)=>s+(r.probability-r.observed)**2,0)/n:null,baselineBrier:n ? .25 : null,meanLogLoss:n?scored.reduce((s,r)=>s-Math.log(r.observed?r.probability:1-r.probability),0)/n:null,calibration:Array.from({length:5},(_,i)=>{const a=scored.filter(r=>Math.min(4,Math.floor(r.probability*5))===i);return {lower:i/5,upper:(i+1)/5,count:a.length,meanPrediction:a.length?a.reduce((s,r)=>s+r.probability,0)/a.length:null,observedFrequency:a.length?a.reduce((s,r)=>s+r.observed,0)/a.length:null};}),trials:structuredClone(rows)};
}

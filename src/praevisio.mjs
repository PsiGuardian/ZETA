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
 let w=0,w2=0,positive=0,mean=0,second=0;
 for(const e of data){const q=2**(-(t-e.outcomeTick)/halfLife);w+=q;w2+=q*q;positive+=q*Number(e.result==='positive');mean+=q*e.delta;second+=q*e.delta*e.delta;}
 check([w,w2,mean,second].every(Number.isFinite));
 return {operation,asOfTick:t,count:data.length,effectiveWeight:w,effectiveSampleSize:w2?w*w/w2:0,probability:(1+positive)/(2+w),expectedSignedDelta:w?mean/w:null,spread:w?Math.sqrt(Math.max(0,second/w-(mean/w)**2)):null,evidence:data.map(e=>e.outcomeId),assumption:'recency-weighted observational association'};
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

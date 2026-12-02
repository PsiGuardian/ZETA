// Generic experimental reasoning. Outcomes are admitted PERCEPTIO evidence, never predictions.
import {associations} from './associatio.mjs';
import {informationGain,posterior,predictive} from './cognition.js';
const check=b=>{if(!b)throw RangeError('EXPERIMENTUM invalid input');};
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const cost=x=>Number.isFinite(x)&&x>=0;
const order=(a,b)=>a<b?-1:a>b?1:0;
const likelihood=[.2,.5,.8];
// The null and alternatives are explicit model assumptions, not discovered physical laws.
export function experimentalBeliefs(history,goal){
 return associations(history,goal).map(a=>{
  const evidence=a.episodes.filter(e=>e.mode==='self'&&e.result!=='ambiguous').sort((x,y)=>x.outcomeTick-y.outcomeTick||order(x.outcomeId,y.outcomeId));
  let p=[1/3,1/3,1/3];
  for(const e of evidence)p=posterior(p,likelihood,e.result==='positive');
  return {operation:a.operation,models:['low-success','neutral','high-success'].map((name,i)=>({name,probability:p[i],successLikelihood:likelihood[i]})),prediction:predictive(p,likelihood),informationGainBits:informationGain(p,likelihood),selfEvidence:evidence.map(e=>e.outcomeId),witnessCount:a.witness.positive+a.witness.negative+a.witness.ambiguous,ambiguousCount:a.self.ambiguous,assumption:'stationary-independent-binary-outcomes'};
 });
}
// Explicit resource budget and admissibility from native decision/physical ports.
// A candidate can be novel; unseen operations retain the uninformative model prior.
export function planProbe(history,goal,{candidates,budget,informationValue=1,minimumNet=0}={}){
 check(Array.isArray(candidates)&&candidates.length<=256&&cost(budget)&&cost(informationValue)&&cost(minimumNet));
 const rows=new Map(experimentalBeliefs(history,goal).map(r=>[r.operation,r])),seen=new Set(),evaluations=[];
 for(const c of candidates){
  check(c&&token(c.id)&&token(c.operation)&&!seen.has(c.id)&&cost(c.cost)&&typeof c.admissible==='boolean');seen.add(c.id);
  if(!c.admissible||c.cost>budget)continue;
  const r=rows.get(c.operation),p=r?r.models.map(m=>m.probability):[1/3,1/3,1/3];
  const gain=informationGain(p,likelihood),net=informationValue*gain-c.cost;check(Number.isFinite(net));
  evaluations.push({id:c.id,operation:c.operation,kind:'experiment-intent',prediction:predictive(p,likelihood),informationGainBits:gain,cost:c.cost,net,evidence:r?.selfEvidence??[]});
 }
 evaluations.sort((a,b)=>b.net-a.net||order(a.id,b.id));
 return {proposal:evaluations[0]?.net>minimumNet?evaluations[0]:null,evaluations};
}
// A contrast is only a comparison of separate, disjoint personal observations.
// Contexts are explicit measured intervals, not a causal oracle.
export function compareContexts(history,goal,left,right){
 const a=experimentalBeliefs(history,{...goal,context:left}),b=experimentalBeliefs(history,{...goal,context:right});
 const other=new Map(b.map(r=>[r.operation,r]));
 return a.flatMap(x=>{const y=other.get(x.operation);if(!y||!x.selfEvidence.length||!y.selfEvidence.length||x.selfEvidence.some(id=>y.selfEvidence.includes(id)))return [];return [{operation:x.operation,left:x,right:y,predictionDifference:y.prediction-x.prediction,causalStatus:'unproven'}];});
}

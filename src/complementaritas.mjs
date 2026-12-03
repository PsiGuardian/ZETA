// COMPLEMENTARITAS: local repeated peer performances and voluntary contribution expressions.
import {observedSequences} from './imitatio.mjs';
import {chooseSpecialisation} from './specialisatio.mjs';
import {contributionExpressionEvent,proposeParticipation} from './participatio.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('COMPLEMENTARITAS boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0;
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
export function specialisationContribution(a,i,h,tick,goal,window,phys,policy){
 check(a?.observer===i?.observer&&a.observer===h?.observer&&identity(a.observer));
 const choice=chooseSpecialisation(a,h,tick,goal,phys,policy);if(!choice||choice.proposal.steps.length!==1)return null;
 const s=choice.proposal.steps[0],own=Number(identity(a.observer)[2]);
 const witnessed=observedSequences(i,tick).filter(g=>g.performerId===own&&g.subject===choice.proposal.subject&&g.length===1&&g.steps[0].tick<tick&&['operation','parameter','unit','value'].every(k=>g.steps[0][k]===s[k]));
 if(!witnessed.length)return null;
 const modalities=new Set(witnessed.map(g=>g.steps[0].modality));if(modalities.size!==1)return null;
 const x={actor:a.observer,tick,subject:choice.proposal.subject,modality:witnessed[0].steps[0].modality,operation:s.operation,parameter:s.parameter,unit:s.unit,value:s.value,earliest:window.earliest,latest:window.latest};
 contributionExpressionEvent(x,a.observer);return x;
}
export function localComplementarity(i,h,tick,phys,policy,{window=64,minObservations=2}={}){
 check(i?.observer===h?.observer&&identity(i.observer)&&nat(window)&&window>=1&&window<=4096&&nat(minObservations)&&minObservations>=2&&minObservations<=64);
 const proposal=proposeParticipation(h,tick,phys,policy);if(!proposal)return null;
 const models=observedSequences(i,tick),supported=[],contributions=[];
 for(const x of proposal.contributions){
  const n=Number(identity(x.actor)[2]),matches=models.filter(g=>g.performerId===n&&g.subject===x.subject&&g.length===1&&g.steps[0].tick<tick&&g.steps[0].tick>tick-window&&['modality','operation','parameter','unit','value'].every(k=>g.steps[0][k]===x[k]));
  if(x.actor===i.observer||matches.length>=minObservations){contributions.push(x);supported.push({actor:x.actor,operation:x.operation,sequences:matches.map(g=>g.sequence),observations:matches.length});}
 }
 if(contributions.length<2)return null;
 // Recalculate the common interval when unsupported expressions are excluded.
 const earliest=Math.max(...contributions.map(x=>x.earliest)),latest=Math.min(...contributions.map(x=>x.latest));
 return {proposal:{...cp(proposal),earliest,latest,contributions:cp(contributions)},supported,interpretation:'compatible distinct contributions and witnessed repeatability, not verified efficacy, consent or execution'};
}

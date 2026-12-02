// PAIDEIA: private acquisition milestones at actual native developmental samples.
import {observedSequences,compareImitation} from './imitatio.mjs';
import {traditionReconstruction,demonstrationProposal} from './traditio-activitas.mjs';
const check=b=>{if(!b)throw RangeError('PAIDEIA boundary');};
const cp=structuredClone,nat=x=>Number.isSafeInteger(x)&&x>=0,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function stage(r,observer,tick){
 check(r?.id===observer&&r.kind==='human'&&nat(r.bornTick)&&r.bornTick<=tick&&nat(r.ageTicks)&&typeof r.stage==='string'&&Number.isFinite(r.growth)&&r.growth>0);
 return {tick,bornTick:r.bornTick,ageTicks:r.ageTicks,stage:r.stage,growth:r.growth};
}
export function assertPaideia(a,imitation,tick){
 check(a?.version===1&&a.observer===imitation?.observer&&nat(tick)&&Array.isArray(a.acquisitions));
 const models=new Map(observedSequences(imitation,tick).map(g=>[g.sequence,g])),self=Number(a.observer.split(':').at(-1)),seen=new Set();let last=-1;
 for(const r of a.acquisitions){
  const g=models.get(r.sequence),s=r.development;
  check(g&&g.performerId!==self&&g.performerId===r.performerId&&!seen.has(r.sequence)&&nat(s?.tick)&&s.tick>=last&&s.tick<=tick&&s.tick===g.steps.at(-1).tick&&nat(s.bornTick)&&s.bornTick<=g.steps[0].tick&&nat(s.ageTicks)&&typeof s.stage==='string'&&Number.isFinite(s.growth)&&s.growth>0&&eq(r.evidence,g.steps.map(x=>x.evidenceId)));
  seen.add(r.sequence);last=s.tick;
 }
 return true;
}
export function updatePaideia(previous,imitation,organism,tick){
 const a=previous?cp(previous):{version:1,observer:imitation.observer,acquisitions:[]};assertPaideia(a,imitation,tick);
 const s=stage(organism,a.observer,tick),self=Number(a.observer.split(':').at(-1));
 for(const g of observedSequences(imitation,tick))if(g.performerId!==self&&g.steps.at(-1).tick===tick&&g.steps[0].tick>=s.bornTick&&!a.acquisitions.some(r=>r.sequence===g.sequence))a.acquisitions.push({sequence:g.sequence,performerId:g.performerId,development:cp(s),evidence:g.steps.map(x=>x.evidenceId)});
 assertPaideia(a,imitation,tick);return a;
}
export function paideiaReport(a,imitation,tick){
 assertPaideia(a,imitation,tick);const self=Number(a.observer.split(':').at(-1)),own=observedSequences(imitation,tick).filter(g=>g.performerId===self);
 return a.acquisitions.map(r=>({...cp(r),realizations:own.flatMap(g=>{
  if(g.steps[0].tick<=r.development.tick)return [];
  try{return [compareImitation(imitation,tick,r.sequence,g.sequence)];}catch(e){if(!(e instanceof RangeError))throw e;return [];}
 }),interpretation:'personal observation and compatible later performance, not inherited knowledge or proven instruction'}));
}
export function paideiaReconstruction(a,imitation,h,tick,model,phys,policy){
 assertPaideia(a,imitation,tick);return a.acquisitions.some(r=>r.sequence===model)?traditionReconstruction(imitation,h,tick,model,phys,policy):null;
}
export function paideiaDemonstration(a,imitation,h,tick,model,realization,subject,phys,policy){
 const r=paideiaReport(a,imitation,tick).find(r=>r.sequence===model);
 return r?.realizations.some(x=>x.realization===realization)?demonstrationProposal(imitation,h,tick,realization,subject,phys,policy):null;
}

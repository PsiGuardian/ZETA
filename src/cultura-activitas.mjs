// CULTURA ACTIVITAS: preserve chosen local recombinations and compare subsequent self observations.
import {confluenceCandidates,chooseConfluence} from './confluentia.mjs';
import {observedSequences} from './imitatio.mjs';
import {parameterEvidence} from './exploratio.mjs';
const check=b=>{if(!b)throw RangeError('CULTURA ACTIVITAS boundary');};
const cp=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),nat=x=>Number.isSafeInteger(x)&&x>=0;
const signature=c=>JSON.stringify([c.subject,c.steps.map(s=>[s.modality,s.operation,s.parameter,s.unit,s.value])]);
const afford=(h,t)=>h.rows.filter(r=>r.observer===h.observer&&r.tick===t&&parameterEvidence(r)!==null).map(r=>cp(r));
export function assertCultura(a,imitation,tick){
 check(a?.version===1&&a.observer===imitation?.observer&&nat(tick)&&Array.isArray(a.rows));let last=-1;const seen=new Set();
 for(const r of a.rows){check(nat(r.tick)&&r.tick>last&&r.tick<=tick&&r.id==='cultura:'+r.tick&&Array.isArray(r.affordances)&&r.affordances.length<=4096);last=r.tick;
  const h={observer:a.observer,rows:r.affordances},past={...imitation,rows:imitation.rows.filter(e=>e.tick<=r.tick)};
  check(eq(afford(h,r.tick),r.affordances)&&confluenceCandidates(past,h,r.tick,{minimumDistance:r.minimumDistance}).some(c=>eq(c,r.proposal)));
  const k=signature(r.proposal);check(!seen.has(k));seen.add(k);
 }return true;
}
export function openCultura(previous,imitation,h,tick,phys,options){
 const a=previous??{version:1,observer:h.observer,rows:[]};assertCultura(a,imitation,tick);
 if(a.rows.some(r=>r.tick===tick))return {archive:cp(a),creation:null};
 const p=chooseConfluence(imitation,h,tick,phys,options);if(!p||a.rows.some(r=>signature(r.proposal)===signature(p)))return {archive:cp(a),creation:null};
 const creation={id:'cultura:'+tick,tick,minimumDistance:options.minimumDistance??.2,proposal:cp(p),affordances:afford(h,tick)};
 const next={...cp(a),rows:[...cp(a.rows),creation]};assertCultura(next,imitation,tick);return {archive:next,creation:cp(creation)};
}
export function culturaRealizations(a,imitation,tick){
 assertCultura(a,imitation,tick);const self=Number(a.observer.split(':').at(-1)),models=observedSequences(imitation,tick).filter(g=>g.performerId===self);
 return a.rows.map(r=>({creation:cp(r),observedMatches:models.filter(g=>g.steps[0].tick>r.tick&&g.subject===r.proposal.subject&&g.steps.length===r.proposal.steps.length&&g.steps.every((s,i)=>{const p=r.proposal.steps[i];return ['modality','operation','parameter','unit'].every(k=>s[k]===p[k])&&p.value>=s.value-s.sigma&&p.value<=s.value+s.sigma;})).map(g=>({sequence:g.sequence,firstTick:g.steps[0].tick,lastTick:g.steps.at(-1).tick,evidence:g.steps.map(s=>s.evidenceId)})),interpretation:'compatible later self observations; not proof of causal realization or transmission'}));
}

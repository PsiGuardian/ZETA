// CREATIO A: observer-local composition of observed motifs, not physical execution.
import {observedSequences} from './imitatio.mjs';
import {parameterEvidence} from './exploratio.mjs';
import {behavioralPreferences} from './praeferentia.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('CREATIO boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const copy=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),order=(a,b)=>a<b?-1:a>b?1:0;
const identity=x=>typeof x==='string'&&/:human:[1-9][0-9]*$/.test(x);
export const MAX_CREATION_STEPS=16,MAX_CREATION_SOURCES=32,MAX_CREATION_CANDIDATES=128;
const descriptor=s=>({modality:s.modality,operation:s.operation,parameter:s.parameter,unit:s.unit,value:s.value});
const signature=(subject,steps)=>JSON.stringify([subject,steps.map(descriptor)]);
const preferenceKey=(subject,steps)=>JSON.stringify([subject,steps.map(s=>[s.operation,s.parameter,s.unit,s.value])]);
// Exact symbolic repetition only. Equal measured centers do not prove physical identity.
export function motifTree(steps){
 check(Array.isArray(steps)&&steps.length>0&&steps.length<=MAX_CREATION_STEPS);
 if(steps.length===1)return {kind:'step',step:descriptor(steps[0])};
 for(let n=1;n<=Math.floor(steps.length/2);n++){
  if(steps.length%n===0&&steps.every((s,i)=>eq(descriptor(s),descriptor(steps[i%n]))))
   return {kind:'repeat',count:steps.length/n,body:motifTree(steps.slice(0,n))};
 }
 // Split in half to bound tree depth; preserve execution order.
 const n=Math.floor(steps.length/2);
 return {kind:'sequence',children:[motifTree(steps.slice(0,n)),motifTree(steps.slice(n))]};
}
function affordances(history,tick){
 check(identity(history?.observer)&&nat(tick)&&Array.isArray(history.rows)&&history.rows.length<=4096);
 return history.rows.filter(r=>r.observer===history.observer&&r.tick===tick&&parameterEvidence(r)!==null).map(r=>copy(r)).sort((a,b)=>order(a.id,b.id));
}
function candidates(imitation,history,tick){
 check(imitation?.observer===history?.observer&&nat(tick));
 const all=observedSequences(imitation,tick),known=new Set(all.map(g=>signature(g.subject,g.steps)));
 // Source motifs must have been observed before the decision barrier.
 const models=all.filter(g=>g.steps.at(-1).tick<tick).sort((a,b)=>b.steps.at(-1).tick-a.steps.at(-1).tick||order(a.sequence,b.sequence)).slice(0,MAX_CREATION_SOURCES);
 const params=new Map(),ambiguous=new Set();
 for(const r of affordances(history,tick)){
  const p=parameterEvidence(r),k=JSON.stringify([p.subject,p.operation]);if(params.has(k))ambiguous.add(k);else params.set(k,p);
 }
 for(const k of ambiguous)params.delete(k);
 const subjects=[...new Set([...params.values()].map(p=>p.subject))].sort(order),out=new Map();
 for(const subject of subjects){
  const adapted=[];
  for(const g of models){
   const steps=[];
   for(const s of g.steps){
    const p=params.get(JSON.stringify([subject,s.operation]));
    if(!p||p.parameter!==s.parameter||p.unit!==s.unit)break;
    steps.push({...descriptor(s),value:Math.max(p.min,Math.min(p.max,s.value)),sourceEvidence:s.evidenceId,affordanceEvidence:p.id});
   }
   if(steps.length===g.length)adapted.push({sequence:g.sequence,steps});
  }
  const add=(steps,origin,parts)=>{
   if(steps.length>MAX_CREATION_STEPS||steps.length<2||out.size>=MAX_CREATION_CANDIDATES)return;
   const k=signature(subject,steps);if(known.has(k)||out.has(k))return;
   out.set(k,{subject,steps:copy(steps),tree:motifTree(steps),origin,parts:copy(parts),status:'hypothesis-only',executionAuthorized:false});
  };
  // Interleave distinct source motifs first, then concatenate and repeat.
  for(const a of adapted)for(const b of adapted){
   if(a.sequence===b.sequence)continue;
   const woven=[];for(let i=0;i<Math.max(a.steps.length,b.steps.length);i++){if(a.steps[i])woven.push(a.steps[i]);if(b.steps[i])woven.push(b.steps[i]);}
   add(woven,'interleave',[a.sequence,b.sequence]);add([...a.steps,...b.steps],'concatenate',[a.sequence,b.sequence]);
   if(out.size>=MAX_CREATION_CANDIDATES)return [...out.values()];
  }
  for(const a of adapted){
   add([...a.steps,...a.steps],'repeat',[a.sequence]);
   add(a.steps.slice().reverse(),'reverse-order',[a.sequence]);
   if(out.size>=MAX_CREATION_CANDIDATES)return [...out.values()];
  }
 }
 return [...out.values()];
}
export function creationCandidates(imitation,history,tick){return candidates(imitation,history,tick);}
export function assertCreations(archive,imitation,tick){
 check(archive?.version===1&&identity(archive.observer)&&imitation?.observer===archive.observer&&nat(tick)&&Array.isArray(archive.rows));
 let last=-1;const seen=new Set();
 for(const r of archive.rows){
  check(nat(r.tick)&&r.tick>last&&r.tick<=tick&&r.id==='creation:'+r.tick&&Array.isArray(r.affordances)&&r.affordances.length<=4096);last=r.tick;
  const h={observer:archive.observer,rows:r.affordances};
  check(eq(affordances(h,r.tick),r.affordances));
  const historical={...imitation,rows:imitation.rows.filter(e=>e.tick<=r.tick)};
  check(candidates(historical,h,r.tick).some(c=>eq(c,r.proposal)));
  const k=signature(r.proposal.subject,r.proposal.steps);check(!seen.has(k));seen.add(k);
 }
 return true;
}
// Learned preference for a constituent sequence is only a ranking signal;
// it does not become a preference for the composite itself.
export function chooseCreation(imitation,exploration,archive,history,tick,physiology,{curiosity,draw,busy=false,controlled=false}={}){
 check(typeof busy==='boolean'&&typeof controlled==='boolean'&&Number.isFinite(curiosity)&&curiosity>=0&&curiosity<=1&&Number.isFinite(draw)&&draw>=0&&draw<1);
 check(imitation?.observer===history?.observer&&(!exploration||exploration.observer===history.observer));
 if(archive)assertCreations(archive,imitation,tick);
 if(busy||controlled||!Number.isFinite(physiology?.energy)||nativeExperimentalGoal({energy:physiology.energy,vita:physiology}).deficit>65||draw>=curiosity)return null;
 const known=new Set((archive?.rows??[]).map(r=>signature(r.proposal.subject,r.proposal.steps)));
 const prefs=new Map((exploration?behavioralPreferences(exploration,tick):[]).map(p=>[p.key,p]));
 const sources=new Map(observedSequences(imitation,tick).map(g=>[g.sequence,g]));
 const options=candidates(imitation,history,tick).filter(c=>!known.has(signature(c.subject,c.steps))).map(c=>{
  const parts=c.parts.map(id=>prefs.get(preferenceKey(c.subject,sources.get(id).steps)));
  return {proposal:c,score:parts.reduce((s,p)=>s+(p?.disposition==='prefer'?p.score:p?.disposition==='avoid'?p.score:0),0)/parts.length};
 }).sort((a,b)=>b.score-a.score||order(signature(a.proposal.subject,a.proposal.steps),signature(b.proposal.subject,b.proposal.steps)));
 if(!options.length)return null;
 const best=options.filter(x=>x.score===options[0].score);
 return copy(best[Math.min(best.length-1,Math.floor(draw/curiosity*best.length))].proposal);
}
export function openCreation(imitation,exploration,archive,history,tick,physiology,options){
 const a=archive??{version:1,observer:history.observer,rows:[]};assertCreations(a,imitation,tick);
 if(a.rows.some(r=>r.tick===tick))return {archive:copy(a),creation:null};
 const proposal=chooseCreation(imitation,exploration,a,history,tick,physiology,options);
 if(!proposal)return {archive:copy(a),creation:null};
 const creation={id:'creation:'+tick,tick,proposal,affordances:affordances(history,tick)};
 const next={...copy(a),rows:[...copy(a.rows),creation]};assertCreations(next,imitation,tick);
 return {archive:next,creation:copy(creation)};
}

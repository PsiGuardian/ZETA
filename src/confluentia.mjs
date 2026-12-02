// CONFLUENTIA: recombination of independently observed peer motifs.
import {creationCandidates} from './creatio.mjs';
import {observedSequences} from './imitatio.mjs';
import {practiceDistance} from './diversitas.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('CONFLUENTIA boundary');};
const desc=g=>g.steps.map(s=>[s.modality,s.operation,s.parameter,s.unit,s.value]);
export function confluenceCandidates(a,h,tick,{minimumDistance=.2}={}){
 check(a?.observer===h?.observer&&Number.isFinite(minimumDistance)&&minimumDistance>=0&&minimumDistance<=1);
 const self=Number(a.observer.split(':').at(-1)),models=new Map(observedSequences(a,tick).map(g=>[g.sequence,g]));
 return creationCandidates(a,h,tick).filter(c=>{
  if(c.parts.length!==2)return false;const [x,y]=c.parts.map(k=>models.get(k));
  return x&&y&&x.performerId!==self&&y.performerId!==self&&x.performerId!==y.performerId&&practiceDistance(desc(x),desc(y))>=minimumDistance;
 }).map(c=>({...c,origins:c.parts.map(k=>{const g=models.get(k);return {sequence:k,performerId:g.performerId,evidence:g.steps.map(s=>s.evidenceId)};}),interpretation:'local cross-performer recombination; cultural population origin not inferred'}));
}
export function chooseConfluence(a,h,tick,phys,{curiosity,draw,busy=false,controlled=false,minimumDistance=.2}={}){
 check(Number.isFinite(curiosity)&&curiosity>=0&&curiosity<=1&&Number.isFinite(draw)&&draw>=0&&draw<1&&typeof busy==='boolean'&&typeof controlled==='boolean');
 if(busy||controlled||!Number.isFinite(phys?.energy)||nativeExperimentalGoal({energy:phys.energy,vita:phys}).deficit>65||draw>=curiosity)return null;
 const c=confluenceCandidates(a,h,tick,{minimumDistance});return c.length?structuredClone(c[Math.min(c.length-1,Math.floor(draw/curiosity*c.length))]):null;
}

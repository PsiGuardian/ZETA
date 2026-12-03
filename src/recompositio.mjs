// RECOMPOSITIO: closed grammar for complete experimental programs, open material choices.
import {assertSynergia} from './synergia.mjs';
import {substitutionCandidates} from './substitutio.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('RECOMPOSITIO boundary');},eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const allowed=(o,keys)=>o&&Object.keys(o).every(k=>keys.includes(k));
const fields={
 'funded-constrain':['kind','actor','body','manipulatorBody','group','constraintKind','contactIndices','preloadN','maxForceN','maxTorqueNm','releaseDistanceM'],
 'funded-attach-joint':['kind','actor','connectorBodyId','gripGroup','a','b','jointId','jointKind','contactIndex','maxGapM','maxForceN','maxTorqueNm','maxMotorEffort','constitutiveMode'],
 'release-constraint':['kind','actor','group'],
 'advance':['kind','durationS','substeps','iterations','skinM','wrenches']
};
function remap(program,objectives,from,to,sourceNodeId){
 if(!allowed(program,['version','id','maxDurationS','maxCommands','maxTransitions','budgets','entry','nodes'])||!Array.isArray(program.nodes)||program.nodes.length>128)return null;
 const p=cp(program),goals=cp(objectives),roles=new Set(),existing=new Set();
 const body=(o,k)=>{if(o[k]!==undefined){existing.add(o[k]);if(o[k]===from)o[k]=to;roles.add(o[k]);}};
 const condition=o=>{
  if(o?.kind==='body-present'&&allowed(o,['kind','bodyId'])){body(o,'bodyId');return true;}
  if(o?.kind==='directional-progress'&&allowed(o,['kind','bodyId','directionXYZ','minM'])){body(o,'bodyId');return true;}
  if(['grip-active','grip-released'].includes(o?.kind)&&allowed(o,['kind','group']))return true;
  if(o?.kind==='joint-present'&&allowed(o,['kind','jointId']))return true;
  return false;
 };
 const ids=new Set(p.nodes.map(n=>n.id));if(ids.size!==p.nodes.length||!ids.has(p.entry))return null;
 for(const n of p.nodes){
  if(n.kind==='finish'){if(!allowed(n,['id','kind','conditions'])||!(n.conditions??[]).every(condition))return null;continue;}
  if(n.kind!=='native'||!allowed(n,['id','kind','command','witnesses','next'])||!ids.has(n.next)||!(n.witnesses??[]).every(condition))return null;
  const c=n.command;if(!fields[c?.kind]||!allowed(c,fields[c.kind]))return null;
  if(c.kind==='funded-constrain'){body(c,'body');body(c,'manipulatorBody');}
  if(c.kind==='funded-attach-joint'){body(c,'a');body(c,'b');body(c,'connectorBodyId');if(c.a===c.b)return null;}
  if(c.kind==='advance'&&!(c.wrenches??[]).every(w=>allowed(w,['actor','forceN','torqueNm'])))return null;
 }
 if(!goals.every(condition)||existing.has(to)||!existing.has(from)||!p.nodes.some(n=>n.id===sourceNodeId))return null;
 return {program:p,objectives:goals,bodyDependencies:[...roles].sort(),objectiveRemapped:!eq(goals,objectives)};
}
export function recompositionCandidates(a,h,tick,options){
 assertSynergia(a,a.observer,tick);
 const x=a.rows.find(r=>r.id===options.experienceId),source=x?.programs?.find(p=>p.id===options.candidateId);if(!source)return [];
 return substitutionCandidates(a,h,tick,options).flatMap(c=>{
  const offer=options.offers.find(o=>o.id===c.offerId);check(offer&&options.offers.filter(o=>o.id===offer.id).length===1);
  const old=source.program.nodes.find(n=>n.id===c.sourceNodeId)?.command;
  if(!old||old[offer.endpoint]!==offer.from)return [];
  const rebuilt=remap(source.program,x.report.objectives,offer.from,offer.to,c.sourceNodeId);
  if(!rebuilt||rebuilt.bodyDependencies.some(id=>!options.bindings.some(b=>b.bodyId===id)))return [];
  // All explicit dependencies need fresh observed reach, even unmodified bodies.
  const access=rebuilt.bodyDependencies.map(id=>h.rows.filter(r=>r.observer===h.observer&&r.tick===tick&&r.subject===id&&r.kind==='affordance:access').map(parameterEvidence).filter(Boolean));
  if(access.some(r=>r.length!==1||r[0].parameter!=='reach'||r[0].unit!=='boolean'||r[0].min!==1||r[0].max!==1))return [];
  return [{...c,...rebuilt,accessEvidence:[...new Set([...c.accessEvidence,...access.map(r=>r[0].id)])],status:'experiment-hypothesis',executionAuthorized:false,materialEquivalence:null}];
 });
}
import {parameterEvidence} from './exploratio.mjs';

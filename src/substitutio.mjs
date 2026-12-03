// SUBSTITUTIO: explicit local replacement offers; never silently rewrite unknown commands.
import {assertSynergia} from './synergia.mjs';
import {compositeObservation} from './compositio-functionalis.mjs';
import {parameterEvidence} from './exploratio.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('SUBSTITUTIO boundary');},id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
export function substitutionCandidates(a,h,tick,{experienceId,candidateId,contextId,geometry,bindings,offers,limit=32}){
 check(a?.observer===h?.observer&&Array.isArray(h.rows)&&h.rows.length<=4096&&Array.isArray(offers)&&offers.length<=128&&Number.isSafeInteger(limit)&&limit>0&&limit<=128);
 assertSynergia(a,a.observer,tick);const e=a.rows.find(r=>r.id===experienceId),source=e?.programs?.find(p=>p.id===candidateId),result=e?.report.results.find(r=>r.candidateId===candidateId&&r.contextId===contextId);if(!source||!result)return [];
 compositeObservation(geometry);check(Array.isArray(bindings)&&bindings.length===geometry.parts.length&&new Set(bindings.map(b=>b.bodyId)).size===bindings.length&&new Set(bindings.map(b=>b.role)).size===bindings.length&&bindings.every(b=>id(b.bodyId)&&geometry.parts.some(p=>p.role===b.role)));
 const parts=new Map(bindings.map(b=>[b.bodyId,geometry.parts.find(p=>p.role===b.role)]));
 const access=subject=>{const r=h.rows.filter(r=>r.observer===h.observer&&r.tick===tick&&r.subject===subject&&r.kind==='affordance:access').map(parameterEvidence).filter(Boolean);return r.length===1&&r[0].parameter==='reach'&&r[0].unit==='boolean'&&r[0].min===1&&r[0].max===1?r[0].id:null;};
 const out=[];
 for(const o of offers){
  check(o.observer===a.observer&&o.tick===tick&&o.revision===geometry.physicalRevision&&id(o.id)&&id(o.from)&&id(o.to)&&o.from!==o.to&&parts.has(o.from)&&parts.has(o.to));
  const n=source.program.nodes?.find(n=>n.id===o.nodeId),c=n?.command;
  if(c?.kind!=='funded-attach-joint'||!['a','b'].includes(o.endpoint)||c[o.endpoint]!==o.from||c.connectorBodyId===o.from)continue;
  const other=c[o.endpoint==='a'?'b':'a'];if(other===o.to||c.connectorBodyId===o.to)continue;
  // Only a single connection proposal. Existing program may refer to old stock elsewhere.
  const accessEvidence=[...new Set([o.from,o.to,other,c.connectorBodyId])].map(access);if(accessEvidence.some(x=>x===null))continue;
  const old=parts.get(o.from),replacement=parts.get(o.to);
  const proposedConnection={...cp(c),[o.endpoint]:o.to};
  out.push({observer:a.observer,tick,revision:geometry.physicalRevision,experienceId,candidateId,contextId,provenance:e.provenance,originalOutcome:result.status,originalWorkUJ:result.workUJ,originalObjectives:cp(result.objectives),offerId:o.id,accessEvidence,comparison:{shapeKindEqual:old.shape.kind===replacement.shape.kind,extentDeltaM:replacement.extentM.map((v,k)=>v-old.extentM[k]),massDeltaKg:replacement.observedMassKg-old.observedMassKg,orientationDistanceRad:2*Math.acos(Math.min(1,Math.abs(replacement.orientationXYZW.reduce((n,v,k)=>n+v*old.orientationXYZW[k],0)))),constitutiveEquivalence:null},proposedConnection,sourceNodeId:n.id,status:'connection-hypothesis',executionAuthorized:false,program:null,predictedEffect:null,predictedWorkUJ:null});
  if(out.length>=limit)break;
 }
 return out;
}

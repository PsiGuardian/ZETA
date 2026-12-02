// FUNCTIONALITAS: compare observed configurations without assigning functions by shape.
import {assertInstrumentLearning,validateInstrumentExperience} from './instrument-learning.mjs';
import {parameterEvidence} from './exploratio.mjs';
const check=b=>{if(!b)throw RangeError('FUNCTIONALITAS boundary');};
const cp=structuredClone,order=(a,b)=>a<b?-1:a>b?1:0;
const finite=x=>Number.isFinite(x),vec=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(finite);
const rel=(a,b)=>Math.min(1,Math.abs(a/Math.max(1e-12,Math.abs(a),Math.abs(b))-b/Math.max(1e-12,Math.abs(a),Math.abs(b))));
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort(order).map(k=>[k,canon(x[k])])):x;
const key=x=>JSON.stringify(canon(x));
function geometry(g){
 check(g?.contract==='C20-observed-composition'&&g.rootRole==='instrument'&&Array.isArray(g.parts)&&g.parts.length===2&&Array.isArray(g.joints)&&Array.isArray(g.links));
 const parts=['instrument','target'].map(role=>{
  const p=g.parts.find(x=>x.role===role);check(p&&typeof p.shape?.kind==='string'&&vec(p.extentM,3)&&p.extentM.every(x=>x>0)&&vec(p.relativePositionM,3)&&vec(p.orientationXYZW,4)&&Math.abs(Math.hypot(...p.orientationXYZW)-1)<1e-6&&finite(p.observedMassKg)&&p.observedMassKg>0&&finite(p.shape.volumeM3)&&p.shape.volumeM3>0);
  return {role,kind:p.shape.kind,extentM:cp(p.extentM),relativePositionM:cp(p.relativePositionM),orientationXYZW:cp(p.orientationXYZW),massKg:p.observedMassKg,volumeM3:p.shape.volumeM3};
 });
 return {parts,topology:[...g.joints.map(j=>key(['joint',...[j.a,j.b].sort(order),j.kind])),...g.links.map(l=>key(['link',...[l.a,l.b].sort(order),l.broken]))].sort(order),externalConstraints:g.externalConstraints??null};
}
export function instrumentDescriptor(x){
 validateInstrumentExperience(x);const p=x.evidence.protocol;
 return {geometry:geometry(x.context.geometry),materialDigest:x.context.materialDigest,providerDigest:x.context.providerDigest,grip:cp(p.grip),cut:cp(p.cut),effect:'partition'};
}
export function configurationDistance(a,b){
 check(a?.geometry?.parts?.length===2&&b?.geometry?.parts?.length===2);
 const components=a.geometry.parts.map((p,i)=>{
  const q=b.geometry.parts[i];check(p.role===q.role);
  return mean([Number(p.kind!==q.kind),...p.extentM.map((v,j)=>rel(v,q.extentM[j])),...p.relativePositionM.map((v,j)=>rel(v,q.relativePositionM[j])),Math.min(1,2*Math.acos(Math.min(1,Math.abs(p.orientationXYZW.reduce((n,v,j)=>n+v*q.orientationXYZW[j],0))))/Math.PI),rel(p.massKg,q.massKg),rel(p.volumeM3,q.volumeM3)]);
 });
 return {geometry:mean([...components,Number(key(a.geometry.topology)!==key(b.geometry.topology)||a.geometry.externalConstraints!==b.geometry.externalConstraints)]),materialTableEqual:a.materialDigest===b.materialDigest,providerEqual:a.providerDigest===b.providerDigest,protocolEqual:key([a.grip,a.cut])===key([b.grip,b.cut]),functionalEquivalence:null};
}
// Unknown current configurations can be proposed as experiments, never ranked
// as successful based on resemblance. Both tool and target must be accessible.
// Input descriptor is supplied by a trusted local sensor, not a global inventory.
export function functionalHypotheses(a,h,tick,configurations,{maxDistance=.25}={}){
 check(a?.observer===h?.observer&&Array.isArray(h.rows)&&h.rows.length<=4096&&Array.isArray(configurations)&&configurations.length<=128&&finite(maxDistance)&&maxDistance>=0&&maxDistance<=1);
 assertInstrumentLearning(a,a.observer,tick);
 const evidence=[];for(const x of a.rows){try{evidence.push({x,d:instrumentDescriptor(x)});}catch(e){if(!(e instanceof RangeError))throw e;}}
 const accessible=subject=>{const ps=h.rows.filter(r=>r.observer===a.observer&&r.tick===tick&&r.subject===subject&&r.kind==='affordance:access').map(parameterEvidence).filter(Boolean);return ps.length===1&&ps[0].parameter==='reach'&&ps[0].unit==='boolean'&&ps[0].min===1&&ps[0].max===1?ps[0].id:null;};
 return configurations.flatMap(c=>{
  check(c?.observer===a.observer&&c.tick===tick&&typeof c.instrumentBodyId==='string'&&typeof c.targetBodyId==='string'&&c.instrumentBodyId!==c.targetBodyId&&typeof c.evidenceId==='string'&&/^[a-f0-9]{64}$/.test(c.materialDigest)&&/^[a-f0-9]{64}$/.test(c.providerDigest));
  const access=[accessible(c.instrumentBodyId),accessible(c.targetBodyId)];if(access.some(x=>x===null))return [];
  const d={geometry:geometry(c.geometry),materialDigest:c.materialDigest,providerDigest:c.providerDigest,grip:c.grip,cut:c.cut,effect:'partition'};
  const analogues=evidence.map(({x,d:old})=>({id:x.id,provenance:x.provenance,distance:configurationDistance(old,d),status:x.evidence.instrumented.status,refusal:x.evidence.instrumented.refusal?.reason??null,workUJ:x.evidence.instrumented.workSpentUJ})).filter(x=>x.distance.providerEqual&&x.distance.geometry<=maxDistance).sort((a,b)=>a.distance.geometry-b.distance.geometry||order(a.id,b.id));
  return [{instrumentBodyId:c.instrumentBodyId,targetBodyId:c.targetBodyId,sourceEvidence:c.evidenceId,accessEvidence:access,descriptor:cp(d),analogues,status:'experiment-hypothesis',executionAuthorized:false,predictedWorkUJ:null,functionalEquivalence:null}];
 });
}

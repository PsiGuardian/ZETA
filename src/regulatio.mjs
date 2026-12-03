// REGULATIO: bounded feedback from native load samples, not a second solver.
import {assertProprioception,proprioceptiveCorrection} from './proprioceptio.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('REGULATIO boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0,finite=Number.isFinite,id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
export function validateLoads(l,c,measurements){
 check(l?.version===1&&Array.isArray(l.joints)&&Array.isArray(l.grips)&&l.joints.length===measurements.length&&l.grips.length===c.groups.flatMap(g=>g.grips).length);
 for(const [rows,ids] of [[l.joints,measurements.map(m=>m.jointId)],[l.grips,c.groups.flatMap(g=>g.grips.map(x=>x.id))]]){
  check(new Set(rows.map(r=>r.id)).size===rows.length&&rows.every(r=>ids.includes(r.id)));
  for(const r of rows)check(id(r.id)&&nat(r.samples)&&[r.maxForceN,r.maxTorqueNm].every(x=>finite(x)&&x>0)&&[r.peakForceN,r.peakTorqueNm,r.peakGapM].every(x=>r.samples===0?x===null:finite(x)&&x>=0));
 }
 for(const r of l.grips)check(nat(r.saturatedSteps)&&(r.lastRelativeSpeedMps===null?r.samples===0:finite(r.lastRelativeSpeedMps)&&r.lastRelativeSpeedMps>=0));
 return true;
}
export function assessRegulation(row){
 const c=row.coordination,l=c?.loads;if(!l)return null;validateLoads(l,c,row.measurements);
 const ratios=rows=>rows.map(r=>({...cp(r),loadRatio:r.samples?Math.max(r.peakForceN/r.maxForceN,r.peakTorqueNm/r.maxTorqueNm):null}));
 const joints=ratios(l.joints),grips=ratios(l.grips),lost=c.groups.some(g=>g.grips.some(x=>x.status!=='active')),missing=[...joints,...grips].some(r=>r.samples===0),saturated=grips.some(r=>r.saturatedSteps>0),high=[...joints,...grips].some(r=>r.loadRatio!==null&&r.loadRatio>=.8);
 return {joints,grips,lost,missing,saturated,high,status:lost?'grip-unavailable':missing?'insufficient-load-evidence':saturated||high?'loaded':'observed',gainScale:lost||missing?null:saturated||high?.5:1};
}
export function regulationProposal(a,h,tick,phys,policy){
 assertProprioception(a,a.observer,tick);check(a.observer===h.observer);
 const row=a.rows.filter(r=>r.observedTick<tick&&r.coordination).sort((a,b)=>b.finalRevision-a.finalRevision)[0],assessment=row&&assessRegulation(row);
 if(!assessment||assessment.gainScale===null)return null;
 const corrections=row.measurements.map(m=>proprioceptiveCorrection(a,h,tick,m.jointId,phys,policy));
 if(corrections.some(c=>!c||c.provenance!==row.provenance||c.direction==='indeterminate'))return null;
 return {status:'coordinated-motor-hypothesis',executionAuthorized:false,provenance:row.provenance,sourceRevision:row.finalRevision,holdGroups:row.coordination.groups.map(g=>g.group),gainScale:assessment.gainScale,corrections,assessmentStatus:assessment.status};
}

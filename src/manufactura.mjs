// MANUFACTURA: rank observed instrument configurations for a locally supplied objective.
import {instrumentFunctionReport} from './instrument-learning.mjs';
import {parameterEvidence} from './exploratio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('MANUFACTURA boundary');};
export function manufactureCandidates(a,h,tick,{effect='partition',baselineDigest}={}){
 check(a?.observer===h?.observer&&Number.isSafeInteger(tick)&&tick>=0&&typeof effect==='string'&&/^[a-f0-9]{64}$/.test(baselineDigest)&&Array.isArray(h.rows)&&h.rows.length<=4096);
 return instrumentFunctionReport(a,tick).filter(g=>g.effect===effect&&g.context.baselineDigest===baselineDigest).flatMap(g=>{
  const subject=g.protocol.instrumentBodyId,rows=h.rows.filter(r=>r.observer===h.observer&&r.tick===tick&&r.subject===subject&&r.kind==='affordance:access').map(parameterEvidence).filter(Boolean);
  if(rows.length!==1||rows[0].parameter!=='reach'||rows[0].unit!=='boolean'||rows[0].min!==1||rows[0].max!==1)return [];
  const ok=g.observedWorkUJ.filter(x=>x.status==='native-partition-realized-in-sandbox');
  return [{instrumentBodyId:subject,targetBodyId:g.protocol.targetBodyId,context:g.context,protocol:g.protocol,observedSuccesses:g.realized,observedRefusals:g.refused,minimumSandboxWorkUJ:ok.length?ok.reduce((n,r)=>Math.min(n,r.workUJ),Infinity):null,accessEvidence:rows[0].id,sourceEvidence:g.evidenceIds,executionAuthorized:false}];
 }).sort((a,b)=>(b.observedSuccesses-b.observedRefusals)-(a.observedSuccesses-a.observedRefusals)||(a.minimumSandboxWorkUJ??Infinity)-(b.minimumSandboxWorkUJ??Infinity)||a.instrumentBodyId.localeCompare(b.instrumentBodyId));
}
export function chooseManufacture(a,h,tick,phys,options){
 const {willingness,draw,busy=false,controlled=false}=options;
 check(Number.isFinite(willingness)&&willingness>=0&&willingness<=1&&Number.isFinite(draw)&&draw>=0&&draw<1&&typeof busy==='boolean'&&typeof controlled==='boolean');
 if(busy||controlled||!Number.isFinite(phys?.energy)||nativeExperimentalGoal({energy:phys.energy,vita:phys}).deficit>65||draw>=willingness)return null;
 return manufactureCandidates(a,h,tick,options)[0]??null;
}

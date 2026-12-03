// Transform a witnessed native program only along current observed scalar ranges.
import {assertSynergia} from './synergia.mjs';
import {parameterEvidence} from './exploratio.mjs';
const check=b=>{if(!b)throw RangeError('INVENTIO COMPOSITA boundary');};
const cp=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function compositeAlternatives(a,h,tick,{experienceId,candidateId,contextId,limit=32}={}){
 check(a?.observer===h?.observer&&Array.isArray(h.rows)&&h.rows.length<=4096&&Number.isSafeInteger(limit)&&limit>=1&&limit<=128);
 assertSynergia(a,a.observer,tick);const x=a.rows.find(r=>r.id===experienceId),source=x?.programs?.find(p=>p.id===candidateId),result=x?.report.results.find(r=>r.candidateId===candidateId&&r.contextId===contextId);
 if(!source||!result)return [];
 const access=subject=>{const rows=h.rows.filter(r=>r.observer===h.observer&&r.tick===tick&&r.subject===subject&&r.kind==='affordance:access').map(parameterEvidence).filter(Boolean);return rows.length===1&&rows[0].parameter==='reach'&&rows[0].unit==='boolean'&&rows[0].min===1&&rows[0].max===1?rows[0].id:null;};
 const out=[];
 for(const n of source.program.nodes??[]){
  const c=n.command;if(c?.kind!=='funded-attach-joint')continue;
  const bodies=[...new Set([c.a,c.b,c.connectorBodyId])],accessEvidence=bodies.map(access);if(accessEvidence.some(v=>v===null))continue;
  for(const [field,unit] of [['maxForceN','N'],['maxTorqueNm','Nm']]){
   const rows=h.rows.filter(r=>r.observer===h.observer&&r.tick===tick&&r.subject===c.connectorBodyId&&r.kind==='affordance:'+field).map(parameterEvidence).filter(Boolean);
   if(rows.length!==1||rows[0].parameter!==field||rows[0].unit!==unit||!Number.isFinite(c[field]))continue;
   const p=rows[0];for(const value of [...new Set([p.min,p.nominal,p.max])]){
    if(value<=0||value===c[field])continue;
    const program=cp(source.program);program.nodes.find(q=>q.id===n.id).command[field]=value;
    if(out.some(q=>eq(q.program,program)))continue;
    out.push({observer:a.observer,tick,experienceId,candidateId,contextId,provenance:x.provenance,originalOutcome:result.status,originalWorkUJ:result.workUJ,originalObjectives:cp(result.objectives),program,modification:{nodeId:n.id,field,unit,before:c[field],after:value,evidence:p.id},accessEvidence,status:'experiment-hypothesis',executionAuthorized:false,predictedWorkUJ:null,predictedEffect:null});
    if(out.length>=limit)return out;
   }
  }
 }
 return out;
}

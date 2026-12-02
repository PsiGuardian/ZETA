// INSTRUMENTA: bounded gesture variants under explicitly observed local ranges.
import {functionalHypotheses} from './functionalitas.mjs';
import {parameterEvidence} from './exploratio.mjs';
import {assertInstrumentLearning} from './instrument-learning.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('INSTRUMENTA boundary');};
const cp=structuredClone,finite=Number.isFinite,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function constitutiveObservations(a,tick){
 assertInstrumentLearning(a,a.observer,tick);
 return a.rows.map(x=>({id:x.id,context:cp(x.context),protocol:cp(x.evidence.protocol),status:x.evidence.instrumented.status,constitutive:cp(x.evidence.instrumented.nativeConstitutive),refusal:cp(x.evidence.instrumented.refusal),sandboxWorkUJ:x.evidence.instrumented.workSpentUJ,liveEffect:null}));
}
export function instrumentaCandidates(a,h,tick,configurations,options={}){
 const base=functionalHypotheses(a,h,tick,configurations,options),out=[];
 for(const p of base){
  const c=configurations.find(x=>x.evidenceId===p.sourceEvidence&&x.instrumentBodyId===p.instrumentBodyId&&x.targetBodyId===p.targetBodyId);
  check(c&&configurations.filter(x=>x.evidenceId===c.evidenceId).length===1);
  if(!finite(c.grip?.preloadN)||c.grip.preloadN<=0||!finite(c.cut?.processZoneM)||c.cut.processZoneM<=0)continue;
  const variants=[{grip:cp(c.grip),cut:cp(c.cut),variation:null}];
  for(const [operation,parameter,unit,field,subject] of [['grip-preload','preloadN','N','grip',c.instrumentBodyId],['cut-process-zone','processZoneM','m','cut',c.targetBodyId]]){
   const rows=h.rows.filter(r=>r.observer===a.observer&&r.tick===tick&&r.subject===subject&&r.kind==='affordance:'+operation).map(parameterEvidence).filter(Boolean);
   if(rows.length!==1||rows[0].parameter!==parameter||rows[0].unit!==unit)continue;
   const e=rows[0];for(const v of [...new Set([e.min,e.nominal,e.max])]){
    if(v<=0||v===c[field][parameter]||(field==='cut'&&v>.001))continue;
    const variant={grip:cp(c.grip),cut:cp(c.cut),variation:{parameter,unit,value:v,evidenceId:e.id}};variant[field][parameter]=v;variants.push(variant);
   }
  }
  for(const v of variants){
   const altered={...cp(c),grip:v.grip,cut:v.cut},hyp=functionalHypotheses(a,h,tick,[altered],options)[0];
   out.push({...hyp,observer:a.observer,tick,geometry:cp(c.geometry),variation:v.variation,protocol:{grip:v.grip,cut:v.cut}});
   if(out.length>=128)return out;
  }
 }
 return out;
}
export function chooseInstrumenta(a,h,tick,configurations,physiology,{willingness,draw,busy=false,controlled=false,...options}={}){
 check(finite(willingness)&&willingness>=0&&willingness<=1&&finite(draw)&&draw>=0&&draw<1&&typeof busy==='boolean'&&typeof controlled==='boolean');
 if(busy||controlled||!finite(physiology?.energy)||nativeExperimentalGoal({energy:physiology.energy,vita:physiology}).deficit>65||draw>=willingness)return null;
 const c=instrumentaCandidates(a,h,tick,configurations,options);return c.length?cp(c[Math.min(c.length-1,Math.floor(draw/willingness*c.length))]):null;
}

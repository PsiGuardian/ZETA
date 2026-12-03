// Voluntary dyadic teaching hypotheses; only local observed evidence.
import {paideiaReport} from './paideia.mjs';
import {observedSequences,imitationCandidates} from './imitatio.mjs';
import {demonstrationProposal} from './traditio-activitas.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('MAGISTERIUM boundary');};
const cp=structuredClone,nat=x=>Number.isSafeInteger(x)&&x>=0,token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
const num=x=>{const m=identity(x);check(m&&Number.isSafeInteger(Number(m[2])));return Number(m[2]);};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function present(h,tick,actor){return h.rows.some(r=>r.observer===h.observer&&r.tick===tick&&r.kind==='social-presence'&&r.subject===actor&&r.signals.some(s=>s.name==='performer-id'&&s.unit==='native-id'&&s.value===num(actor)&&s.sigma===0));}
function ready(p,{willingness,draw,busy=false,controlled=false}={}){
 check(Number.isFinite(willingness)&&willingness>=0&&willingness<=1&&Number.isFinite(draw)&&draw>=0&&draw<1&&typeof busy==='boolean'&&typeof controlled==='boolean');
 return !busy&&!controlled&&Number.isFinite(p?.energy)&&nativeExperimentalGoal({energy:p.energy,vita:p}).deficit<=65&&draw<willingness;
}
function request(x){
 check(identity(x?.learner)&&identity(x.teacher)&&identity(x.learner)[1]===identity(x.teacher)[1]&&x.learner!==x.teacher&&nat(x.tick)&&token(x.model)&&token(x.subject)&&x.id==='lesson:'+num(x.learner)+':'+x.tick);
 return {id:x.id,learner:x.learner,teacher:x.teacher,tick:x.tick,model:x.model,subject:x.subject};
}
export function seekDemonstration(a,i,h,tick,model,subject,phys,policy){
 check(a?.observer===i?.observer&&h?.observer===i.observer);
 if(!ready(phys,policy))return null;
 const r=paideiaReport(a,i,tick).find(r=>r.sequence===model),g=observedSequences(i,tick).find(g=>g.sequence===model);
 if(!r||!g||r.development.tick>=tick||!imitationCandidates(i,h,tick).some(c=>c.model===model&&c.subject===subject))return null;
 const teacher=identity(h.observer)[1]+':human:'+g.performerId;if(!present(h,tick,teacher))return null;
 return request({id:'lesson:'+num(h.observer)+':'+tick,learner:h.observer,teacher,tick,model,subject});
}
const sig=(name,unit,value)=>({name,unit,value,sigma:0});
export function lessonRequestEvent(raw,observer,tick){
 const q=request(raw);check(observer===q.teacher&&tick===q.tick+1);
 return {id:q.id,observer,subject:q.subject,kind:'lesson-request',tick,signals:[sig('learner','native-id',num(q.learner)),sig('model:'+q.model,'label',1)]};
}
export function respondLesson(i,h,tick,raw,phys,policy){
 const q=request(raw);check(i?.observer===q.teacher&&h?.observer===q.teacher&&tick===q.tick+1);
 const heard=h.rows.some(r=>eq(r,lessonRequestEvent(q,h.observer,tick)));
 if(!heard||!present(h,tick,q.learner)||!ready(phys,policy))return {requestId:q.id,status:'declined',demonstration:null};
 const proposal=demonstrationProposal(i,h,tick,q.model,q.subject,phys,policy);
 return {requestId:q.id,status:proposal?'accepted':'declined',demonstration:proposal};
}
// Diagnostic only: a match of independently produced records, never authorization.
export function lessonAgreement(raw,response){
 const q=request(raw);check(response?.requestId===q.id&&['accepted','declined'].includes(response.status));
 check((response.status==='accepted')===!!response.demonstration);
 return {request:q,response:cp(response),status:response.status==='accepted'?'compatible-intentions':'declined',executionAuthorized:false};
}
export function pedagogicalProgress(a,i,tick){
 return paideiaReport(a,i,tick).map(r=>({sequence:r.sequence,performerId:r.performerId,observations:r.evidence.length,attempts:r.realizations.map(x=>({realization:x.realization,variantObserved:x.variantObserved,steps:x.steps})),interpretation:'observed practice and deviations, not proven competence or learning success'}));
}

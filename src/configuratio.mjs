// CONFIGURATIO A: local geometric alternatives and bounded feedback hypotheses.
// No geometry is imposed on the physical world and no physical solver is duplicated.
import {nativeExperimentalGoal} from './experimentum.mjs';
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const finite=Number.isFinite;
const check=b=>{if(!b)throw RangeError('CONFIGURATIO local context');};
const sig=(r,k,u)=>r?.signals?.find(s=>s.name===k&&s.unit===u&&s.sigma===0)?.value;
const vec=(r,p,u)=>['x','y','z'].map(k=>sig(r,p+'-'+k,u));
const norm=v=>Math.hypot(...v),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),scale=(a,k)=>a.map(x=>x*k);
const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=v=>scale(v,1/norm(v)),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const valid=v=>Array.isArray(v)&&v.length===3&&v.every(finite),normal=v=>valid(v)&&Math.abs(norm(v)-1)<=1e-6;
const canonical=v=>v.map(x=>x===0?0:x);
const order=(a,b)=>a<b?-1:a>b?1:0;
const label=(r,p)=>{const a=r.signals.filter(s=>s.name.startsWith(p+':')&&s.unit==='label'&&s.sigma===0&&s.value===1);return a.length===1&&token(a[0].name.slice(p.length+1))?a[0].name.slice(p.length+1):null;};
function local(history,tick){check(typeof history?.observer==='string'&&nat(tick)&&Array.isArray(history.rows)&&history.rows.length<=4096);return history.rows.filter(r=>r.observer===history.observer&&r.tick===tick);}
function allowed(p,policy){return !policy.busy&&!policy.controlled&&finite(p?.energy)&&nativeExperimentalGoal({energy:p.energy,vita:p}).deficit<=65;}
function surface(r){
 const point=vec(r,'point','m'),n=vec(r,'normal','scalar'),face=label(r,'face');
 return token(r.subject)&&face&&valid(point)&&normal(n)?{body:r.subject,face,point,normal:unit(n),eventId:r.id}:null;
}
function rotate(v,axis,theta){
 if(theta===0)return v.slice();
 return add(add(scale(v,Math.cos(theta)),scale(cross(axis,v),Math.sin(theta))),scale(axis,dot(axis,v)*(1-Math.cos(theta))));
}
// Shortest rotation aligns the moving normal with the negative target normal.
// Exact antiparallel ambiguity is explicitly deferred, never resolved by a hidden arbitrary axis.
export function configurationTransform(moving,reference,pivot){
 check(normal(moving?.normal??[])&&normal(reference?.normal??[])&&Array.isArray(pivot)&&pivot.length===3&&valid(pivot)&&Array.isArray(moving.point)&&moving.point.length===3&&valid(moving.point)&&Array.isArray(reference.point)&&reference.point.length===3&&valid(reference.point));
 const from=unit(moving.normal),to=scale(unit(reference.normal),-1),c=cross(from,to),s=norm(c),d=clamp(dot(from,to),-1,1);
 if(s<1e-9&&d<0)return null;
 const angleRad=Math.atan2(s,d),axis=s<1e-9?[0,0,0]:scale(c,1/s),angle=s<1e-9?0:angleRad;
 const rotatedPoint=add(pivot,rotate(sub(moving.point,pivot),axis,angle)),translationM=sub(reference.point,rotatedPoint);
 const distanceM=norm(translationM);
 if(!finite(distanceM))return null;
 return {axisWorld:canonical(axis),angleRad:angle,translationM:canonical(translationM),distanceM};
}
// Candidate enumeration uses only current private observations. The pivot belongs
// to the same body, and a native-contact witness identifies the manipulator.
// Face normals do not establish shape clearance or a stable final contact.
export function discoverConfigurations(history,tick,physiology,policy={}){
 const rows=local(history,tick);if(!allowed(physiology,policy))return [];
 const faces=rows.filter(r=>r.kind==='configuratio-surface').map(surface).filter(Boolean);
 const unique=faces.filter(f=>faces.filter(g=>g.body===f.body&&g.face===f.face).length===1).sort((a,b)=>order(a.body,b.body)||order(a.face,b.face)).slice(0,32);
 const candidates=[];
 for(const a of unique){
  const pivots=rows.filter(r=>r.kind==='configuratio-pivot'&&r.subject===a.body);
  const grips=rows.filter(r=>r.kind==='artifex-grip-contact'&&r.subject===a.body);
  if(pivots.length!==1||grips.length!==1)continue;
  const pivot=vec(pivots[0],'point','m'),g=grips[0],hand=label(g,'manipulator'),gripPointM=vec(g,'point','m'),gripNormal=vec(g,'normal','scalar');
  if(!valid(pivot)||!hand||hand===a.body||!valid(gripPointM)||!normal(gripNormal))continue;
  for(const b of unique){
   if(b.body===a.body||b.body===hand)continue;
   const t=configurationTransform(a,b,pivot);
   if(!t||t.distanceM<1e-6&&t.angleRad<1e-6)continue;
   candidates.push({observer:history.observer,tick,body:a.body,reference:b.body,movingFace:a.face,referenceFace:b.face,manipulator:hand,gripPointM,gripNormal,pivotM:pivot,...t,evidence:[a.eventId,b.eventId,pivots[0].id,g.id]});
  }
 }
 // Ordering by the magnitude of the translation, then rotation, is a search heuristic,
 // not evidence of structural strength. Cap output for the experimental profile.
 return candidates.sort((a,b)=>a.distanceM-b.distanceM||a.angleRad-b.angleRad||order(JSON.stringify(a.evidence),JSON.stringify(b.evidence))).slice(0,64);
}
// Strategy in dimensionless effort fractions. Compare the same physical pair and
// consecutive observed revisions; if feedback is lost or contradictory, stop.
// The gain, tolerance and cap are declared experimental policy, not physical laws.
export function configurationEffort(previous,current,{positionToleranceM=.001,angleToleranceRad=.01,maxFraction=.05}={}){
 check(finite(positionToleranceM)&&positionToleranceM>0&&finite(angleToleranceRad)&&angleToleranceRad>0&&finite(maxFraction)&&maxFraction>0&&maxFraction<=1);
 const stop=reason=>({status:'stop',reason,forceFraction:[0,0,0],torqueFraction:[0,0,0]});
 const validSample=x=>x&&token(x.body)&&token(x.reference)&&x.body!==x.reference&&nat(x.revision)&&typeof x.gripped==='boolean'&&Array.isArray(x.translationM)&&x.translationM.length===3&&valid(x.translationM)&&finite(x.angleRad)&&x.angleRad>=0&&x.angleRad<=Math.PI&&Array.isArray(x.axisWorld)&&x.axisWorld.length===3&&valid(x.axisWorld)&&(x.angleRad<=1e-9||normal(x.axisWorld));
 check(validSample(current));
 if(!current.gripped)return stop('grip-lost');
 const distance=norm(current.translationM),angle=current.angleRad;
 if(distance<=positionToleranceM&&angle<=angleToleranceRad)return stop('candidate-aligned');
 if(previous!==null){
  check(validSample(previous)&&previous.body===current.body&&previous.reference===current.reference&&previous.revision+1===current.revision);
  if(!previous.gripped)return stop('previous-grip-lost');
  const dp=norm(previous.translationM);
  if(distance>dp+positionToleranceM||angle>previous.angleRad+angleToleranceRad)return stop('regression');
  if(dp-distance<positionToleranceM*.01&&previous.angleRad-angle<angleToleranceRad*.01)return stop('no-observed-progress');
 }
 const force=distance<=positionToleranceM?[0,0,0]:scale(unit(current.translationM),maxFraction*Math.min(1,distance/(10*positionToleranceM)));
 const torque=angle<=angleToleranceRad?[0,0,0]:scale(unit(current.axisWorld),maxFraction*Math.min(1,angle/(10*angleToleranceRad)));
 return {status:'proposed',reason:null,forceFraction:canonical(force),torqueFraction:canonical(torque)};
}
// Comparative summaries from local paired trials, retaining separate dimensions;
// no ranking of different loads or material conditions and no global knowledge.
export function compareConfigurations(history,tick){
 check(typeof history?.observer==='string'&&nat(tick)&&Array.isArray(history.rows)&&history.rows.length<=4096);
 const rows=history.rows.filter(r=>r.observer===history.observer&&r.tick<=tick&&['configuratio-trial-before','configuratio-trial-after'].includes(r.kind));
 const groups=new Map();
 for(const r of rows){const a=groups.get(r.subject)??[];a.push(r);groups.set(r.subject,a);}
 const result=[];
 for(const [trial,rs] of groups){
  const a=rs.filter(r=>r.kind==='configuratio-trial-before'),b=rs.filter(r=>r.kind==='configuratio-trial-after');if(a.length!==1||b.length!==1||a[0].tick>=b[0].tick)continue;
  const f=a[0],g=b[0],config=label(f,'configuration'),condition=label(f,'condition'),load= sig(f,'load','N'),survived=sig(g,'intact','boolean'),extension=sig(g,'extension','m');
  if(!config||!condition||config!==label(g,'configuration')||condition!==label(g,'condition')||!finite(load)||load<0||load!==sig(g,'load','N')||![0,1].includes(survived)||!finite(extension))continue;
  result.push({trial,configuration:config,condition,loadN:load,intact:survived===1,extensionM:extension,evidence:[f.id,g.id]});
 }
 return result.sort((a,b)=>order(a.condition,b.condition)||a.loadN-b.loadN||order(a.configuration,b.configuration)||order(a.trial,b.trial));
}

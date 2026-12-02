// ARTIFEX A: observer-local geometric hypothesis, not a physical or motor solver.
import {nativeExperimentalGoal} from './experimentum.mjs';
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const exact=(r,k,u)=>r.signals?.find(s=>s.name===k&&s.unit===u&&s.sigma===0)?.value;
const vec=(r,p,u)=>['x','y','z'].map(k=>exact(r,p+'-'+k,u));
const norm=a=>Math.hypot(...a),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const valid=a=>a.every(Number.isFinite);
const check=b=>{if(!b)throw RangeError('ARTIFEX invalid local context');};
function face(r){
 const point=vec(r,'point','m'),normal=vec(r,'normal','scalar');
 return valid(point)&&valid(normal)&&Math.abs(norm(normal)-1)<=1e-6?{point,normal}:null;
}
// Face labels are admitted local observations, not a material or construction catalogue.
// The candidate is a translation hypothesis between opposed faces. No rotation or collision
// path is solved; a reference face can belong to a movable or immovable body.
export function artifexHypothesis(history,{body,reference},tick,physiology,{busy=false,controlled=false}={}){
 check(token(body)&&token(reference)&&body!==reference&&nat(tick)&&typeof history?.observer==='string'&&Array.isArray(history.rows)&&history.rows.length<=4096);
 const block=reason=>({status:'blocked',reason,hypothesis:null});
 if(busy||controlled)return block(controlled?'controlled':'busy');
 if(!Number.isFinite(physiology?.energy)||nativeExperimentalGoal({energy:physiology.energy,vita:physiology}).deficit>65)return block('vital');
 const rows=history.rows.filter(r=>r.observer===history.observer&&r.tick===tick);
 const a=rows.filter(r=>r.kind==='artifex-surface'&&r.subject===body),b=rows.filter(r=>r.kind==='artifex-surface'&&r.subject===reference);
 const grip=rows.filter(r=>r.kind==='artifex-grip-contact'&&r.subject===body);
 if(a.length!==1||b.length!==1||grip.length!==1)return block('unobserved-or-ambiguous');
 const f=face(a[0]),g=face(b[0]),c=face(grip[0]);
 const hands=grip[0].signals.filter(s=>s.name.startsWith('manipulator:')&&s.unit==='label'&&s.sigma===0&&s.value===1);
 const hand=hands.length===1?hands[0].name.slice(12):null;
 if(!f||!g||!c||!token(hand)||hand===body||hand===reference)return block('invalid-geometry');
 if(dot(f.normal,g.normal)>-.99)return block('orientation-unresolved');
 const displacement=g.point.map((x,i)=>x-f.point[i]),distanceM=norm(displacement);
 if(!Number.isFinite(distanceM)||distanceM<1e-6||dot(displacement,f.normal)<=0)return block('no-forward-gap');
 return {status:'hypothesis',reason:null,hypothesis:{observer:history.observer,tick,body,reference,manipulator:hand,gripPointM:c.point,gripNormal:c.normal,displacementM:displacement,distanceM,evidence:[a[0].id,b[0].id,grip[0].id]}};
}

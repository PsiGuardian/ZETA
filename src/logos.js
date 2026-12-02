// LOGOS: finite symbolic model search over *observed* measurements. No solver calls.
import {requirePhysicsPort} from './physics-port.js';
const copy=x=>structuredClone(x);
const ensure=(v,m)=>{if(!v)throw new RangeError('LOGOS: '+m);};
const int=x=>Number.isSafeInteger(x)&&x>=0;
export const LOGOS_VARIABLES=Object.freeze(['m0','m1','m2','m3','porosity','aspect','orientation','rho']);
const TRAIN=48, HOLD=16, MIN_TRAIN=8, MAX_TERMS=4;
const POLICIES=['observe','active','active-control'];
const TOL=.01; // N; conventional falsification diagnostic, not measurement uncertainty.
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const terms=Object.freeze([...LOGOS_VARIABLES.map((name,i)=>Object.freeze({name,indices:Object.freeze([i])})),...LOGOS_VARIABLES.flatMap((name,i)=>LOGOS_VARIABLES.slice(i).map((other,j)=>Object.freeze({name:`${name}*${other}`,indices:Object.freeze([i,i+j])})))]);
const basis=(x,k)=>terms[k].indices.reduce((v,i)=>v*x[i],1);
function validateX(x){ensure(Array.isArray(x)&&x.length===8&&x.every(Number.isFinite)&&x.slice(0,7).every(v=>v>=0&&v<=1)&&x[7]>0&&x[7]<=30,'observable domain');}
export function observables(design,density,physicsPort){const x=[...requirePhysicsPort(physicsPort).designInputs(design).map(g=>g/120),design.porosity,design.aspect/4,Number(design.orientation==='series'),density/1000];validateX(x);return x;}
// Group by the entire observable vector, so repeated inputs cannot straddle the split.
const keyOf=x=>JSON.stringify(x);
export function holdoutKey(key){let h=2166136261;for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619);return (h>>>0)%4===0;}
function criterion(sse,n,cost){return Math.log(Math.max(sse/n,1e-12))+cost*Math.log(n)/n;}
function fit(rows,selected){
 const n=rows.length, cols=[Array(n).fill(1),...selected.map(k=>rows.map(r=>basis(r.x,k)))], y=rows.map(r=>r.y), q=[], R=cols.map(()=>Array(cols.length).fill(0));
 // Modified Gram-Schmidt. Skip numerically dependent columns, no ill-conditioned inverse.
 for(let j=0;j<cols.length;j++){let v=cols[j].slice();for(let i=0;i<j;i++){R[i][j]=dot(q[i],v);v=v.map((a,k)=>a-R[i][j]*q[i][k]);}const norm=Math.sqrt(dot(v,v));if(norm<=1e-9*Math.max(1,Math.sqrt(dot(cols[j],cols[j]))))return null;R[j][j]=norm;q.push(v.map(a=>a/norm));}
 const coeff=q.map(v=>dot(v,y));for(let j=coeff.length-1;j>=0;j--){for(let k=j+1;k<coeff.length;k++)coeff[j]-=R[j][k]*coeff[k];coeff[j]/=R[j][j];}
 if(coeff.some(v=>!Number.isFinite(v)||Math.abs(v)>1e6))return null;
 const model={intercept:coeff[0],terms:selected.map((k,i)=>({basis:k,coefficient:coeff[i+1]}))};
 const sse=rows.reduce((s,r)=>s+(r.y-predictSymbolic(model,r.x))**2,0),cost=1+selected.reduce((s,k)=>s+terms[k].indices.length,0);
 return {...model,score:criterion(sse,n,cost),trainMSE:sse/n,complexity:cost};
}
export function predictSymbolic(model,x){validateX(x);return model.intercept+model.terms.reduce((s,t)=>s+t.coefficient*basis(x,t.basis),0);}
export function fitSymbolic(rows){
 ensure(Array.isArray(rows)&&rows.length<=TRAIN,'training budget');for(const r of rows){validateX(r.x);ensure(Number.isFinite(r.y)&&Math.abs(r.y)<=1e6,'measurement');}
 if(rows.length<MIN_TRAIN)return null;
 let selected=[],best=fit(rows,selected);const limit=Math.min(MAX_TERMS,Math.floor(rows.length/3)-1);
 for(let j=0;j<limit;j++){let next=best,kBest=-1;for(let k=0;k<terms.length;k++){if(selected.includes(k))continue;const candidate=fit(rows,[...selected,k]);if(candidate&&candidate.score<next.score-1e-10){next=candidate;kBest=k;}}if(kBest<0)break;selected.push(kBest);best=next;}
 return {...best,trainCount:rows.length,expression:[best.intercept.toPrecision(8),...best.terms.map(t=>`${t.coefficient>=0?'+':''}${t.coefficient.toPrecision(8)}*${terms[t.basis].name}`)].join(' ')};
}
const blank=()=>({train:[],holdout:[]});
const counters=()=>({observations:0,accepted:0,duplicates:0,forgotten:0,lost:0,predictions:0,squaredError:0,baselineSquaredError:0,refutations:0,choices:0});
function errors(model,rows,baseline){if(!model||!rows.length)return null;const squared=rows.reduce((s,r)=>s+(predictSymbolic(model,r.x)-r.y)**2,0),base=rows.reduce((s,r)=>s+(baseline-r.y)**2,0);return {count:rows.length,rmse:Math.sqrt(squared/rows.length),baselineRMSE:Math.sqrt(base/rows.length),refutations:rows.filter(r=>Math.abs(predictSymbolic(model,r.x)-r.y)>TOL).length};}
export class Logos {
 #cache=new Map(); #port;
 constructor(state,{policy='observe',physicsPort}={},completed=0){this.#port=requirePhysicsPort(physicsPort);ensure(POLICIES.includes(policy),'policy');this.policy=policy;this.startTick=state.tick;this.startCompleted=completed;this.memory=Object.fromEntries(state.agents.map(a=>[a.id,blank()]));this.totals=counters();}
 model(id){ensure(int(id)&&id>0,"agent ID");if(!this.memory[id])return null;if(!this.#cache.has(id))this.#cache.set(id,fitSymbolic(this.memory[id].train));return this.#cache.get(id);}
 // Called only on a completed HYDROS experiment, not on catalog entries or predicted outcomes.
 observe(id,result){const m=this.memory[id];ensure(m&&result.agentId===id,'agent provenance');const x=observables(result.specimen.design,result.fluidProbe.fluid.density,this.#port),key=keyOf(x),y=result.fluidProbe.netForce;ensure(Number.isFinite(y)&&Math.abs(y)<=1e6,'measurement');const isHold=holdoutKey(key),rows=isHold?m.holdout:m.train,t=this.totals;t.observations++;
 if(rows.some(r=>r.key===key)){t.duplicates++;return;}
 const model=this.model(id);if(model){const e=predictSymbolic(model,x)-y,b=mean(m.train.map(r=>r.y))-y;t.predictions++;t.squaredError+=e*e;t.baselineSquaredError+=b*b;if(Math.abs(e)>TOL)t.refutations++;}
 const limit=isHold?HOLD:TRAIN;if(rows.length===limit){rows.shift();t.forgotten++;}rows.push({key,x,y,density:result.fluidProbe.fluid.density,tick:result.tick,cell:result.cell,designId:this.#port.designId(result.specimen.design)});t.accepted++;if(!isHold)this.#cache.delete(id);
 }
 // No measurements of candidate outcomes. Novelty is the minimum squared distance to retained training conditions.
 choose(id,candidates,density){ensure(this.memory[id]&&candidates.length>0&&this.policy!=='observe','candidate pool');this.totals.choices++;if(this.policy==='active-control'||!this.memory[id].train.length)return candidates[0];const train=this.memory[id].train;let best=candidates[0],score=-1;for(const d of candidates){const x=observables(d,density,this.#port);const v=Math.min(...train.map(r=>x.reduce((s,a,i)=>s+(a-r.x[i])**2,0)));if(v>score){score=v;best=d;}}return best;}
 birth(id){this.memory[id]=blank();}
 finish(state){const live=new Set(state.agents.map(a=>String(a.id)));for(const id of Object.keys(this.memory))if(!live.has(id)){const m=this.memory[id];this.totals.lost+=m.train.length+m.holdout.length;delete this.memory[id];this.#cache.delete(Number(id));}}
 report(state,id){if(id!==undefined)ensure(int(id)&&id>0,"agent ID");const t=this.totals,ids=Object.keys(this.memory).map(Number),detail=id===undefined?null:this.memory[id];if(id!==undefined)ensure(detail,'unknown live agent');const model=detail?this.model(id):null;return copy({schema:1,tick:state.tick,startTick:this.startTick,policy:this.policy,variables:LOGOS_VARIABLES,target:'netForce (N)',totals:t,livingAgents:ids.length,eligibleAgents:ids.filter(i=>this.memory[i].train.length>=MIN_TRAIN).length,retained:ids.reduce((s,i)=>s+this.memory[i].train.length+this.memory[i].holdout.length,0),prequential:t.predictions?{count:t.predictions,rmse:Math.sqrt(t.squaredError/t.predictions),baselineRMSE:Math.sqrt(t.baselineSquaredError/t.predictions),refutations:t.refutations,toleranceN:TOL}:null,agent:detail?{id,trainCount:detail.train.length,holdoutCount:detail.holdout.length,model,evidence:detail,holdout:errors(model,detail.holdout,detail.train.length?mean(detail.train.map(r=>r.y)):0)}:null});}
 snapshot(){return copy({schema:1,policy:this.policy,startTick:this.startTick,startCompleted:this.startCompleted,memory:this.memory,totals:this.totals});}
 static restore(state,s,matter){ensure(s?.schema===1,'checkpoint schema');const l=new Logos(state,{policy:s.policy,physicsPort:matter.physicsPort});l.startTick=s.startTick;l.startCompleted=s.startCompleted;l.memory=copy(s.memory);l.totals=copy(s.totals);l.assert(state,matter);return l;}
 assert(state,matter){ensure(int(this.startTick)&&this.startTick<=state.tick&&int(this.startCompleted)&&this.startCompleted<=matter.totals.completed,'start');ensure(this.policy==='observe'||matter.policy==='random','active policy requires random discovery');const t=this.totals;for(const k of Object.keys(counters()))ensure(k.endsWith('Error')?Number.isFinite(t[k])&&t[k]>=0:int(t[k]),'counter '+k);ensure(t.observations===t.accepted+t.duplicates&&t.observations===matter.totals.completed-this.startCompleted&&t.predictions<=t.accepted&&t.refutations<=t.predictions&&t.choices<=matter.totals.attempts&&(this.policy==='observe'?t.choices===0:t.choices===t.observations),'ledger');let retained=0;ensure(Object.keys(this.memory).length===state.agents.length,'agent count');for(const a of state.agents){const m=this.memory[a.id];ensure(m,'agent memory');for(const [rows,limit,hold] of [[m.train,TRAIN,false],[m.holdout,HOLD,true]]){ensure(Array.isArray(rows)&&rows.length<=limit&&new Set(rows.map(r=>r.key)).size===rows.length,'memory bound');let previous=-1;for(const r of rows){validateX(r.x);ensure(r.key===keyOf(r.x)&&holdoutKey(r.key)===hold&&Number.isFinite(r.y)&&Math.abs(r.y)<=1e6&&int(r.tick)&&r.tick>=Math.max(a.born,this.startTick)&&r.tick<state.tick&&r.tick>previous&&int(r.cell)&&r.cell<state.cells.length&&Object.hasOwn(matter.catalog,r.designId)&&observables(matter.catalog[r.designId].design,r.density,this.#port).every((v,i)=>v===r.x[i]),'episode');
 // Audit only: re-evaluate retained, already completed measurements through HYDROS.
 const measured=this.#port.probeFluid(this.#port.evaluateDesign(matter.catalog[r.designId].design),{...this.#port.REFERENCE_FLUID,density:r.density}).netForce;ensure(Math.abs(measured-r.y)<=1e-12*Math.max(1,Math.abs(measured)),'measurement mismatch');previous=r.tick;}retained+=rows.length;}}
 ensure(t.accepted-t.forgotten-t.lost===retained,'memory balance');return true;}
}

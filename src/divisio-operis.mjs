// DIVISIO OPERIS: proposed dependency graph, locally witnessed completion, renewed consent.
import {participationState} from './participatio.mjs';
import {observedSequences} from './imitatio.mjs';
import {parameterEvidence} from './exploratio.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('DIVISIO OPERIS boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0;
export function divisionPlan(agreement,edges,tick){
 const p=agreement.proposal,s=participationState(agreement,tick),actors=p.contributions.map(c=>c.actor);
 check(Array.isArray(edges)&&edges.length<=20&&edges.every(e=>Array.isArray(e)&&e.length===2&&actors.includes(e[0])&&actors.includes(e[1])&&e[0]!==e[1])&&new Set(edges.map(e=>JSON.stringify(e))).size===edges.length);
 const pending=new Set(actors),order=[];while(pending.size){const next=[...pending].filter(a=>!edges.some(([x,y])=>y===a&&pending.has(x))).sort();check(next.length);order.push(next);next.forEach(a=>pending.delete(a));}
 return {invitationId:p.id,observer:p.proposer,tick,edges:cp(edges),order,status:s.status,executionAuthorized:false,interpretation:'proposed ordering, not a proven physical dependency'};
}
export function divisionProgress(agreement,plan,i,h,tick,completions=[]){
 const p=agreement.proposal,s=participationState(agreement,tick);
 check(i?.observer===h?.observer&&h.observer===plan.observer&&plan.invitationId===p.id&&nat(plan.tick)&&plan.tick<=tick);
 const reconstructed=divisionPlan(agreement,plan.edges,tick);check(JSON.stringify(reconstructed.order)===JSON.stringify(plan.order)&&Array.isArray(completions)&&completions.length<=p.contributions.length);
 const models=observedSequences(i,tick),done=new Map(),used=new Set();
 for(const x of completions){
  const c=p.contributions.find(c=>c.actor===x.actor),g=models.find(g=>g.sequence===x.sequence),m=g?.steps[0];
  check(c&&g?.length===1&&g.performerId===Number(c.actor.split(':').at(-1))&&g.subject===c.subject&&m.tick>=p.earliest&&m.tick<=p.latest&&['modality','operation','parameter','unit','value'].every(k=>m[k]===c[k])&&!done.has(c.actor)&&!used.has(g.sequence)&&plan.edges.filter(e=>e[1]===c.actor).every(([a])=>done.has(a)&&done.get(a).tick<m.tick));
  done.set(c.actor,{actor:c.actor,sequence:g.sequence,tick:m.tick});used.add(g.sequence);
 }
 const rows=p.contributions.map(c=>{
  const prior=done.get(c.actor);if(prior)return {...prior,status:'observed-completion'};
  const review=agreement.reviews.find(r=>r.observer===c.actor&&r.tick===tick&&r.status==='compatible'),state=s.contributions.find(x=>x.actor===c.actor);
  const local=c.actor===h.observer?h.rows.filter(r=>r.observer===h.observer&&r.tick===tick&&r.subject===c.subject&&r.kind==='affordance:'+c.operation).map(parameterEvidence).filter(Boolean):null;
  const accessible=local===null||local.length===1&&local[0].parameter===c.parameter&&local[0].unit===c.unit&&c.value>=local[0].min&&c.value<=local[0].max;
  const ready=tick>=p.earliest&&tick<=p.latest&&state.status==='compatible'&&review&&accessible&&plan.edges.filter(e=>e[1]===c.actor).every(([a])=>done.has(a)&&done.get(a).tick<tick);
  return {actor:c.actor,status:ready?'ready-hypothesis':'waiting'};
 });
 return {invitationId:p.id,tick,contributions:rows,completed:rows.every(r=>r.status==='observed-completion'),executionAuthorized:false,collectiveEffect:null};
}

// COMMUNITAS A: private proposals and separate host-only temporal diagnostics.
import {proposeCooperation} from './societas.mjs';
import {agendaCandidates} from './sapientia.mjs';
import {nexusCommunities} from './nexus.mjs';
const check=b=>{if(!b)throw RangeError('COMMUNITAS boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const order=(a,b)=>a<b?-1:a>b?1:0;
const ident=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
const copy=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const MAX_COMPLEMENTS=4;
// Reuse SOCIETAS admission for each candidate. Distinct operations and peers,
// one local objective with one destination. No action assignment or dispatch;
// participants still receive and independently evaluate native bilateral requests.
export function proposeCommunityCooperation(history,rows,frames,tick,physiology,policy={}){
 const first=proposeCooperation(history,rows,frames,tick,physiology,policy);
 if(first.status!=='proposed')return {status:first.status,proposal:null};
 for(const c of agendaCandidates(history.observer,frames)){
  if(c.urgency<=0)continue;
  const destinations=c.frame.context.sites.filter(s=>s.destination);
  if(destinations.length!==1)continue;
  const requests=[],peers=new Set(),operations=new Set();
  for(let i=0;i<MAX_COMPLEMENTS;i++){
   const eligible=rows.filter(r=>r.mode==='self'||!peers.has(r.teacher)&&!operations.has(r.action.operation));
   const next=proposeCooperation(history,eligible,[c.frame],tick,physiology,policy).request;
   if(!next)break;
   peers.add(next.recipient);operations.add(next.operation);requests.push(next);
  }
  if(requests.length>=2)return {status:'proposed',proposal:{version:1,observer:history.observer,tick,objective:copy(c.frame.objective),destination:destinations[0].id,requests,executionAuthorized:false}};
 }
 return {status:'no-local-multilateral-complement',proposal:null};
}
// A snapshot describes supplied observers only, not membership or actual group activity.
function snapshot(archives,tick){
 const g=nexusCommunities(archives,tick);
 return {tick,components:copy(g.components)};
}
export function assertCommunityHistory(history){
 check(history?.version===1&&Array.isArray(history.snapshots)&&history.snapshots.length>0);
 let last=-1,world=null;
 for(const s of history.snapshots){
  check(nat(s.tick)&&s.tick>last&&Array.isArray(s.components));last=s.tick;
  const seen=new Set();let first=null;
  for(const g of s.components){
   check(Array.isArray(g)&&g.length>0&&(first===null||order(first,g[0])<0));first=g[0];
   let previous=null;
   for(const a of g){
    const who=ident(a);check(who&&!seen.has(a)&&(previous===null||order(previous,a)<0)&&(world===null||world===who[1]));
    world=who[1];seen.add(a);previous=a;
   }
  }
 }
 return true;
}
export function updateCommunityHistory(previous,archives,tick){
 check(nat(tick));if(previous!==null){assertCommunityHistory(previous);check(tick>previous.snapshots.at(-1).tick);}
 const history={version:1,snapshots:[...copy(previous?.snapshots??[]),snapshot(archives,tick)]};
 assertCommunityHistory(history);return history;
}
const groups=s=>s.components.filter(g=>g.length>=2);
const overlap=(a,b)=>a.some(x=>b.includes(x));
// Many-to-many overlap avoids inventing permanent community identities.
// Missing observers are explicitly distinguished from observed isolation.
export function communityTransitions(history){
 assertCommunityHistory(history);const out=[];
 for(let i=1;i<history.snapshots.length;i++){
  const a=history.snapshots[i-1],b=history.snapshots[i],before=groups(a),after=groups(b);
  const oldNodes=new Set(a.components.flat()),newNodes=new Set(b.components.flat());
  const oldLinks=before.map(g=>after.map((h,j)=>overlap(g,h)?j:-1).filter(j=>j>=0));
  const newLinks=after.map(h=>before.map((g,j)=>overlap(g,h)?j:-1).filter(j=>j>=0));
  out.push({fromTick:a.tick,toTick:b.tick,missingObservers:[...oldNodes].filter(x=>!newNodes.has(x)).sort(order),newObservers:[...newNodes].filter(x=>!oldNodes.has(x)).sort(order),
   previous:before.map((members,j)=>({members,successors:oldLinks[j].map(k=>after[k]),status:members.some(x=>!newNodes.has(x))?'coverage-lost':oldLinks[j].length===0?'no-group-observed':oldLinks[j].length>1?'fragmented':eq(members,after[oldLinks[j][0]])?'unchanged':'membership-changed'})),
   current:after.map((members,j)=>({members,predecessors:newLinks[j].map(k=>before[k]),status:members.some(x=>!oldNodes.has(x))?'coverage-added':newLinks[j].length===0?'new-group-observed':newLinks[j].length>1?'merged':eq(members,before[newLinks[j][0]])?'unchanged':'membership-changed'}))});
 }
 return copy(out);
}

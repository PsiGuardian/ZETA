// SAPIENTIA: private agenda arbitration over measured local opportunities.
import {MaterialAgency} from './intelligentia.mjs';
const check=b=>{if(!b)throw RangeError('SAPIENTIA invalid local agenda');};
const order=(a,b)=>a<b?-1:a>b?1:0;
const copy=structuredClone;
export const objectiveKey=(observer,g)=>JSON.stringify(new MaterialAgency(observer,g).snapshot().objective);
// A capacity is a sensed bound in the same unit as the local metric, not a prescribed technology.
// Different dimensions are compared by a dimensionless conservative fraction of unmet capacity.
export function agendaCandidates(observer,frames){
 check(Array.isArray(frames)&&frames.length<=16);const seen=new Set();
 return Array.from(frames,f=>{
  const key=objectiveKey(observer,f?.objective),g=JSON.parse(key);
  check(!seen.has(key)&&Array.isArray(f.context?.sites)&&f.context.sites.length<=64&&Array.isArray(f.context.operations)&&Array.isArray(f.demonstrations??[])&&(f.demonstrations??[]).length<=16);seen.add(key);
  let urgency=0;
  for(const s of f.context.sites){
   check(typeof s.destination==='boolean'&&Number.isFinite(s.value)&&Number.isFinite(s.sigma)&&s.sigma>=0);
   if(!s.destination||s.capacity===undefined)continue;
   check(Number.isFinite(s.capacity)&&s.capacity>0&&s.value>=0&&s.value<=s.capacity);
   const ratio=g.direction===1?1-Math.min(1,(s.value+s.sigma)/s.capacity):Math.max(0,(s.value-s.sigma)/s.capacity);
   urgency=Math.max(urgency,ratio);
  }
  return {key,urgency,frame:copy(f)};
 }).sort((a,b)=>b.urgency-a.urgency||order(a.key,b.key));
}
export function chooseAgenda(observer,frames,{activeKey=null,knownKeys=[],limit=16}={}){
 const candidates=agendaCandidates(observer,frames);
 check(Array.isArray(knownKeys)&&knownKeys.length<=limit&&Number.isSafeInteger(limit)&&limit>0&&limit<=16);
 if(activeKey!==null){const r=candidates.find(x=>x.key===activeKey);return r?{status:'continue',...r}:{status:'suspended',key:activeKey};}
 const r=candidates.find(x=>x.urgency>0&&(knownKeys.includes(x.key)||knownKeys.length<limit));
 return r?{status:'selected',...r}:{status:'no-measured-goal'};
}
// Observer-private specialization is descriptive; no class, profession or inherited competence.
export function summarizePractice(rows){
 check(Array.isArray(rows)&&rows.length<=2048);const groups=new Map();
 for(const r of rows){
  const k=r.action.operation,g=groups.get(k)??{operation:k,personalSuccesses:0,personalFailures:0,witnesses:0,teachers:new Set()};
  if(r.mode==='self'){if(r.result==='positive')g.personalSuccesses++;else if(r.result==='negative')g.personalFailures++;}
  else if(r.mode==='witness'&&r.result==='positive'){g.witnesses++;if(r.teacher)g.teachers.add(r.teacher);}
  groups.set(k,g);
 }
 return [...groups.values()].map(g=>({...g,teachers:[...g.teachers].sort(order),status:g.personalSuccesses>=2&&g.personalSuccesses>g.personalFailures?'practiced':'tentative'})).sort((a,b)=>b.personalSuccesses-a.personalSuccesses||order(a.operation,b.operation));
}

// Coordinates are current observer-local measurements in the NATURA physical frame.
export function routeEvidence(history,{target,eventId},tick){
 const r=history?.rows?.find(x=>x.id===eventId&&x.subject===target&&x.tick===tick&&x.kind==='site-position:natura-world');
 if(!r)return null;
 const coordinates=['x','z'].map(k=>r.signals.find(s=>s.name===k&&s.unit==='m'&&s.sigma===0&&Number.isFinite(s.value)));
 return coordinates.every(Boolean)?{x:coordinates[0].value,z:coordinates[1].value}:null;
}
export function localRouteRequest(history,p,tick){
 if(p?.kind!=='navigate'||!['proposed','confirmed'].includes(p.dispatch)||p.observer!==history?.observer)return null;
 const r=history.rows.findLast(x=>x.tick===tick&&x.subject===p.target&&x.kind==='site-position:natura-world');
 const request={observer:p.observer,subject:p.subject,target:p.target,eventId:r?.id};
 return r&&routeEvidence(history,request,tick)?request:null;
}
// Never replace a survival excursion, manual action, inquiry or subjective motor effect.
export function materialRoutePlan(agent,plan,route,config,physical,{blocked=false}={}){
 if(!route||!plan||!physical||blocked||plan.action!=='explore'||plan.investigation||plan.kinesis||agent.natura?.activity!=='explore'||agent.age<18||agent.energy<62||agent.vita?.hydration<75||agent.vita?.satiety<72||agent.vita?.rest<40||agent.vita?.physiology?.hygiene<35)return plan;
 if(![agent.energy,agent.vita?.hydration,agent.vita?.satiety,agent.vita?.rest,agent.vita?.physiology?.hygiene].every(Number.isFinite))return plan;
 const target=physical.cellAt(config,route.position);
 if(!Number.isSafeInteger(target)||target<0||target>=config.width*config.height)return plan;
 return {...plan,target,site:structuredClone(route.position),materialRoute:{observer:route.observer,subject:route.subject,target:route.target}};
}

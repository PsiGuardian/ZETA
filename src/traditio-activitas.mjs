// TRADITIO ACTIVITAS: local reconstruction and host-only historical archive.
import {observedSequences,compareImitation,imitationCandidates} from './imitatio.mjs';
import {parameterEvidence} from './exploratio.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const check=b=>{if(!b)throw RangeError('TRADITIO ACTIVITAS boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0,copy=structuredClone,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),order=(a,b)=>a<b?-1:a>b?1:0;
const identity=x=>typeof x==='string'?x.match(/^(.*):human:([1-9][0-9]*)$/):null;
const number=a=>{const m=identity(a);check(m&&Number.isSafeInteger(Number(m[2])));return Number(m[2]);};
const key=(actor,sequence)=>JSON.stringify([actor,sequence]);
const signature=g=>JSON.stringify(g.steps.map(s=>[s.modality,s.operation,s.parameter,s.unit,s.value]));
const first=g=>g.steps[0].tick,last=g=>g.steps.at(-1).tick;
function slice(a,g){const ids=new Set(g.steps.map(s=>s.evidenceId));return {version:1,observer:a.observer,rows:copy(a.rows.filter(r=>ids.has(r.id)))};}
function complete(a,tick){const gs=observedSequences(a,tick);check(gs.length===1&&gs[0].length===a.rows.length);return gs[0];}
function willing(p,{willingness,draw,busy=false,controlled=false}={}){
 check(typeof busy==='boolean'&&typeof controlled==='boolean'&&Number.isFinite(willingness)&&willingness>=0&&willingness<=1&&Number.isFinite(draw)&&draw>=0&&draw<1);
 return !busy&&!controlled&&Number.isFinite(p?.energy)&&nativeExperimentalGoal({energy:p.energy,vita:p}).deficit<=65&&draw<willingness;
}
export function demonstrationProposal(a,h,tick,sequence,subject,p,policy){
 check(a?.observer===h?.observer&&nat(tick)&&Array.isArray(h.rows)&&h.rows.length<=4096);
 if(!willing(p,policy))return null;
 const g=observedSequences(a,tick).find(x=>x.sequence===sequence&&x.performerId===number(a.observer)&&last(x)<tick);if(!g)return null;
 const steps=[];
 for(const s of g.steps){
  const ps=h.rows.filter(r=>r.observer===a.observer&&r.tick===tick&&r.subject===subject&&r.kind==='affordance:'+s.operation).map(parameterEvidence).filter(Boolean);
  if(ps.length!==1||ps[0].parameter!==s.parameter||ps[0].unit!==s.unit)return null;
  const x=ps[0];steps.push({modality:s.modality,operation:s.operation,parameter:s.parameter,unit:s.unit,value:Math.max(x.min,Math.min(x.max,s.value)),sourceEvidence:s.evidenceId,affordanceEvidence:x.id});
 }
 return {actor:a.observer,sequence,subject,tick,steps,status:'hypothesis-only',executionAuthorized:false};
}
export function traditionReconstruction(a,h,tick,model,p,policy){
 check(a?.observer===h?.observer&&nat(tick));if(!willing(p,policy))return null;
 return imitationCandidates(a,h,tick).find(c=>c.model===model)??null;
}
function performance(e,tick){
 const g=complete(e,tick);check(g.performerId===number(e.observer));
 return {id:key(e.observer,g.sequence),actor:e.observer,sequence:g.sequence,firstTick:first(g),lastTick:last(g),signature:signature(g),evidence:copy(e)};
}
function association(a,model,realization,tick){
 const gs=observedSequences(a,tick),m=gs.find(g=>g.sequence===model),r=gs.find(g=>g.sequence===realization);
 check(m&&r);const comparison=compareImitation(a,tick,model,realization);
 return {source:key(identity(a.observer)[1]+':human:'+m.performerId,model),destination:key(a.observer,realization),learner:a.observer,model,realization,variantObserved:comparison.variantObserved,witness:slice(a,m)};
}
// Host explicitly selects locally evidenced associations; no inference from
// matching signatures alone. Source self-observation and learner witness must
// have the same sequence identifier, step times and descriptors within error.
function verifyLink(e,byId,tick){
 const parent=byId.get(e.source),child=byId.get(e.destination);check(parent&&child&&parent.actor!==child.actor&&child.actor===e.learner);
 const m=complete(e.witness,tick),p=complete(parent.evidence,tick),c=complete(child.evidence,tick);
 check(e.witness.observer===child.actor&&identity(parent.actor)[1]===identity(child.actor)[1]&&number(parent.actor)===m.performerId&&m.sequence===p.sequence&&m.subject===p.subject&&m.length===p.length&&last(m)<first(c));
 check(m.steps.every((s,i)=>{const t=p.steps[i];return s.tick===t.tick&&s.modality===t.modality&&s.operation===t.operation&&s.parameter===t.parameter&&s.unit===t.unit&&Math.max(s.value-s.sigma,t.value-t.sigma)<=Math.min(s.value+s.sigma,t.value+t.sigma);}));
 const a={version:1,observer:child.actor,rows:[...copy(e.witness.rows),...copy(child.evidence.rows)].sort((a,b)=>a.tick-b.tick||order(a.id,b.id))};
 check(eq(e,association(a,e.model,e.realization,tick)));
}
export function assertTraditionHistory(h){
 check(h?.version===1&&nat(h.tick)&&Array.isArray(h.performances)&&Array.isArray(h.associations));
 const byId=new Map(),dest=new Set();let world=null;
 for(const p of h.performances){check(eq(p,performance(p.evidence,h.tick))&&!byId.has(p.id));const w=identity(p.actor)[1];check(world===null||world===w);world=w;byId.set(p.id,p);}
 for(const e of h.associations){check(!dest.has(e.destination));verifyLink(e,byId,h.tick);dest.add(e.destination);}
 return true;
}
export function updateTraditionHistory(previous,archives,tick,links=[]){
 check(nat(tick)&&Array.isArray(archives)&&Array.isArray(links));if(previous){assertTraditionHistory(previous);check(tick>previous.tick);}
 const h=previous?copy(previous):{version:1,tick,performances:[],associations:[]};h.tick=tick;
 const byId=new Map(h.performances.map(p=>[p.id,p])),byObserver=new Map();
 for(const a of archives){check(!byObserver.has(a.observer));byObserver.set(a.observer,a);
  for(const g of observedSequences(a,tick).filter(g=>g.performerId===number(a.observer))){
   const p=performance(slice(a,g),tick),old=byId.get(p.id);
   if(old)check(eq(old,p));else {h.performances.push(p);byId.set(p.id,p);}
  }
 }
 for(const l of links){const a=byObserver.get(l.learner);check(a);const e=association(a,l.model,l.realization,tick);verifyLink(e,byId,tick);h.associations.push(e);}
 h.performances.sort((a,b)=>a.lastTick-b.lastTick||order(a.id,b.id));
 h.associations.sort((a,b)=>order(a.destination,b.destination));assertTraditionHistory(h);return h;
}
export function traditionReport(h,{gap=64}={}){
 assertTraditionHistory(h);check(nat(gap)&&gap>0);
 const groups=new Map(),returns=[],depth=new Map(),parents=new Map(h.associations.map(e=>[e.destination,e.source]));
 for(const p of [...h.performances].sort((a,b)=>a.firstTick-b.firstTick||order(a.id,b.id))){
  const old=groups.get(p.signature);if(old&&p.firstTick-old.lastTick>=gap)returns.push({prior:old.id,current:p.id,gapTicks:p.firstTick-old.lastTick});
  if(!old||p.lastTick>old.lastTick)groups.set(p.signature,p);
  depth.set(p.id,parents.has(p.id)?(depth.get(parents.get(p.id))??0)+1:0);
 }
 return {performanceCount:h.performances.length,associationCount:h.associations.length,maxAssociationDepth:Math.max(0,...depth.values()),returns,interpretation:'observed cultural associations and gaps; not biological genealogy, causal transmission or proven extinction'};
}

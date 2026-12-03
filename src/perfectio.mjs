// PERFECTIO: compare across campaigns only with identical provider, checkpoint and goals.
import {assertSynergia} from './synergia.mjs';
import {compositeAlternatives} from './inventio-composita.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('PERFECTIO boundary');},canon=x=>Array.isArray(x)?x.map(canon):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canon(x[k])])):x,key=x=>JSON.stringify(canon(x));
export function comparableFrontier(a,tick,experienceId,contextId){
 assertSynergia(a,a.observer,tick);
 const anchor=a.rows.find(r=>r.id===experienceId),idx=anchor?.report.contexts.findIndex(c=>c.id===contextId);
 if(!anchor||idx<0)return [];
 const context=anchor.contextDigests[idx],goals=key(anchor.report.objectives),groups=new Map();
 for(const row of a.rows){
  if(row.providerDigest!==anchor.providerDigest||key(row.report.objectives)!==goals)continue;
  for(const [i,c] of row.report.contexts.entries()){
   if(row.contextDigests[i]!==context)continue;
   for(const r of row.report.results.filter(r=>r.contextId===c.id)){
    const p=row.programs?.find(p=>p.id===r.candidateId);if(!p)continue;
    const k=key(p.program),g=groups.get(k)??{program:cp(p.program),samples:[]};
    g.samples.push({experienceId:row.id,contextId:c.id,candidateId:r.candidateId,provenance:row.provenance,status:r.status,workUJ:r.workUJ,durationS:r.durationS,reason:r.reason??null});groups.set(k,g);
   }
  }
 }
 const all=[...groups.values()].map(g=>{const effective=g.samples.every(s=>s.status==='effective');return {...g,effective,workIntervalUJ:effective?[Math.min(...g.samples.map(s=>s.workUJ)),Math.max(...g.samples.map(s=>s.workUJ))]:null,durationIntervalS:effective?[Math.min(...g.samples.map(s=>s.durationS)),Math.max(...g.samples.map(s=>s.durationS))]:null};});
 return all.map(g=>({...g,nonDominated:g.effective&&!all.some(q=>q.effective&&q.workIntervalUJ[1]<=g.workIntervalUJ[0]&&q.durationIntervalS[1]<=g.durationIntervalS[0]&&(q.workIntervalUJ[1]<g.workIntervalUJ[0]||q.durationIntervalS[1]<g.durationIntervalS[0])),contextDigest:context,providerDigest:anchor.providerDigest,objectives:cp(anchor.report.objectives),interpretation:'finite observed cost intervals; no inferred resistance or general superiority'}));
}
export function perfectioVariants(a,h,tick,options){
 const variants=compositeAlternatives(a,h,tick,options),known=new Set(a.rows.flatMap(r=>(r.programs??[]).map(p=>key(p.program))));
 return variants.filter(v=>!known.has(key(v.program))).map(v=>({...v,optimizationGoal:'experimental comparison required',executionAuthorized:false}));
}

// EXPERIMENTATIO: voluntary bounded detached comparison candidate.
import {perfectioVariants} from './perfectio.mjs';
import {assertSynergia} from './synergia.mjs';
import {nativeExperimentalGoal} from './experimentum.mjs';
const cp=structuredClone,check=b=>{if(!b)throw RangeError('EXPERIMENTATIO boundary');},nat=x=>Number.isSafeInteger(x)&&x>=0;
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x,eq=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
export function experimentProposal(a,h,tick,options,phys,{willingness,draw,busy=false,controlled=false,maxWorkUJ,maxDurationS,maxVariants=3}={}){
 check(a?.observer===h?.observer&&nat(tick)&&nat(maxWorkUJ)&&Number.isFinite(maxDurationS)&&maxDurationS>=0&&maxDurationS<=32&&nat(maxVariants)&&maxVariants>=1&&maxVariants<=7&&Number.isFinite(willingness)&&willingness>=0&&willingness<=1&&Number.isFinite(draw)&&draw>=0&&draw<1&&typeof busy==='boolean'&&typeof controlled==='boolean');
 assertSynergia(a,a.observer,tick);
 if(busy||controlled||!Number.isFinite(phys?.energy)||nativeExperimentalGoal({energy:phys.energy,vita:phys}).deficit>65||draw>=willingness)return null;
 const x=a.rows.find(r=>r.id===options.experienceId&&r.tick<tick),source=x?.programs?.find(p=>p.id===options.candidateId),idx=x?.report.contexts.findIndex(c=>c.id===options.contextId);
 if(!source||idx<0)return null;
 const cost=p=>Array.isArray(p.budgets)&&p.budgets.every(b=>nat(b.maxWorkUJ))?p.budgets.reduce((n,b)=>n+b.maxWorkUJ,0):Infinity;
 const fits=p=>p.id===undefined&&p.expectedRevision===undefined&&nat(p.maxCommands)&&p.maxCommands>0&&p.maxCommands<=128&&Number.isFinite(p.maxDurationS)&&p.maxDurationS>=0&&p.maxDurationS<=maxDurationS&&cost(p)<=maxWorkUJ;
 if(!fits(source.program))return null;
 const variants=perfectioVariants(a,h,tick,options).filter(v=>fits(v.program));
 if(!variants.length)return null;
 const selected=[],offset=Math.floor(draw/willingness*variants.length);let commands=source.program.maxCommands;
 for(let k=0;k<variants.length&&selected.length<maxVariants;k++){const v=variants[(offset+k)%variants.length];if(commands+v.program.maxCommands<=512){selected.push(v);commands+=v.program.maxCommands;}}
 if(!selected.length)return null;
 const campaign={version:1,id:'experiment:'+tick,objectives:cp(x.report.objectives),maxWorkUJ,maxDurationS,candidates:[{id:'baseline',program:cp(source.program)},...selected.map((v,k)=>({id:'variant-'+k,program:cp(v.program)}))]};
 return {observer:a.observer,tick,contextDigest:x.contextDigests[idx],providerDigest:x.providerDigest,sourceProvenance:x.provenance,sourceExperienceId:x.id,campaign,variants:cp(selected),executionAuthorized:false,status:'detached-experiment-hypothesis'};
}
export function experimentOutcome(a,tick,proposal,experienceId){
 assertSynergia(a,a.observer,tick);const x=a.rows.find(r=>r.id===experienceId),p=proposal;
 if(!x||p.observer!==a.observer||x.tick<p.tick||x.providerDigest!==p.providerDigest||x.contextDigests.length!==1||x.contextDigests[0]!==p.contextDigest||!eq(x.programs,p.campaign.candidates)||!eq(x.report.objectives,p.campaign.objectives)||x.report.campaignId!==p.campaign.id)return null;
 return {experienceId,provenance:x.provenance,results:cp(x.report.results),status:'matching-observed-campaign',executionAuthorized:false};
}

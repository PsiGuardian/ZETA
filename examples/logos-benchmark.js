import {ZetaEngine,VERSION,holdoutKey,observables,predictSymbolic} from '../src/index.js';
import {normalizeDesign,designId,evaluateDesign,probeFluid,DESIGN_SPACE,REFERENCE_FLUID} from '../src/physics-port.js';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const seeds=Number(process.argv[2]??4),ticks=Number(process.argv[3]??128),dir=process.argv[4]??'results/logos';
if(!Number.isInteger(seeds)||seeds<1||seeds>100||!Number.isInteger(ticks)||ticks<1||ticks>20000)throw Error('Usage: logos-benchmark.js seeds ticks output-dir');
// Offline test bank: fixed held-out feature keys. HYDROS queries here never enter simulation.
const bankMap=new Map();for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(const fraction of DESIGN_SPACE.fractions)for(const porosity of DESIGN_SPACE.porosities)for(const aspect of DESIGN_SPACE.aspects)for(const orientation of DESIGN_SPACE.orientations){const d=normalizeDesign({a,b,fraction,porosity,aspect,orientation});for(const density of [600,1000,1500]){const x=observables(d,density),key=JSON.stringify(x);if(holdoutKey(key)&&!bankMap.has(key))bankMap.set(key,{x,y:probeFluid(evaluateDesign(d),{...REFERENCE_FLUID,density}).netForce});}}
const bank=[...bankMap.values()],rows=[];let passiveChecks=0,pairedStates=0;
const mean=xs=>xs.length?xs.reduce((s,v)=>s+v,0)/xs.length:null;
const policies=['observe','active-control','active'];
for(let seed=1;seed<=seeds;seed++)for(const mode of ['random','grh','theta']){
 const config={seed,mode,width:4,height:4,initialPopulation:32,maxPopulation:80,maxTicks:ticks};
 const make=policy=>{const e=new ZetaEngine(config);e.enableMatter({policy:'random'});e.enableEntropy();if(policy)e.enableLogos({policy});for(const cell of e.state.cells)e.setFluidField(cell.id,{...REFERENCE_FLUID,density:[600,1000,1500][cell.id%3]});e.step(ticks);e.assertInvariants();return e;};
 const worlds=policies.map(make),legacy=make(null);const s=worlds[0].snapshot();delete s.logos;assert.deepEqual(s,legacy.snapshot());passiveChecks++;
 for(const e of worlds){assert.deepEqual(e.state,worlds[0].state);assert.deepEqual(e.entropyReport(),worlds[0].entropyReport());pairedStates++;}
 const common=worlds[0].state.agents.map(a=>a.id).filter(id=>worlds.every(e=>e._logos.model(id))); // matched living eligible agents only; report count.
 for(const [j,e] of worlds.entries()){const l=e.logosReport(),m=e.matterReport(),t=l.totals;let n=0,sse=0,base=0,hn=0,hsse=0,hbase=0;
 for(const id of common){const mem=e._logos.memory[id],model=e._logos.model(id),avg=mean(mem.train.map(r=>r.y));for(const r of bank){sse+=(predictSymbolic(model,r.x)-r.y)**2;base+=(avg-r.y)**2;n++;}}
 for(const a of e.state.agents){const h=e.logosReport(a.id).agent.holdout;if(h){hn+=h.count;hsse+=h.count*h.rmse**2;hbase+=h.count*h.baselineRMSE**2;}}
 rows.push({seed,mode,policy:policies[j],population:l.livingAgents,eligible:l.eligibleAgents,completed:m.totals.completed,heatJ:m.heatSpentJ,distinctDesigns:m.totals.novel,accepted:t.accepted,duplicates:t.duplicates,prequentialCount:t.predictions,prequentialSSE:t.squaredError,prequentialBaselineSSE:t.baselineSquaredError,refutations:t.refutations,holdoutCount:hn,holdoutSSE:hsse,holdoutBaselineSSE:hbase,matchedAgents:common.length,bankCases:n,bankSSE:sse,bankBaselineSSE:base});}}
const summary={version:VERSION,seeds,ticks,simulations:rows.length,legacyControls:passiveChecks,pairedStateChecks:pairedStates,bankSize:bank.length,policies:{}};
for(const p of policies){const r=rows.filter(x=>x.policy===p),sum=k=>r.reduce((s,x)=>s+x[k],0),rmse=(k,n)=>sum(n)?Math.sqrt(sum(k)/sum(n)):null;summary.policies[p]={completed:sum('completed'),heatJ:sum('heatJ'),meanDistinctDesigns:mean(r.map(x=>x.distinctDesigns)),meanEligibleAgents:mean(r.map(x=>x.eligible)),accepted:sum('accepted'),duplicates:sum('duplicates'),prequentialCount:sum('prequentialCount'),prequentialRMSE:rmse('prequentialSSE','prequentialCount'),prequentialBaselineRMSE:rmse('prequentialBaselineSSE','prequentialCount'),refutations:sum('refutations'),holdoutCount:sum('holdoutCount'),holdoutRMSE:rmse('holdoutSSE','holdoutCount'),holdoutBaselineRMSE:rmse('holdoutBaselineSSE','holdoutCount'),matchedAgents:sum('matchedAgents'),bankCases:sum('bankCases'),bankRMSE:rmse('bankSSE','bankCases'),bankBaselineRMSE:rmse('bankBaselineSSE','bankCases')};}
mkdirSync(dir,{recursive:true});writeFileSync(`${dir}/benchmark.json`,JSON.stringify({summary,rows},null,2));const keys=Object.keys(rows[0]);writeFileSync(`${dir}/benchmark.csv`,keys.join(',')+'\n'+rows.map(r=>keys.map(k=>r[k]).join(',')).join('\n')+'\n');console.log(JSON.stringify(summary,null,2));

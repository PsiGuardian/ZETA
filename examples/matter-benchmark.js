import {ZetaEngine,VERSION,MODES,MATTER_OBJECTIVES} from '../src/index.js';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const seeds=Number(process.argv[2]??12),ticks=Number(process.argv[3]??816),dir=process.argv[4]??'results/matter';
if(!Number.isInteger(seeds)||seeds<1||seeds>1000||!Number.isInteger(ticks)||ticks<1||ticks>20000)throw new Error('Usage: matter-benchmark.js seeds ticks output-dir');
const mean=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
function stat(xs){const a=xs.filter(Number.isFinite),m=mean(a);return {n:a.length,mean:m,sd:a.length>1?Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1)):null};}
const rows=[];let pairedLegacyChecks=0;
for(let seed=1;seed<=seeds;seed++)for(const mode of MODES){let previous=null;for(const policy of ['random','adaptive']){const e=new ZetaEngine({seed,mode});e.enableEntropy();e.enableMatter({policy});e.step(ticks);e.assertInvariants();const r=e.matterReport(),s=e.summary();const legacy={state:e.state,entropy:e.entropyReport()};if(previous){assert.deepEqual(legacy,previous);pairedLegacyChecks++;}previous=legacy;
 rows.push({seed,mode,policy,population:s.population,opportunities:s.opportunities,...r.totals,livingDesigns:r.livingDesigns,knowledgeIncidences:r.knowledgeIncidences,stockG:r.stockG,spentG:r.spentG,heatSpentJ:r.heatSpentJ,...Object.fromEntries(MATTER_OBJECTIVES.map(k=>['best_'+k,r.best[k]?.score??null]))});}}
const keys=Object.keys(rows[0]),metrics=keys.filter(k=>!['seed','mode','policy'].includes(k)),summary={version:VERSION,seeds,ticks,pairedLegacyChecks,byMode:{},pooledDescriptive:{},pairedByMode:{}};
for(const mode of MODES){summary.byMode[mode]={};for(const policy of ['random','adaptive'])summary.byMode[mode][policy]=Object.fromEntries(metrics.map(k=>[k,stat(rows.filter(r=>r.mode===mode&&r.policy===policy).map(r=>r[k]))]));summary.pairedByMode[mode]=Object.fromEntries(metrics.map(k=>[k,stat(rows.filter(r=>r.mode===mode&&r.policy==='adaptive').map(r=>{const b=rows.find(x=>x.mode===mode&&x.seed===r.seed&&x.policy==='random')[k];return Number.isFinite(b)&&Number.isFinite(r[k])?r[k]-b:null;}))]));}
for(const policy of ['random','adaptive'])summary.pooledDescriptive[policy]=Object.fromEntries(metrics.map(k=>[k,stat(rows.filter(r=>r.policy===policy).map(r=>r[k]))]));
mkdirSync(dir,{recursive:true});writeFileSync(`${dir}/matter-benchmark.json`,JSON.stringify({summary,rows},null,2));writeFileSync(`${dir}/matter-benchmark.csv`,keys.join(',')+'\n'+rows.map(r=>keys.map(k=>r[k]??'').join(',')).join('\n')+'\n');console.log(JSON.stringify({version:VERSION,seeds,ticks,pairedLegacyChecks,pooledDescriptive:summary.pooledDescriptive},null,2));

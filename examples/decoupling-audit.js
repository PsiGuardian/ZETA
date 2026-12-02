import {ZetaEngine,MODES} from '../src/index.js';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
const oldRoot=process.argv[2];if(!oldRoot)throw Error('Usage: node examples/decoupling-audit.js /path/to/ZETA-0.6.0 [seeds]');
const {ZetaEngine:Old}=await import(pathToFileURL(resolve(oldRoot,'src/index.js')).href);
const seeds=Number(process.argv[3]??3);if(!Number.isSafeInteger(seeds)||seeds<1||seeds>100)throw Error('seeds 1–100');
let checkpoints=0,migrations=0,simulations=0;const same=(a,b)=>{const s=a.snapshot();s.version=b.snapshot().version;assert.deepEqual(s,b.snapshot());assert.deepEqual(a.matterReport(),b.matterReport());};
for(let seed=1;seed<=seeds;seed++)for(const mode of MODES)for(const policy of ['random','adaptive']){const a=new Old({seed,mode}),b=new ZetaEngine({seed,mode});a.enableEntropy();b.enableEntropy();a.enableMatter({policy});b.enableMatter({policy});for(const engine of [a,b])engine.setFluidField(0,{density:998,viscosity:.001,temperature:295,velocity:[.1,.2,0]});let restored;for(let i=0;i<4;i++){a.step(64);b.step(64);same(a,b);checkpoints++;if(i===1){restored=ZetaEngine.restore(a.snapshot());same(a,restored);migrations++;}else if(i>1){restored.step(64);same(a,restored);migrations++;}}b.assertInvariants();simulations++;}
const report={baseline:'0.6.0',candidate:'0.6.1',seeds,simulations,ticksPerSimulation:256,checkpoints,migrations,node:process.version,result:'pass'};mkdirSync('results/decoupling',{recursive:true});writeFileSync('results/decoupling/compatibility.json',JSON.stringify(report,null,2)+'\n');console.log(report);

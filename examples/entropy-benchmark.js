import {ZetaEngine,VERSION,MODES} from '../src/index.js';
import {mkdirSync,writeFileSync} from 'node:fs';
const seeds=Number(process.argv[2]??12),ticks=Number(process.argv[3]??816),dir=process.argv[4]??'results';
if(!Number.isInteger(seeds)||seeds<1||seeds>1000||!Number.isInteger(ticks)||ticks<8||ticks>20000||ticks%8)throw new Error('Usage: entropy-benchmark.js seeds ticks(multiple of 8) output-dir');
const rows=[];const mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
const fields=['effectiveKnowledge','spatialMI','individualMI','withinCellMI','repertoireEntropy','fragileFraction','meanHolders','largestComponentFraction'];
for(let seed=1;seed<=seeds;seed++)for(const mode of MODES){const e=new ZetaEngine({seed,mode});e.enableEntropy();const samples=[];for(let t=0;t<ticks;t+=8){e.step(8);samples.push(e.entropyReport());}e.assertInvariants();const r=samples.at(-1),s=e.summary();rows.push({seed,mode,population:s.population,opportunities:s.opportunities,...Object.fromEntries(fields.map(k=>[k,r[k]])),...Object.fromEntries(fields.map(k=>['time_'+k,mean(samples.map(x=>x[k]))])),...r.totals,inheritanceCoverage:r.inheritanceCoverage,currentlyAbsent:r.currentlyAbsent,previouslySeen:r.previouslySeen});}
const keys=Object.keys(rows[0]),numeric=keys.filter(k=>!['seed','mode'].includes(k));
const stat=a=>{a=a.filter(Number.isFinite);const m=a.length?mean(a):null;return {n:a.length,mean:m,sd:a.length>1?Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1)):null};};
const summary={version:VERSION,seeds,ticks,samplingPeriod:8,modeMeans:{},pairedDifferences:{}};
for(const mode of MODES)summary.modeMeans[mode]=Object.fromEntries(numeric.map(k=>[k,stat(rows.filter(r=>r.mode===mode).map(r=>r[k]))]));
for(const base of ['theta-control','theta-schoenfeld','random'])summary.pairedDifferences['theta-'+base]=Object.fromEntries(numeric.map(k=>[k,stat(rows.filter(r=>r.mode==='theta').map(r=>{const b=rows.find(x=>x.seed===r.seed&&x.mode===base)[k];return Number.isFinite(b)&&Number.isFinite(r[k])?r[k]-b:null;}))]));
mkdirSync(dir,{recursive:true});writeFileSync(`${dir}/entropy-benchmark.json`,JSON.stringify({summary,rows},null,2));writeFileSync(`${dir}/entropy-benchmark.csv`,keys.join(',')+'\n'+rows.map(r=>keys.map(k=>r[k]??'').join(',')).join('\n')+'\n');console.log(JSON.stringify(summary,null,2));

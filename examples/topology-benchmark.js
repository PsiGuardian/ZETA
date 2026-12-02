import {ZetaEngine,VERSION,MODES,topologyOverlap} from '../src/index.js';
import {mkdirSync,writeFileSync} from 'node:fs';
const seeds=Number(process.argv[2]??12),ticks=Number(process.argv[3]??816),dir=process.argv[4]??'results',period=Number(process.argv[5]??48);
if(!Number.isInteger(seeds)||seeds<1||seeds>1000||!Number.isInteger(ticks)||ticks<8||ticks>20000||!Number.isInteger(period)||period<1||ticks%period)throw new Error('Usage: topology-benchmark.js seeds ticks(multiple of period) output-dir period');
const mean=a=>{const b=a.filter(Number.isFinite);return b.length?b.reduce((s,n)=>s+n,0)/b.length:null;};
const stat=a=>{const b=a.filter(Number.isFinite),m=mean(b);return {n:b.length,mean:m,sd:b.length>1?Math.sqrt(b.reduce((s,x)=>s+(x-m)**2,0)/(b.length-1)):null};};
const fields=['population','edges','beta0','beta1','finiteH1','essentialH1','largestComponentFraction','isolatedFraction','articulationFraction','bridgeFraction','graphCycleRank','culturalLossFraction','mutualEdgeFraction','edgeJaccard','restrictedH1Area'];
const rows=[];
for(let seed=1;seed<=seeds;seed++)for(const mode of MODES){
  const e=new ZetaEngine({seed,mode});e.enableEntropy();let previous=e.topologyReport(),samples=[];
  for(let t=0;t<ticks;t+=period){e.step(period);const r=e.topologyReport(),mutual=e.topologyReport({projection:'mutual'}),culture=e.entropyReport(),o=topologyOverlap(previous,r);previous=r;
    samples.push({population:r.population,edges:r.edges.length,beta0:r.beta0,beta1:r.beta1,finiteH1:r.finiteH1,essentialH1:r.essentialH1,largestComponentFraction:r.largestComponentFraction,isolatedFraction:r.population?r.isolated/r.population:0,articulationFraction:r.population?r.articulationIds.length/r.population:0,bridgeFraction:r.edges.length?r.bridges.length/r.edges.length:0,graphCycleRank:r.graphCycleRank,culturalLossFraction:culture.livingKnowledge?r.lostIfAllArticulationsRemoved.length/culture.livingKnowledge:null,mutualEdgeFraction:r.edges.length?mutual.edges.length/r.edges.length:null,edgeJaccard:o.jaccard,restrictedH1Area:r.curve.reduce((s,x)=>s+x.beta1,0)});
  }
  e.assertInvariants();rows.push({seed,mode,opportunities:e.summary().opportunities,...samples.at(-1),...Object.fromEntries(fields.map(k=>['time_'+k,mean(samples.map(x=>x[k]))]))});
}
const keys=Object.keys(rows[0]),numeric=keys.filter(k=>!['seed','mode'].includes(k));
const summary={version:VERSION,seeds,ticks,samplingPeriod:period,projection:'max',threshold:1,modeMeans:{},pairedDifferences:{}};
for(const mode of MODES)summary.modeMeans[mode]=Object.fromEntries(numeric.map(k=>[k,stat(rows.filter(r=>r.mode===mode).map(r=>r[k]))]));
for(const base of ['random','theta-control','theta-schoenfeld'])summary.pairedDifferences['theta-vs-'+base]=Object.fromEntries(numeric.map(k=>[k,stat(rows.filter(r=>r.mode==='theta').map(r=>{const v=rows.find(x=>x.mode===base&&x.seed===r.seed)[k];return Number.isFinite(v)&&Number.isFinite(r[k])?r[k]-v:null;}))]));
mkdirSync(dir,{recursive:true});writeFileSync(`${dir}/topology-benchmark.json`,JSON.stringify({summary,rows},null,2));writeFileSync(`${dir}/topology-benchmark.csv`,keys.join(',')+'\n'+rows.map(r=>keys.map(k=>r[k]??'').join(',')).join('\n')+'\n');console.log(JSON.stringify(summary,null,2));

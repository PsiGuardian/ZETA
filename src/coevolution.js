import {uniform} from './arithmetic.js';
const copy=x=>JSON.parse(JSON.stringify(x));
const check=(v,m)=>{if(!v)throw Error('Coevolution: '+m);};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const SCALE=1000,HISTORY=128;
export const COEVOLUTION_POLICIES=Object.freeze(['observe','genetic','cultural','coupled']);
const trait=x=>nat(x)&&x<=SCALE;
const sum=a=>a.reduce((s,x)=>s+x,0);
const counters=()=>({births:0,deaths:0,pricedTicks:0,undefinedTicks:0,mutatedBirths:0,localLessons:0,localGifts:0,institutionalGifts:0,energyCost:0,selection:0,transmission:0,delta:0});
// One prior agent can contribute itself (survival) and any newborns. Integer sums
// give a common denominator; no division by zero at extinction or empty worlds.
export function priceTransition(before,after){
 const old=new Map();for(const p of before){check(nat(p.id)&&p.id>0&&trait(p.g)&&!old.has(p.id),'prior trait');old.set(p.id,p.g);}
 let survivorSum=0,parentSum=0,nextSum=0,survivors=0,births=0;const ids=new Set();
 for(const p of after){check(nat(p.id)&&p.id>0&&trait(p.g)&&!ids.has(p.id),'descendant trait');ids.add(p.id);const survives=old.has(p.id),parent=survives?p.id:p.parent;check(old.has(parent),'missing ancestor');const g=old.get(parent);if(survives){check(g===p.g,'somatic mutation');survivors++;survivorSum+=g;}else{births++;parentSum+=g;}nextSum+=p.g;}
 const n=old.size,m=after.length,oldSum=sum([...old.values()]);const result={n,m,survivors,births,deaths:n-survivors,oldSum,nextSum,survivorSum,parentSum};
 if(!n||!m)return {...result,price:null};
 const denominator=n*m*SCALE, survival=survivorSum*n-oldSum*survivors, fertility=parentSum*n-oldSum*births, transmission=(nextSum-survivorSum-parentSum)*n,delta=nextSum*n-oldSum*m;
 check([denominator,survival,fertility,transmission,delta].every(Number.isSafeInteger)&&survival+fertility+transmission===delta,'Price identity');
 return {...result,price:{denominator,survival,fertility,selection:survival+fertility,transmission,delta}};
}
export class Coevolution{
 constructor(state,config,{policy='observe'}={}){check(COEVOLUTION_POLICIES.includes(policy),'policy');this.policy=policy;this.seed=config.seed;this.startTick=state.tick;this.startPopulation=state.agents.length;this.startBirths=state.metrics.births;this.startDeaths=state.metrics.deaths;this.profiles=new Map(state.agents.map(a=>[a.id,{id:a.id,g:150+Math.floor(uniform(this.seed,1501,a.id)*701)}]));this.initialSum=sum([...this.profiles.values()].map(p=>p.g));this.niches=state.cells.map(()=>({lessons:0,gifts:0}));this.pending=state.cells.map(()=>({lessons:0,gifts:0}));this.totals=counters();this.history=[];}
 get genetic(){return this.policy==='genetic'||this.policy==='coupled';}
 get cultural(){return this.policy==='cultural'||this.policy==='coupled';}
 prepare(a,scores,alternate){
  const g=this.profiles.get(a.id).g/SCALE, niche=this.niches[a.cell];
  for(const s of [scores,alternate])if(s){if(this.genetic){s[2]+=.40*g;s[3]+=.20*g;}if(this.cultural){const response=this.genetic?g:.5; s[3]+=.75*response*niche.lessons/SCALE;s[4]+=.75*response*niche.gifts/SCALE;s[1]-=.35*response*(niche.lessons+niche.gifts)/(2*SCALE);}}
 }
 charge(a){if(this.genetic){const cost=Math.min(Math.max(0,a.energy),.12*this.profiles.get(a.id).g/SCALE);a.energy-=cost;this.totals.energyCost+=cost;}}
 record(cell,{lesson=false,gift=false,institutional=false}={}){if(lesson){this.pending[cell].lessons++;this.totals.localLessons++;}if(gift){this.pending[cell].gifts++;this.totals.localGifts++;if(institutional)this.totals.institutionalGifts++;}}
 finish(state){
  const before=[...this.profiles.values()],next=state.agents.map(a=>{const p=this.profiles.get(a.id);if(p)return {...p};const parent=this.profiles.get(a.parent);check(parent&&a.born===state.tick,'newborn ancestor');const mutation=Math.floor(uniform(this.seed,1502,a.id)*121)-60,g=Math.max(0,Math.min(SCALE,parent.g+mutation));this.totals.mutatedBirths+=Number(g!==parent.g);return {id:a.id,g,parent:a.parent};});
  const row=priceTransition(before,next);this.profiles=new Map(next.map(({id,g})=>[id,{id,g}]));this.totals.births+=row.births;this.totals.deaths+=row.deaths;
  if(row.price){const p=row.price;this.totals.pricedTicks++;for(const k of ['selection','transmission','delta'])this.totals[k]+=p[k]/p.denominator;}else this.totals.undefinedTicks++;
  for(let i=0;i<this.niches.length;i++){const n=this.niches[i],p=this.pending[i];n.lessons=Math.min(SCALE,Math.floor(97*n.lessons/100)+60*p.lessons);n.gifts=Math.min(SCALE,Math.floor(97*n.gifts/100)+40*p.gifts);p.lessons=0;p.gifts=0;}
  this.history.push({tick:state.tick,...row});if(this.history.length>HISTORY)this.history.shift();
 }
 report(state){return copy({schema:1,policy:this.policy,tick:state.tick,startTick:this.startTick,initialMean:this.startPopulation?this.initialSum/(SCALE*this.startPopulation):null,mean:this.profiles.size?sum([...this.profiles.values()].map(p=>p.g))/(SCALE*this.profiles.size):null,profiles:[...this.profiles.values()],niches:this.niches,totals:this.totals,history:this.history});}
 snapshot(){return copy({schema:1,policy:this.policy,startTick:this.startTick,startPopulation:this.startPopulation,startBirths:this.startBirths,startDeaths:this.startDeaths,initialSum:this.initialSum,profiles:[...this.profiles.values()],niches:this.niches,totals:this.totals,history:this.history});}
 static restore(state,config,s){check(s?.schema===1&&Array.isArray(s.profiles),'schema');const e=new Coevolution(state,config,{policy:s.policy});for(const k of ['startTick','startPopulation','startBirths','startDeaths','initialSum','niches','totals','history'])e[k]=copy(s[k]);e.profiles=new Map(s.profiles.map(p=>[p.id,copy(p)]));check(e.profiles.size===s.profiles.length,'duplicate profile');e.assert(state);return e;}
 assert(state){
  const t=this.totals,elapsed=state.tick-this.startTick;check(nat(this.startTick)&&nat(elapsed)&&nat(this.startPopulation)&&nat(this.startBirths)&&nat(this.startDeaths)&&nat(this.initialSum)&&this.initialSum<=SCALE*this.startPopulation,'start');
  check(this.profiles.size===state.agents.length&&state.agents.every(a=>this.profiles.get(a.id)?.id===a.id&&trait(this.profiles.get(a.id).g)),'profiles');
  for(const k of Object.keys(counters()))check(['energyCost','selection','transmission','delta'].includes(k)?Number.isFinite(t[k]):nat(t[k]),'counter '+k);
  check(t.births===state.metrics.births-this.startBirths&&t.deaths===state.metrics.deaths-this.startDeaths&&this.startPopulation+t.births-t.deaths===state.agents.length&&t.pricedTicks+t.undefinedTicks===elapsed&&t.mutatedBirths<=t.births&&t.institutionalGifts<=t.localGifts&&t.localGifts<=state.metrics.cooperations&&t.localLessons<=state.metrics.transmissions,'ledger');
  check(t.energyCost>=0&&t.energyCost<=elapsed*2000*.12+1e-6&&(this.genetic||t.energyCost===0)&&Math.abs(t.selection+t.transmission-t.delta)<1e-8,'cumulative ledger');
  check(Array.isArray(this.niches)&&this.niches.length===state.cells.length&&this.niches.every(n=>trait(n.lessons)&&trait(n.gifts)),'niches');
  check(Array.isArray(this.history)&&this.history.length===Math.min(HISTORY,elapsed),'history');
  for(let j=0;j<this.history.length;j++){const r=this.history[j],p=r.price;check(r.tick===state.tick-this.history.length+j+1&&['n','m','survivors','births','deaths','oldSum','nextSum','survivorSum','parentSum'].every(k=>nat(r[k]))&&r.n<=2000&&r.m<=2000&&r.n-r.deaths===r.survivors&&r.survivors+r.births===r.m&&r.oldSum<=r.n*SCALE&&r.nextSum<=r.m*SCALE&&r.survivorSum<=r.survivors*SCALE&&r.parentSum<=r.births*SCALE,'history row');
   if(j){const prev=this.history[j-1];check(prev.m===r.n&&prev.nextSum===r.oldSum,'history continuity');}
   if(r.n&&r.m){check(p&&p.denominator===r.n*r.m*SCALE&&p.survival===r.survivorSum*r.n-r.oldSum*r.survivors&&p.fertility===r.parentSum*r.n-r.oldSum*r.births&&p.selection===p.survival+p.fertility&&p.transmission===(r.nextSum-r.survivorSum-r.parentSum)*r.n&&p.delta===r.nextSum*r.n-r.oldSum*r.m&&p.selection+p.transmission===p.delta,'Price row');}else check(p===null,'undefined Price');
  }
  if(this.history.length){const r=this.history.at(-1);check(r.m===state.agents.length&&r.nextSum===sum([...this.profiles.values()].map(p=>p.g)),'last observation');}else check(this.initialSum===sum([...this.profiles.values()].map(p=>p.g)),'initial trait sum');
  if(this.startPopulation&&state.agents.length)check(Math.abs(t.delta-(sum([...this.profiles.values()].map(p=>p.g))/(SCALE*state.agents.length)-this.initialSum/(SCALE*this.startPopulation)))<1e-8,'telescoping');return true;
 }
}

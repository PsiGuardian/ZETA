// Epistemic model only: all outcomes come from the physics port.
const copy=x=>JSON.parse(JSON.stringify(x));
const sum=a=>a.reduce((s,x)=>s+x,0);
const ensure=(v,m)=>{if(!v)throw new RangeError('COGNITION: '+m);};
export const MEMORY_LIMIT=32;
export const HYPOTHESES=Object.freeze(['constant','material-0','material-1','material-2','material-3','porosity','aspect','orientation','fluid-density'].flatMap((x,i)=>i===0?['constant']: [x+'+',x+'-']));
export function likelihoods(d,density){
 const fractions=Array(4).fill(0);fractions[d.a]+=1-d.fraction/100;fractions[d.b]+=d.fraction/100;
 const features=[...fractions.map(x=>2*x-1),5*d.porosity-1,Math.log(d.aspect)/Math.log(4),d.orientation==='parallel'?1:-1,Math.tanh(Math.log(density/1000))];
 return [.5,...features.flatMap(x=>[.5+.4*x,.5-.4*x])];
}
export function prior(){return HYPOTHESES.map(()=>1/HYPOTHESES.length);}
export function entropy(p){return -sum(p.map(x=>x>0?x*Math.log2(x):0));}
export function predictive(p,l){return sum(p.map((x,i)=>x*l[i]));}
export function posterior(p,l,y){const q=p.map((x,i)=>x*(y?l[i]:1-l[i])),z=sum(q);ensure(z>0&&Number.isFinite(z),'impossible evidence');return q.map(x=>x/z);}
export function informationGain(p,l){return Math.max(0,entropy([predictive(p,l),1-predictive(p,l)])-sum(p.map((x,i)=>x*entropy([l[i],1-l[i]]))));}
export function beliefs(events){return events.reduce((p,e)=>posterior(p,likelihoods(e.design,e.density),e.outcome),prior());}
export function evidenceKey(id,density){return JSON.stringify([id,density]);}
// Finite two-step lookahead; stopping is an option only for the second probe.
export function planExperiments(p,candidates,stock,heatRemaining,{cost=.015,discount=.8,heatCost=60}={}){
 const feasible=candidates.filter(a=>a.inputs.every((g,i)=>g<=stock[i])&&heatRemaining>=heatCost);
 const evaluations=feasible.map(a=>{const first=informationGain(p,a.likelihood),q=predictive(p,a.likelihood),branches=[false,true].map(y=>{
 const pp=posterior(p,a.likelihood,y);let best={key:null,value:0};
 if(heatRemaining>=2*heatCost)for(const b of feasible){if(a.key===b.key||!b.inputs.every((g,i)=>g+a.inputs[i]<=stock[i]))continue;const value=informationGain(pp,b.likelihood)-cost;if(value>best.value)best={key:b.key,value};}return best;});
 return {key:a.key,first,probability:q,branches,value:first-cost+discount*((1-q)*branches[0].value+q*branches[1].value)};});
 evaluations.sort((a,b)=>b.value-a.value||a.key.localeCompare(b.key));return evaluations[0]??null;
}
export class Cognition {
 constructor(agents){this.memory=Object.fromEntries(agents.map(a=>[a.id,[]]));this.totals={direct:0,social:0,forgotten:0,lost:0,duplicates:0,predictions:0,brierSum:0,logLossSum:0,plans:0,contrasts:0};this.last=null;this.lastPlan=null;}
 observe(id,e,source){const m=this.memory[id];ensure(m,'unknown agent');if(m.some(x=>x.key===e.key)){this.totals.duplicates++;return false;}if(m.length===MEMORY_LIMIT){m.shift();this.totals.forgotten++;}m.push({...copy(e),source});this.totals[source]++;return true;}
 direct(id,e){const m=this.memory[id],p=beliefs(m),q=predictive(p,likelihoods(e.design,e.density)),y=Number(e.outcome);this.totals.predictions++;this.totals.brierSum+=(q-y)**2;this.totals.logLossSum-=Math.log2(y?q:1-q);
 // A controlled contrast changes exactly one canonical design coordinate, with the same fluid density.
 const contrast=m.find(x=>x.density===e.density&&['a','b','fraction','porosity','aspect','orientation'].filter(k=>x.design[k]!==e.design[k]).length===1);
 if(contrast)this.totals.contrasts++;const accepted=this.observe(id,e,'direct');const next=beliefs(m);this.last={agentId:id,event:copy(e),prediction:q,accepted,entropyBefore:entropy(p),entropyAfter:entropy(next),contrast:contrast?{key:contrast.key,outcome:contrast.outcome}:null};}
 communicate(id,peer,u){const m=this.memory[id],other=this.memory[peer];if(!m||!other)return;const unseen=other.filter(e=>!m.some(x=>x.key===e.key));if(unseen.length)this.observe(id,unseen[Math.floor(u*unseen.length)],'social');}
 birth(id){this.memory[id]=[];}
 finish(agents){const live=new Set(agents.map(a=>String(a.id)));for(const k of Object.keys(this.memory))if(!live.has(k)){this.totals.lost+=this.memory[k].length;delete this.memory[k];}}
 report(id){const m=this.memory[id]??[],p=beliefs(m),t=this.totals,n=t.predictions;return {totals:copy(t),livingEvidence:sum(Object.values(this.memory).map(x=>x.length)),meanBrier:n?t.brierSum/n:null,meanLogLoss:n?t.logLossSum/n:null,last:copy(this.last),agent:{id,episodes:copy(m),hypotheses:HYPOTHESES.map((name,i)=>({name,probability:p[i]})),entropy:entropy(p)}};}
 snapshot(){return copy({schema:1,memory:this.memory,totals:this.totals,last:this.last,lastPlan:this.lastPlan});}
 static restore(s,agents){ensure(s?.schema===1,'schema');const c=new Cognition(agents);Object.assign(c,copy({memory:s.memory,totals:s.totals,last:s.last,lastPlan:s.lastPlan}));c.assert(agents);return c;}
 assert(agents){const ids=agents.map(a=>String(a.id)),t=this.totals;ensure(Object.keys(this.memory).length===ids.length&&ids.every(id=>Array.isArray(this.memory[id])&&this.memory[id].length<=MEMORY_LIMIT&&new Set(this.memory[id].map(e=>e.key)).size===this.memory[id].length&&this.memory[id].every(e=>typeof e.outcome==='boolean'&&['direct','social'].includes(e.source)&&Number.isFinite(e.density)&&e.density>0&&e.design&&Number.isInteger(e.tick)&&e.tick>=0&&Number.isInteger(e.origin)&&e.origin>0&&typeof e.key==='string'&&likelihoods(e.design,e.density).every(x=>Number.isFinite(x)&&x>0&&x<1))),'evidence');
 ensure(['direct','social','forgotten','lost','duplicates','predictions','plans','contrasts'].every(k=>Number.isSafeInteger(t[k])&&t[k]>=0)&&['brierSum','logLossSum'].every(k=>Number.isFinite(t[k])&&t[k]>=0),'counters');ensure(t.direct+t.social-t.forgotten-t.lost===sum(Object.values(this.memory).map(x=>x.length))&&t.predictions===t.direct+t.duplicates&&t.contrasts<=t.predictions,'balance');return true;}
}

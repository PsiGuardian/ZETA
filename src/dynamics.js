// Observation-only collective dynamics. Components are thresholded, not social identities.
const copy=structuredClone;
const check=(ok,msg)=>{if(!ok)throw new RangeError(msg);};
const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const entropy=counts=>{const n=counts.reduce((s,x)=>s+x,0);return n?counts.reduce((s,x)=>x?s-x/n*Math.log2(x/n):s,0):0;};
export function socialPartition(state,{threshold=2,projection='max'}={}){
  const parent=new Map(state.agents.map(a=>[a.id,a.id])),size=new Map(state.agents.map(a=>[a.id,1])),agents=new Map(state.agents.map(a=>[a.id,a]));
  const root=id=>{while(parent.get(id)!==id){parent.set(id,parent.get(parent.get(id)));id=parent.get(id);}return id;};
  for(const a of state.agents)for(const [raw,w] of Object.entries(a.ties??{})){const id=Number(raw),b=agents.get(id);if(!b)continue;const r=b.ties?.[a.id]??0;if((projection==='mutual'?Math.min(w,r):Math.max(w,r))<threshold)continue;let x=root(a.id),y=root(id);if(x===y)continue;if(size.get(x)<size.get(y))[x,y]=[y,x];parent.set(y,x);size.set(x,size.get(x)+size.get(y));}
  const groups=new Map();for(const id of parent.keys()){const r=root(id);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(id);}
  return [...groups.values()].map(g=>g.sort((a,b)=>a-b)).sort((a,b)=>a[0]-b[0]);
}
const membership=groups=>new Map(groups.flatMap(g=>g.map(id=>[id,g[0]])));
export function partitionFlow(before,after){
  const a=membership(before),b=membership(after),links=new Map(),out=new Map(),inc=new Map();let births=0,deaths=0,survivors=0;
  for(const [id,x] of a){if(!b.has(id)){deaths++;continue;}const y=b.get(id),k=`${x}:${y}`;survivors++;if(!links.has(k))links.set(k,{from:x,to:y,count:0});links.get(k).count++;if(!out.has(x))out.set(x,new Set());out.get(x).add(y);if(!inc.has(y))inc.set(y,new Set());inc.get(y).add(x);}
  for(const id of b.keys())if(!a.has(id))births++;
  return {births,deaths,survivors,links:[...links.values()].sort((a,b)=>a.from-b.from||a.to-b.to),splits:[...out.values()].filter(s=>s.size>1).length,merges:[...inc.values()].filter(s=>s.size>1).length};
}
export function culturalStructure(state,groups){
  const agents=new Map(state.agents.map(a=>[a.id,a])),all=Array(64).fill(0);let weighted=0,total=0;
  for(const group of groups){const counts=Array(64).fill(0);for(const id of group)for(const k of agents.get(id).knowledge){counts[k]++;all[k]++;}const n=counts.reduce((s,x)=>s+x,0);weighted+=n*entropy(counts);total+=n;}
  const H=entropy(all),within=total?weighted/total:0;return {tokens:total,entropy:H,within,between:Math.max(0,H-within)};
}
const DEFAULT={threshold:2,projection:'max',isolationTicks:8,window:16,shiftThreshold:.15};
function optionsFor(o){check(o&&Object.keys(o).every(k=>k in DEFAULT),'Dynamics options');const x={...DEFAULT,...o};check(int(x.threshold,1,100)&&['max','mutual'].includes(x.projection)&&int(x.isolationTicks,1,256)&&int(x.window,2,64)&&Number.isFinite(x.shiftThreshold)&&x.shiftThreshold>0&&x.shiftThreshold<=1,'Dynamics options');return x;}
function metrics(state,groups){return {tick:state.tick,population:state.agents.length,components:groups.length,largestFraction:state.agents.length?groups.reduce((m,g)=>Math.max(m,g.length),0)/state.agents.length:0,singletons:groups.filter(g=>g.length===1).length,...culturalStructure(state,groups)};}
export class DynamicsMonitor{
  constructor(state,options={}){this.options=optionsFor(options);this.startTick=state.tick;this.groups=socialPartition(state,this.options);this.members=membership(this.groups);this.streaks=new Map(state.agents.map(a=>[a.id,0]));this.history=[metrics(state,this.groups)];this.totals={splits:0,merges:0,births:0,deaths:0,transfers:0,crossTransfers:0,isolationEntries:0,isolationExits:0,isolatedDeaths:0,shiftEntries:0};this.lastFlow=null;this.lastTransfers=[];this.shift=null;this.shiftActive=false;this.pending=[];}
  transfer(from,to,knowledge){this.pending.push({from,to,knowledge,cross:this.members.has(from)&&this.members.has(to)&&this.members.get(from)!==this.members.get(to)});}
  observe(state){check(state.tick===this.history.at(-1).tick+1,'Dynamics tick sequence');const next=socialPartition(state,this.options),flow=partitionFlow(this.groups,next),live=membership(next),single=new Set(next.filter(g=>g.length===1).map(g=>g[0])),limit=this.options.isolationTicks;for(const k of ['splits','merges','births','deaths'])this.totals[k]+=flow[k];
    const streaks=new Map();for(const [id,n] of this.streaks)if(!live.has(id)&&n>=limit)this.totals.isolatedDeaths++;
    for(const id of live.keys()){const old=this.streaks.get(id)??0,n=single.has(id)?old+1:0;streaks.set(id,n);if(old<limit&&n>=limit)this.totals.isolationEntries++;if(old>=limit&&n===0)this.totals.isolationExits++;}
    this.totals.transfers+=this.pending.length;this.totals.crossTransfers+=this.pending.filter(e=>e.cross).length;this.lastTransfers=this.pending;this.pending=[];this.groups=next;this.members=live;this.streaks=streaks;this.lastFlow=flow;
    this.history.push(metrics(state,next));if(this.history.length>128)this.history.shift();const w=this.options.window;this.shift=null;if(this.history.length>=2*w){const mean=xs=>xs.reduce((s,x)=>s+x.largestFraction,0)/xs.length;const previous=mean(this.history.slice(-2*w,-w)),recent=mean(this.history.slice(-w)),delta=recent-previous;const active=Math.abs(delta)>=this.options.shiftThreshold;if(active&&!this.shiftActive)this.totals.shiftEntries++;this.shiftActive=active;this.shift={previous,recent,delta,active};}}
  report(){return copy({options:this.options,startTick:this.startTick,current:this.history.at(-1),groups:this.groups,streaks:[...this.streaks],persistentIsolates:[...this.streaks].filter(([,n])=>n>=this.options.isolationTicks).map(([id])=>id),totals:this.totals,lastFlow:this.lastFlow,lastTransfers:this.lastTransfers,shift:this.shift,history:this.history});}
  snapshot(){return {...this.report(),shiftActive:this.shiftActive};}
  static restore(s,state){const m=new DynamicsMonitor(state,s.options);check(int(s.startTick,0,state.tick)&&Array.isArray(s.history)&&s.history.length===Math.min(128,state.tick-s.startTick+1)&&s.history.every((x,i)=>x.tick===state.tick-s.history.length+1+i&&Object.values(x).every(Number.isFinite)),'Dynamics history');check(JSON.stringify(s.groups)===JSON.stringify(m.groups)&&JSON.stringify(s.current)===JSON.stringify(m.history[0])&&JSON.stringify(s.history.at(-1))===JSON.stringify(s.current),'Dynamics current state');check(Array.isArray(s.streaks)&&s.streaks.length===m.members.size&&new Set(s.streaks.map(x=>x[0])).size===m.members.size&&s.streaks.every(([id,n])=>m.members.has(id)&&int(n,0,state.tick-s.startTick)&&(n===0||m.groups.some(g=>g.length===1&&g[0]===id))),'Dynamics streaks');check(Object.keys(m.totals).every(k=>int(s.totals?.[k],0,Number.MAX_SAFE_INTEGER))&&s.totals.crossTransfers<=s.totals.transfers&&typeof s.shiftActive==='boolean'&&Array.isArray(s.lastTransfers)&&s.lastTransfers.length<=state.agents.length+s.totals.deaths,'Dynamics ledger');m.startTick=s.startTick;m.streaks=new Map(s.streaks);m.history=copy(s.history);m.totals=copy(s.totals);m.lastFlow=copy(s.lastFlow);m.lastTransfers=copy(s.lastTransfers);m.shift=copy(s.shift);m.shiftActive=s.shiftActive;return m;}
}

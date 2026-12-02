// Information-theoretic observation layer. No decisions or RNG calls.
const copy = x => JSON.parse(JSON.stringify(x));
const sum = a => a.reduce((s,n)=>s+n,0);
export function shannon(counts) {
  if (!Array.isArray(counts)||counts.some(n=>!Number.isFinite(n)||n<0)) throw new RangeError('Invalid entropy weights');
  const total=sum(counts); if (!total) return 0;
  return counts.reduce((h,n)=>n?h-(n/total)*Math.log2(n/total):h,0);
}
const nonnegative=x=>Math.max(0,x);
const countsOf=agents=>{const counts=Array(64).fill(0);for(const a of agents)for(const k of a.knowledge)counts[k]++;return counts;};
// Sample uniformly among living (agent, knowledge) incidences, not among people.
export function culturalMetrics(state) {
  const a=state.agents, counts=countsOf(a), total=sum(counts), H=shannon(counts);
  const cells=Array.from({length:state.cells.length},()=>Array(64).fill(0));
  const repertoire=new Map();
  for(const x of a){for(const k of x.knowledge)cells[x.cell][k]++;const key=[...x.knowledge].sort((a,b)=>a-b).join(',');repertoire.set(key,(repertoire.get(key)??0)+1);}
  const cellWeights=cells.map(sum);
  const localH=total?cells.reduce((v,c,i)=>v+cellWeights[i]/total*shannon(c),0):0;
  const individualH=total?a.reduce((v,x)=>v+x.knowledge.length/total*Math.log2(Math.max(1,x.knowledge.length)),0):0;
  const spatialMI=nonnegative(H-localH), individualMI=nonnegative(H-individualH);
  const active=counts.filter(Boolean).length, fragile=counts.filter(n=>n===1).length;
  const totalAgents=a.length;
  const parents=new Map(a.map(x=>[x.id,x.id]));
  const root=id=>{while(parents.get(id)!==id){const p=parents.get(id);parents.set(id,parents.get(p));id=p;}return id;};
  for(const x of a)for(const id of Object.keys(x.ties??{})){const y=Number(id);if(parents.has(y))parents.set(root(y),root(x.id));}
  const components=new Map();for(const x of a){const r=root(x.id);components.set(r,(components.get(r)??0)+1);}
  const componentSizes=[...components.values()];
  return {population:totalAgents,incidences:total,livingKnowledge:active,knowledgeEntropy:H,effectiveKnowledge:total?2**H:0,effectiveLocalKnowledge:total?2**localH:0,effectiveSpatialDiversity:total?2**spatialMI:0,localEntropy:localH,individualEntropy:individualH,spatialMI,individualMI,withinCellMI:nonnegative(localH-individualH),repertoireEntropy:shannon([...repertoire.values()]),distinctRepertoires:repertoire.size,fragileKnowledge:fragile,fragileFraction:active?fragile/active:0,meanHolders:active?total/active:0,uninformed: a.filter(x=>!x.knowledge.length).length,holderCounts:counts,occupiedCells:cellWeights.filter(Boolean).length,socialComponents:componentSizes.length,largestComponentFraction:totalAgents?Math.max(...componentSizes)/totalAgents:0};
}
const emptyTotals=()=>({losses:0,returns:0,firstAppearances:0,lostHolderIncidences:0,observations:0,innovations:0,transmissions:0,births:0,inheritance:0,parentKnowledge:0});
export class EntropyMonitor {
  constructor(state) {this.startTick=state.tick;this.tick=state.tick;this.previous=countsOf(state.agents);this.initialIncidences=sum(this.previous);this.initialSeen=this.previous.filter(Boolean).length;this.seen=this.previous.map(Boolean);this.totals=emptyTotals();this.perKnowledge=Array.from({length:64},()=>({losses:0,returns:0,firstSeen:null,lastLoss:null}));this.seen.forEach((v,k)=>{if(v)this.perKnowledge[k].firstSeen=state.tick;});}
  observe(state,events) {
    if(state.tick!==this.tick+1)throw new Error('Entropy observation must be contiguous');
    const next=countsOf(state.agents), t=this.totals;
    for(const ev of events) {
      switch(ev.type){
        case 'birth':t.births++;t.inheritance+=ev.inherited;t.parentKnowledge+=ev.parentKnowledge;break;
        case 'death':t.lostHolderIncidences+=ev.knowledge;break;
        case 'observations':case 'innovations':case 'transmissions':t[ev.type]++;break;
        default:throw new Error('Invalid cultural event');
      }
    }
    for(let k=1;k<64;k++){
      const p=this.perKnowledge[k];
      if(this.previous[k]>0&&next[k]===0){t.losses++;p.losses++;p.lastLoss=state.tick;}
      if(this.previous[k]===0&&next[k]>0){if(this.seen[k]){t.returns++;p.returns++;}else{t.firstAppearances++;p.firstSeen=state.tick;this.seen[k]=true;}}
    }
    if(sum(next)!==this.initialIncidences+t.observations+t.innovations+t.transmissions+t.inheritance-t.lostHolderIncidences)throw new Error('Cultural incidence ledger violation');
    this.previous=next;this.tick=state.tick;
  }
  report(state){if(state.tick!==this.tick)throw new Error('Stale entropy monitor');const metrics=culturalMetrics(state);return {...metrics,initialIncidences:this.initialIncidences,startTick:this.startTick,tick:this.tick,totals:copy(this.totals),inheritanceCoverage:this.totals.parentKnowledge?this.totals.inheritance/this.totals.parentKnowledge:null,previouslySeen:this.seen.filter(Boolean).length,currentlyAbsent:this.seen.reduce((n,v,k)=>n+Number(v&&!this.previous[k]),0),perKnowledge:copy(this.perKnowledge)};}
  snapshot(){return copy({initialIncidences:this.initialIncidences,initialSeen:this.initialSeen,startTick:this.startTick,tick:this.tick,previous:this.previous,seen:this.seen,totals:this.totals,perKnowledge:this.perKnowledge});}
  static restore(state,s){
    const ints=x=>Number.isSafeInteger(x)&&x>=0;
    if(!s||!ints(s.initialIncidences)||!ints(s.initialSeen)||!ints(s.startTick)||s.startTick>s.tick||s.tick!==state.tick||!Array.isArray(s.previous)||JSON.stringify(s.previous)!==JSON.stringify(countsOf(state.agents))||!Array.isArray(s.seen)||s.seen.length!==64||s.seen.some((v,k)=>typeof v!=='boolean'||(!v&&s.previous[k]>0))||s.seen[0]||!s.totals||!Object.keys(emptyTotals()).every(k=>ints(s.totals[k]))||s.totals.inheritance>s.totals.parentKnowledge||!Array.isArray(s.perKnowledge)||s.perKnowledge.length!==64||s.perKnowledge.some((p,k)=>!p||!ints(p.losses)||!ints(p.returns)||p.returns>p.losses||[p.firstSeen,p.lastLoss].some(t=>t!==null&&(!ints(t)||t<s.startTick||t>s.tick))||(p.firstSeen!==null)!==s.seen[k]||(p.lastLoss!==null)!==(p.losses>0))||sum(s.perKnowledge.map(p=>p.losses))!==s.totals.losses||sum(s.perKnowledge.map(p=>p.returns))!==s.totals.returns||s.initialSeen+s.totals.firstAppearances!==s.seen.filter(Boolean).length||sum(s.previous)!==s.initialIncidences+s.totals.observations+s.totals.innovations+s.totals.transmissions+s.totals.inheritance-s.totals.lostHolderIncidences)throw new Error('Invalid entropy checkpoint');
    const m=new EntropyMonitor(state);Object.assign(m,copy(s));return m;
  }
}

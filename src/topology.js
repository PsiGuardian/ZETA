// Weight rank clique filtration over F_2. Observation only; no RNG or writes to world.
const key=(a,b)=>a<b?`${a}:${b}`:`${b}:${a}`;
const cmp=(a,b)=>a-b;
function graph(state,projection='max'){
  if(!['max','mutual'].includes(projection))throw new RangeError('Unknown tie projection');
  const ids=state.agents.map(a=>a.id).sort(cmp), agents=new Map(state.agents.map(a=>[a.id,a]));
  const edges=[];
  for(const a of state.agents)for(const [raw,w] of Object.entries(a.ties??{})){
    const b=Number(raw);if(b===a.id||!agents.has(b))continue;
    const back=agents.get(b).ties?.[a.id]??0;
    if(back&&a.id>b)continue;
    const weight=projection==='mutual'?Math.min(w,back):Math.max(w,back);
    if(weight)edges.push({a:Math.min(a.id,b),b:Math.max(a.id,b),weight});
  }
  edges.sort((a,b)=>b.weight-a.weight||a.a-b.a||a.b-b.b);
  return {ids,agents,edges};
}
function unionFind(ids){const parent=new Map(ids.map(i=>[i,i])),size=new Map(ids.map(i=>[i,1]));let count=ids.length;
  const root=i=>{while(parent.get(i)!==i){parent.set(i,parent.get(parent.get(i)));i=parent.get(i);}return i;};
  return {root,join(a,b){a=root(a);b=root(b);if(a===b)return false;if(size.get(a)<size.get(b)||(size.get(a)===size.get(b)&&a>b))[a,b]=[b,a];parent.set(b,a);size.set(a,size.get(a)+size.get(b));count--;return true;},get count(){return count;}};
}
// All vertices enter at t=0; an edge of weight w enters at t=100-w.
// A triangle enters when its last edge enters. Only the 2-skeleton is needed for H0/H1.
function persistence(g){
  const uf=unionFind(g.ids), h0=[],h1=[],cycle=new Set(), adjacency=new Map(g.ids.map(i=>[i,new Map()]));
  g.edges.forEach((e,i)=>{adjacency.get(e.a).set(e.b,i);adjacency.get(e.b).set(e.a,i);const t=100-e.weight;if(uf.join(e.a,e.b)){if(t>0)h0.push({birth:0,death:t});}else cycle.add(i);});
  for(let i=0;i<uf.count;i++)h0.push({birth:0,death:null});
  // Degree-oriented triangle enumeration: each triangle occurs once.
  const order=[...g.ids].sort((a,b)=>adjacency.get(a).size-adjacency.get(b).size||a-b),rank=new Map(order.map((id,i)=>[id,i]));
  const forward=new Map(order.map(id=>[id,[...adjacency.get(id).keys()].filter(b=>rank.get(id)<rank.get(b))]));
  const triangles=[];
  for(const a of order)for(const b of forward.get(a))for(const c of forward.get(b))if(adjacency.get(a).has(c)){
    const es=[adjacency.get(a).get(b),adjacency.get(a).get(c),adjacency.get(b).get(c)].sort(cmp);triangles.push(es);
  }
  triangles.sort((a,b)=>a[2]-b[2]||a[1]-b[1]||a[0]-b[0]);
  // Sorted by last edge index, hence by filtration time. Reduce boundary columns mod 2.
  const pivots=new Map();
  for(const es of triangles){const col=new Set(es);let pivot=es[2];while(col.size&&pivots.has(pivot)){
      for(const i of pivots.get(pivot))if(col.has(i))col.delete(i);else col.add(i);
      pivot=-1;for(const i of col)if(i>pivot)pivot=i;
    }
    if(!col.size)continue;
    if(!cycle.has(pivot))throw new Error('Non-cycle persistence pivot');
    pivots.set(pivot,col);cycle.delete(pivot);
    const birth=100-g.edges[pivot].weight,death=100-g.edges[es[2]].weight;
    if(birth<death)h1.push({birth,death});
  }
  for(const i of cycle)h1.push({birth:100-g.edges[i].weight,death:null});
  const sort=(a,b)=>a.birth-b.birth||(a.death??Infinity)-(b.death??Infinity);
  return {h0:h0.sort(sort),h1:h1.sort(sort),triangleCount:triangles.length,triangleRank:pivots.size};
}
function network(g,threshold){
  const edges=g.edges.filter(e=>e.weight>=threshold),adj=new Map(g.ids.map(i=>[i,[]]));
  for(const e of edges){adj.get(e.a).push(e.b);adj.get(e.b).push(e.a);}
  // Iterative Tarjan DFS avoids recursion depth dependence.
  const discovery=new Map(),low=new Map(),articulations=new Set(),bridges=[],components=[];let clock=0;
  for(const id of g.ids){if(discovery.has(id))continue;
    const component=[id];discovery.set(id,++clock);low.set(id,clock);
    const stack=[{id,parent:null,next:0,children:0}];
    while(stack.length){const f=stack.at(-1),neighbors=adj.get(f.id);
      if(f.next<neighbors.length){const b=neighbors[f.next++];if(b===f.parent)continue;
        if(!discovery.has(b)){f.children++;discovery.set(b,++clock);low.set(b,clock);component.push(b);stack.push({id:b,parent:f.id,next:0,children:0});}
        else low.set(f.id,Math.min(low.get(f.id),discovery.get(b)));
      }else{stack.pop();if(f.parent===null){if(f.children>1)articulations.add(f.id);}else{
        low.set(f.parent,Math.min(low.get(f.parent),low.get(f.id)));
        if(low.get(f.id)>discovery.get(f.parent))bridges.push([Math.min(f.id,f.parent),Math.max(f.id,f.parent)]);
        if(stack.at(-1).parent!==null&&low.get(f.id)>=discovery.get(f.parent))articulations.add(f.parent);
      }}
    }
    components.push(component.sort(cmp));
  }
  components.sort((a,b)=>b.length-a.length||a[0]-b[0]);bridges.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const population=g.ids.length,holders=new Map(),uniqueByAgent=new Map();
  for(const a of g.agents.values())for(const k of a.knowledge??[]){const h=holders.get(k)??[];h.push(a.id);holders.set(k,h);}
  for(const [k,h] of holders)if(h.length===1){const ks=uniqueByAgent.get(h[0])??[];ks.push(k);uniqueByAgent.set(h[0],ks);}
  const articulationIds=[...articulations].sort(cmp), lostIfAllArticulationsRemoved=[...holders].filter(([,h])=>h.every(id=>articulations.has(id))).map(([k])=>k).sort(cmp);
  return {edges,components,bridges,articulationIds,largestComponentFraction:population? (components[0]?.length??0)/population:0,isolated:components.filter(c=>c.length===1).length,
    graphCycleRank:edges.length-population+components.length,uniqueKnowledgeHolders:[...uniqueByAgent].sort((a,b)=>a[0]-b[0]).map(([id,knowledge])=>({id,knowledge:knowledge.sort(cmp)})),lostIfAllArticulationsRemoved};
}
export function topologyReport(state,{threshold=1,projection='max'}={}){
  if(!Number.isInteger(threshold)||threshold<1||threshold>100)throw new RangeError('Threshold 1..100');
  const g=graph(state,projection),p=persistence(g),net=network(g,threshold);
  const diff=bars=>{const d=new Int32Array(101);for(const x of bars){d[x.birth]++;d[x.death??100]--;}return d;};
  const d0=diff(p.h0),d1=diff(p.h1);let n0=0,n1=0;
  const curve=Array.from({length:100},(_,t)=>({threshold:100-t,beta0:n0+=d0[t],beta1:n1+=d1[t]})),b=curve[100-threshold];
  if(b.beta0!==net.components.length||b.beta1>net.graphCycleRank||curve[99].beta1!==g.edges.length-g.ids.length- p.triangleRank+curve[99].beta0)throw new Error('Topology rank invariant');
  return {tick:state.tick,projection,threshold,population:g.ids.length,...net,...b,...p,curve,finiteH1:p.h1.filter(x=>x.death!==null).length,essentialH1:p.h1.filter(x=>x.death===null).length};
}
// Jaccard over sampled edge sets, not zigzag persistence and not elapsed-time duration.
export function topologyOverlap(before,after){
  if(before.projection!==after.projection||before.threshold!==after.threshold||before.tick>after.tick)throw new RangeError('Incompatible topology samples');
  const a=new Set(before.edges.map(e=>key(e.a,e.b))),b=new Set(after.edges.map(e=>key(e.a,e.b)));let intersection=0;for(const k of a)if(b.has(k))intersection++;
  const union=a.size+b.size-intersection;return {intersection,union,added:b.size-intersection,removed:a.size-intersection,jaccard:union?intersection/union:null};
}

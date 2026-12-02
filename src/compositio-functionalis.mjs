// COMPOSITIO FUNCTIONALIS: local, observed assembly graph and open composition candidates.
import {parameterEvidence} from './exploratio.mjs';
const check=b=>{if(!b)throw RangeError('COMPOSITIO FUNCTIONALIS boundary');};
const cp=structuredClone,id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x),nat=x=>Number.isSafeInteger(x)&&x>=0,order=(a,b)=>a<b?-1:a>b?1:0;
const finite=Number.isFinite,vec=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(finite);
function descriptor(g){
 check(g?.contract==='C20-observed-composition'&&nat(g.physicalRevision)&&id(g.worldId)&&Array.isArray(g.parts)&&g.parts.length>=1&&g.parts.length<=32&&Array.isArray(g.links)&&Array.isArray(g.joints));
 const roles=new Set();for(const p of g.parts){check(id(p.role)&&!roles.has(p.role)&&typeof p.shape?.kind==='string'&&vec(p.extentM,3)&&p.extentM.every(x=>x>0)&&vec(p.relativePositionM,3)&&vec(p.orientationXYZW,4)&&Math.abs(Math.hypot(...p.orientationXYZW)-1)<1e-6&&finite(p.observedMassKg)&&p.observedMassKg>0&&finite(p.shape.volumeM3)&&p.shape.volumeM3>0);roles.add(p.role);}
 check(roles.has(g.rootRole));
 const edges=[...g.joints,...g.links.filter(l=>l.broken===false)];check(edges.every(e=>roles.has(e.a)&&roles.has(e.b)&&e.a!==e.b));
 const seen=new Set(),components=[];for(const role of [...roles].sort(order)){
  if(seen.has(role))continue;const stack=[role],members=[];while(stack.length){const v=stack.pop();if(seen.has(v))continue;seen.add(v);members.push(v);for(const e of edges){if(e.a===v)stack.push(e.b);if(e.b===v)stack.push(e.a);}}
  components.push(members.sort(order));
 }
 return {roles:[...roles].sort(order),components,edges:edges.map(x=>cp(x)),massKg:g.parts.reduce((n,p)=>n+p.observedMassKg,0)};
}
export function compositeObservation(g){
 const d=descriptor(g);return {...d,revision:g.physicalRevision,worldId:g.worldId,configuration:cp(g),observedComposite:d.components.some(c=>c.length>1),functionalEquivalence:null,discoveredFunction:null};
}
// Explicit local offers of possible links, not a predicted attachment from shape.
// bindings map local role IDs to actual observed material bodies.
export function compositionHypotheses(h,tick,{geometry,bindings,connections,materialDigest},{limit=64}={}){
 check(typeof h?.observer==='string'&&Array.isArray(h.rows)&&h.rows.length<=4096&&nat(tick)&&nat(limit)&&limit>0&&limit<=128&&/^[a-f0-9]{64}$/.test(materialDigest));
 const d=descriptor(geometry);check(Array.isArray(bindings)&&bindings.length===d.roles.length&&new Set(bindings.map(b=>b.bodyId)).size===bindings.length&&new Set(bindings.map(b=>b.role)).size===bindings.length&&bindings.every(b=>d.roles.includes(b.role)&&id(b.bodyId)));
 check(Array.isArray(connections)&&connections.length<=128);
 const map=new Map(bindings.map(b=>[b.role,b.bodyId])),group=new Map(d.components.flatMap((c,i)=>c.map(r=>[r,i])));
 const access=subject=>{const rows=h.rows.filter(r=>r.observer===h.observer&&r.tick===tick&&r.subject===subject&&r.kind==='affordance:access').map(parameterEvidence).filter(Boolean);return rows.length===1&&rows[0].parameter==='reach'&&rows[0].unit==='boolean'&&rows[0].min===1&&rows[0].max===1?rows[0].id:null;};
 const offers=[];
 for(const c of connections){
  check(id(c.id)&&id(c.a)&&id(c.b)&&c.a!==c.b&&map.has(c.a)&&map.has(c.b)&&id(c.kind)&&id(c.connectorRole)&&map.has(c.connectorRole)&&c.observer===h.observer&&c.tick===tick&&c.revision===geometry.physicalRevision);
  const evidence=[...new Set([c.a,c.b,c.connectorRole])].map(role=>access(map.get(role)));
  if(evidence.some(x=>x===null)||group.get(c.a)===group.get(c.b))continue;
  offers.push({...cp(c),accessEvidence:evidence});
 }
 check(new Set(offers.map(c=>c.id)).size===offers.length);
 const out=[];
 // Enumerate one/two observed joining possibilities. No new resource or function.
 const add=cs=>{
  const parent=d.components.map((_,i)=>i),root=i=>{while(parent[i]!==i)i=parent[i];return i;};
  for(const c of cs){const a=root(group.get(c.a)),b=root(group.get(c.b));if(a===b)return;parent[b]=a;}
  const components=new Map();for(const role of d.roles){const k=root(group.get(role)),a=components.get(k)??[];a.push(role);components.set(k,a);}
  const involved=[...new Set(cs.flatMap(c=>[c.a,c.b,c.connectorRole]))];
  out.push({observer:h.observer,tick,revision:geometry.physicalRevision,materialDigest,bindings:cp(bindings),sourceGeometry:cp(geometry),connections:cp(cs),components:[...components.values()],involvedBodies:involved.map(r=>map.get(r)),status:'composition-hypothesis',executionAuthorized:false,discoveredFunction:null,predictedWorkUJ:null});
 };
 for(let i=0;i<offers.length&&out.length<limit;i++){add([offers[i]]);for(let j=i+1;j<offers.length&&out.length<limit;j++)if([offers[i].a,offers[i].b].some(r=>[offers[j].a,offers[j].b].some(s=>group.get(r)===group.get(s))))add([offers[i],offers[j]]);}
 return out;
}

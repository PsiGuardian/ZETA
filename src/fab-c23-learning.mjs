// FAB-C23 learning: private observations of detached native inventory trials.
const check=b=>{if(!b)throw RangeError('FAB-C23 learning boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0,positive=x=>nat(x)&&x>0;
const token=x=>typeof x==='string'&&x.length>0&&x.length<=256;
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const actor=x=>typeof x==='string'&&/^.+:human:[1-9][0-9]*$/.test(x);
const cp=structuredClone,order=(a,b)=>a<b?-1:a>b?1:0;
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort(order).map(k=>[k,canonical(x[k])])):x;
const key=x=>JSON.stringify(canonical(x)),eq=(a,b)=>key(a)===key(b);
const fields=(x,ks)=>check(x&&Object.keys(x).sort(order).join(',')===ks.slice().sort(order).join(','));
function ref(x){fields(x,['id','revision']);check(token(x.id)&&positive(x.revision));}
function dims(x){check(Array.isArray(x)&&x.length===3&&x.every(n=>positive(n)&&n<=100000));}
function context(c){
 fields(c,['targets','stock','energyUJ','capabilities','materialDigest','policyDigest']);
 check(Array.isArray(c.targets)&&c.targets.length>0&&c.targets.length<=64&&Array.isArray(c.stock)&&c.stock.length<=128&&nat(c.energyUJ)&&digest(c.materialDigest)&&digest(c.policyDigest)&&Array.isArray(c.capabilities)&&c.capabilities.length<=16&&c.capabilities.every(token)&&new Set(c.capabilities).size===c.capabilities.length);
 for(const t of c.targets){fields(t,['ref','sizeMm']);ref(t.ref);dims(t.sizeMm);}
 for(const s of c.stock){fields(s,['kind','parts']);check(['piece','assembly'].includes(s.kind)&&Array.isArray(s.parts)&&s.parts.length>=1&&s.parts.length<=64&&(s.kind==='piece'?s.parts.length===1:s.parts.length>=2));for(const p of s.parts){fields(p,['ref','massG','shape','waste']);ref(p.ref);check(positive(p.massG)&&typeof p.waste==='boolean');if(p.shape!==null){fields(p.shape,['kind','sizeMm']);check(p.shape.kind==='cuboid');dims(p.shape.sizeMm);}}}
 return cp(c);
}
// A method is a symbolic trace of native operations, indexed to selected stock
// and earlier outputs, with no executable IDs or physical admission.
function method(m,c){
 check(Array.isArray(m)&&m.length<=193);const available=new Set(c.stock.map((_,i)=>'s'+i));
 for(const [i,o] of m.entries()){
  check(['cut','assemble'].includes(o?.kind));
  fields(o,o.kind==='cut'?['kind','inputs','axis','atMm']:['kind','inputs']);
  check(Array.isArray(o.inputs)&&new Set(o.inputs).size===o.inputs.length&&o.inputs.every(x=>available.has(x)));
  if(o.kind==='cut')check(o.inputs.length===1&&nat(o.axis)&&o.axis<=2&&positive(o.atMm)&&o.atMm<=100000);
  else check(o.inputs.length>=2&&o.inputs.length<=64);
  for(const x of o.inputs)available.delete(x);
  available.add('o'+i+':0');if(o.kind==='cut')available.add('o'+i+':1');
 }
 return cp(m);
}
export function normalizeFabricationExperience(x){
 fields(x,['contract','id','observer','tick','provenance','context','method','status','committed','workSpentUJ','refusal','missing']);
 check(x.contract==='FAB-C23-observation-v1'&&token(x.id)&&actor(x.observer)&&nat(x.tick)&&digest(x.provenance));
 const c=context(x.context),m=method(x.method,c);
 check(nat(x.committed)&&x.committed<=m.length&&typeof x.workSpentUJ==='string'&&/^(0|[1-9][0-9]{0,20})$/.test(x.workSpentUJ)&&BigInt(x.workSpentUJ)<=BigInt(c.energyUJ)&&Array.isArray(x.missing)&&new Set(x.missing).size===x.missing.length&&x.missing.every(i=>nat(i)&&i<c.targets.length));
 if(x.status==='native-inventory-realized-in-sandbox')check(x.committed===m.length&&x.refusal===null&&x.missing.length===0);
 else if(x.status==='native-refused-partial-sandbox'){check(x.committed<m.length&&x.missing.length===0);fields(x.refusal,['index','reason']);check(x.refusal.index===x.committed&&token(x.refusal.reason));}
 else {check(x.status==='insufficient-compatible-stock'&&m.length===0&&x.committed===0&&x.workSpentUJ==='0'&&x.refusal===null&&x.missing.length>0);}
 return cp(x);
}
export function assertFabricationLearning(a,observer,tick){
 check(a?.version===1&&a.observer===observer&&actor(observer)&&nat(tick)&&Array.isArray(a.rows));let last=-1;const ids=new Set(),provenance=new Set();
 for(const r of a.rows){normalizeFabricationExperience(r);check(r.observer===observer&&r.tick>=last&&r.tick<=tick&&!ids.has(r.id)&&!provenance.has(r.provenance));ids.add(r.id);provenance.add(r.provenance);last=r.tick;}
 return true;
}
export function learnFabricationExperience(previous,observer,raw,tick){
 const r=normalizeFabricationExperience(raw);check(r.observer===observer&&r.tick===tick);
 const a=previous?cp(previous):{version:1,observer,rows:[]};assertFabricationLearning(a,observer,tick);
 const old=a.rows.find(x=>x.id===r.id);if(old){check(eq(old,r));return a;}
 a.rows.push(r);assertFabricationLearning(a,observer,tick);return a;
}
export function fabricationLearningReport(a,tick){
 assertFabricationLearning(a,a.observer,tick);const groups=new Map();
 for(const r of a.rows){const k=key([r.context,r.method]),g=groups.get(k)??{context:cp(r.context),method:cp(r.method),realized:0,refused:0,stockShortages:0,workSpentUJ:[],refusals:[],missing:[],observations:[]};groups.set(k,g);
  g.observations.push(r.id);g.workSpentUJ.push(r.workSpentUJ);
  if(r.status==='native-inventory-realized-in-sandbox')g.realized++;
  else if(r.status==='native-refused-partial-sandbox'){g.refused++;g.refusals.push(cp(r.refusal));}
  else {g.stockShortages++;g.missing.push(cp(r.missing));}
 }
 return [...groups.entries()].sort((a,b)=>order(a[0],b[0])).map(([,g])=>g);
}
// Open candidate set supplied by discovery/planner. Exact context only; a
// refusal is evidence against an attempted method, never a permanent rule.
export function rankFabricationHypotheses(a,c,hypotheses,tick){
 c=context(c);check(Array.isArray(hypotheses)&&hypotheses.length<=128);
 const groups=a?fabricationLearningReport(a,tick).filter(g=>eq(g.context,c)):[];
 return hypotheses.map(m=>{m=method(m,c);const g=groups.find(g=>eq(g.method,m));
  return {method:m,realized:g?.realized??0,refused:g?.refused??0,stockShortages:g?.stockShortages??0,observations:cp(g?.observations??[]),executionAuthorized:false};
 }).sort((a,b)=>(b.realized-b.refused)-(a.realized-a.refused)||a.stockShortages-b.stockShortages||order(key(a.method),key(b.method)));
}

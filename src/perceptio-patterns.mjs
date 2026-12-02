// PERCEPTIO: observer-local, open modality descriptors; trusted sensor only.
const check=b=>{if(!b)throw RangeError('PERCEPTIO pattern boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const order=(a,b)=>a<b?-1:a>b?1:0;
const signal=(name,unit,value,sigma=0)=>({name,unit,value,sigma});
export function patternObservationEvent({id,observer,subject,tick,modality,features,operation=null,performerId=null}){
 check(token(id)&&typeof observer==='string'&&observer.length>0&&observer.length<=256&&token(subject)&&nat(tick)&&token(modality)&&Array.isArray(features)&&features.length>=2&&features.length<=12);
 check((operation===null&&performerId===null)||(token(operation)&&nat(performerId)&&performerId>0));
 const rows=features.map(s=>{
  check(token(s?.name)&&token(s.unit)&&Number.isFinite(s.value)&&Number.isFinite(s.sigma)&&s.sigma>=0&&Number.isFinite(s.value-s.sigma)&&Number.isFinite(s.value+s.sigma));
  return signal('feature:'+s.name,s.unit,s.value,s.sigma);
 }).sort((a,b)=>order(a.name,b.name));
 check(new Set(rows.map(s=>s.name)).size===rows.length);
 return {id,observer,subject,kind:'pattern:'+modality,tick,signals:[...rows,...(operation===null?[]:[signal('operation:'+operation,'label',1),signal('performer-id','native-id',performerId)])]};
}
export function readPatternObservation(r){
 check(typeof r?.kind==='string'&&r.kind.startsWith('pattern:')&&Array.isArray(r.signals));
 const features=r.signals.filter(s=>s.name.startsWith('feature:')).map(s=>({name:s.name.slice(8),unit:s.unit,value:s.value,sigma:s.sigma}));
 const operations=r.signals.filter(s=>s.name.startsWith('operation:')&&s.unit==='label'&&s.value===1&&s.sigma===0);
 check(operations.length<=1);
 const op=operations[0]?.name.slice(10)??null;
 const performerId=r.signals.find(s=>s.name==='performer-id'&&s.unit==='native-id'&&s.sigma===0)?.value??null;
 const p={id:r.id,observer:r.observer,subject:r.subject,tick:r.tick,modality:r.kind.slice(8),features,operation:op,performerId};
 check(JSON.stringify(patternObservationEvent(p))===JSON.stringify(r));
 return p;
}
export function localPatternObservations(history,tick){
 check(typeof history?.observer==='string'&&nat(tick)&&Array.isArray(history.rows)&&history.rows.length<=4096);
 const seen=new Set(),out=[];
 for(const r of history.rows){
  if(r.observer!==history.observer||r.tick>tick||!r.kind?.startsWith('pattern:'))continue;
  const p=readPatternObservation(r);check(!seen.has(p.id));seen.add(p.id);out.push(p);
 }
 return out.sort((a,b)=>a.tick-b.tick||order(a.id,b.id));
}

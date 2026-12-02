// CULTURA VITALIS: private long-term evidence; no collective knowledge injection.
import {regulationReport} from './regulatio.mjs';
const check=b=>{if(!b)throw RangeError('CULTURA VITALIS boundary');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,255}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const ref=x=>id(x?.id)&&nat(x.revision)&&x.revision>0;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),copy=structuredClone,order=(a,b)=>a<b?-1:a>b?1:0;
const recent=4;
const context=(v,n)=>v.regions.filter(r=>r.networkId===n).map(r=>({bodyId:r.bodyId,role:r.role,constituent:copy(r.constituent),minG:r.minG,maxG:r.maxG})).sort((a,b)=>order(a.bodyId,b.bodyId));
const outcome=(a,b)=>b<a?'improved':b>a?'worsened':'unchanged';
const rowKey=r=>JSON.stringify([r.receiptId,r.networkId]);
const groupKey=r=>JSON.stringify([r.networkId,r.bodyId,r.constituent.id,r.constituent.revision]);
function validateRow(r){
 check(id(r.receiptId)&&id(r.networkId)&&id(r.bodyId)&&ref(r.constituent)&&nat(r.tick)&&nat(r.revision)&&nat(r.beforeG)&&nat(r.afterG)&&r.outcome===outcome(r.beforeG,r.afterG)&&nat(r.grams)&&r.grams>0&&nat(r.handlingWorkUJ)&&nat(r.workCreditedUJ)&&Array.isArray(r.context)&&r.context.length>0&&r.context.length<=256);
 let prior=null;for(const c of r.context){check(id(c.bodyId)&&(prior===null||order(prior,c.bodyId)<0)&&['intake','tissue','reservoir','residue'].includes(c.role)&&eq(c.constituent,r.constituent)&&nat(c.minG)&&nat(c.maxG)&&c.minG<c.maxG);prior=c.bodyId;}
}
function currentRows(m,t){
 const v=m.observations.find(v=>v.organismId===t.organismId),f=t.frames.at(-1),p=t.frames.at(-2),report=regulationReport(m.regulation,t.organismId);
 if(!v||!p||f.tick!==m.tick||p.tick!==m.tick-1)return [];
 const rows=[];
 for(const a of report?.associations??[]){
  if(a.tick!==m.tick||a.kind!=='liquid-intake'||a.receiptIds.length!==1)continue;
  const r=m.intakes.find(r=>r.nativeReceiptId===a.receiptIds[0]&&r.organismId===t.organismId&&r.actorId===t.actorId&&r.phase==='liquid');
  if(!r||!p.sightings.some(s=>s.bodyId===r.from&&s.phase==='liquid'&&s.availableG>0&&eq(s.constituent,r.constituent)))continue;
  const ctx=context(v,a.networkId);if(!ctx.length||!ctx.every(c=>eq(c.constituent,r.constituent)))continue;
  const row={receiptId:r.nativeReceiptId,networkId:a.networkId,bodyId:r.from,constituent:copy(r.constituent),tick:m.tick,revision:r.revision,context:ctx,beforeG:a.before,afterG:a.after,outcome:outcome(a.before,a.after),grams:r.grams,handlingWorkUJ:r.handlingWorkUJ,workCreditedUJ:r.workCreditedUJ};
  validateRow(row);rows.push(row);
 }
 return rows.sort((a,b)=>a.revision-b.revision||order(rowKey(a),rowKey(b)));
}
export function updateCultura(previous,current,bindings){
 check(current?.sustentatio&&Array.isArray(bindings));
 if(previous!==null)check(previous.version===1&&previous.scope===current.scope&&previous.tick===current.tick-1&&previous.revision<current.revision);
 const old=new Map((previous?.individuals??[]).map(r=>[r.organismId,r])),individuals=[];
 for(const b of bindings){
  const t=current.sustentatio.tracks.find(t=>t.organismId===b.organismId),p=old.get(b.organismId);
  if(!t&&!p)continue;
  check(!t||t.actorId===b.actorId);check(!p||p.actorId===b.actorId);
  const rows=[...copy(p?.rows??[]),...(t?currentRows(current,t):[])];
  individuals.push({organismId:b.organismId,actorId:b.actorId,rows});
 }
 individuals.sort((a,b)=>order(a.organismId,b.organismId));
 const ledger={version:1,scope:current.scope,tick:current.tick,revision:current.revision,individuals};
 assertCultura(ledger,current,bindings);return ledger;
}
export function assertCultura(ledger,current,bindings){
 check(ledger?.version===1&&ledger.scope===current.scope&&ledger.tick===current.tick&&ledger.revision===current.revision&&Array.isArray(ledger.individuals));
 const ids=new Set(current.receiptIds),seen=new Set(),owners=new Map();
 let lastId=null;
 for(const i of ledger.individuals){
  check(id(i.organismId)&&id(i.actorId)&&(lastId===null||order(lastId,i.organismId)<0)&&bindings.some(b=>b.organismId===i.organismId&&b.actorId===i.actorId)&&Array.isArray(i.rows));lastId=i.organismId;
  let prior=null;
  for(const r of i.rows){
   validateRow(r);const k=rowKey(r),owner=owners.get(r.receiptId);
   check(ids.has(r.receiptId)&&!seen.has(k)&&(!owner||owner===i.organismId)&&r.tick<=current.tick&&r.revision<=current.revision&&(!prior||r.tick>=prior.tick&&(r.revision>prior.revision||r.revision===prior.revision&&r.receiptId===prior.receiptId&&order(rowKey(prior),k)<0)));
   seen.add(k);owners.set(r.receiptId,i.organismId);prior=r;
  }
  const t=current.sustentatio.tracks.find(t=>t.organismId===i.organismId);
  check(eq(i.rows.filter(r=>r.tick===current.tick),t?currentRows(current,t):[]));
 }
 check(current.sustentatio.tracks.every(t=>ledger.individuals.some(i=>i.organismId===t.organismId&&i.actorId===t.actorId)));
 return true;
}
// Only the individual's own latest four associations in a matching native
// compartment context participate in selection. Archive is not a stock map.
export function culturalResponses(m,organismId){
 const i=m.cultura?.individuals.find(i=>i.organismId===organismId),v=m.observations.find(v=>v.organismId===organismId);
 if(!i||!v||i.actorId!==v.actorId)return [];
 const groups=new Map();
 for(const r of i.rows){
  if(!eq(r.context,context(v,r.networkId)))continue;
  const k=groupKey(r),a=groups.get(k)??[];a.push(r);if(a.length>recent)a.shift();groups.set(k,a);
 }
 return [...groups.entries()].sort((a,b)=>order(a[0],b[0])).map(([,rows])=>{
  const r=rows.at(-1),g={networkId:r.networkId,bodyId:r.bodyId,constituent:copy(r.constituent),improved:0,worsened:0,unchanged:0,receiptIds:[]};
  for(const x of rows){g[x.outcome]++;g.receiptIds.push(x.receiptId);}g.receiptIds.sort(order);return g;
 });
}
// Host-side analytic only. Never feed counts or graph components into agents.
export function culturalLocality(m){
 check(m?.cultura&&m.hereditas);
 const people=new Map(m.sustentatio.tracks.map(t=>[t.organismId,new Set()]));
 for(const e of m.hereditas.encounters){people.get(e.a)?.add(e.b);people.get(e.b)?.add(e.a);}
 const seen=new Set(),groups=[];
 for(const id of [...people.keys()].sort(order)){
  if(seen.has(id))continue;
  const pending=[id],members=[];seen.add(id);
  for(let j=0;j<pending.length;j++){const a=pending[j];members.push(a);for(const b of people.get(a)??[])if(!seen.has(b)){seen.add(b);pending.push(b);}}
  members.sort(order);const sources=new Map();
  for(const a of members)for(const r of culturalResponses(m,a)){
   if(r.improved<2||r.worsened>0)continue;
   const k=JSON.stringify([r.bodyId,r.constituent]),g=sources.get(k)??{bodyId:r.bodyId,constituent:copy(r.constituent),supporters:new Set()};g.supporters.add(a);sources.set(k,g);
  }
  const practices=[...sources.values()].map(g=>({bodyId:g.bodyId,constituent:g.constituent,independentSupporters:[...g.supporters].sort(order)})).sort((a,b)=>order(JSON.stringify(a),JSON.stringify(b)));
  groups.push({members,practices});
 }
 return {version:1,scope:m.scope,tick:m.tick,revision:m.revision,groups,interpretation:'current attested encounter components and personal associations; not proof of culture or physical efficacy'};
}

// Durable social provenance is a host audit archive, not inherited knowledge.
const transferKey=r=>JSON.stringify([r.heardTick,r.offer.teacher,r.offer.learner,r.offer.bodyId,r.offer.constituent.id,r.offer.constituent.revision]);
const sortTransfers=(a,b)=>a.heardTick-b.heardTick||order(transferKey(a),transferKey(b));
export function archiveCulturalTransfers(previous,current,ctx){
 check(current?.cultura&&current.hereditas);
 if(previous!==null)check(previous.version===1&&previous.scope===current.scope&&previous.tick===current.tick-1&&previous.revision<current.revision);
 const fresh=current.hereditas.provenance.filter(r=>r.heardTick===current.tick);
 const archive={version:1,scope:current.scope,tick:current.tick,revision:current.revision,startTick:previous?.startTick??current.tick,transfers:[...copy(previous?.transfers??[]),...copy(fresh)].sort(sortTransfers)};
 assertCulturalTransfers(archive,current,ctx);return archive;
}
export function assertCulturalTransfers(archive,current,{worldId,lineage}){
 check(archive?.version===1&&archive.scope===current.scope&&archive.tick===current.tick&&archive.revision===current.revision&&nat(archive.startTick)&&archive.startTick<=current.tick&&Array.isArray(archive.transfers)&&current.cultura&&current.hereditas&&Array.isArray(lineage));
 const people=new Map(lineage.map(r=>[worldId+':human:'+r.id,r])),keys=new Set();let prior=null;
 for(const r of archive.transfers){
  const o=r.offer,a=people.get(o?.teacher),b=people.get(o?.learner);
  check(o?.version===1&&o.kind==='liquid-source-hint'&&o.scope===current.scope&&a&&b&&o.teacher!==o.learner&&id(o.bodyId)&&ref(o.constituent)&&nat(o.tick)&&nat(o.revision)&&nat(r.heardTick)&&nat(r.heardRevision)&&o.tick===r.heardTick-1&&o.revision<r.heardRevision&&r.heardTick>=archive.startTick&&r.heardTick<=current.tick&&r.heardRevision<=current.revision&&a.born<o.tick&&b.born<o.tick&&(a.death===null||a.death>r.heardTick)&&(b.death===null||b.death>r.heardTick));
  const relationship=b.parents.includes(a.id)?'parent-to-child':a.parents.includes(b.id)?'child-to-parent':'non-parental',k=transferKey(r);
  check(r.relationship===relationship&&!keys.has(k)&&(!prior||sortTransfers(prior,r)<0));keys.add(k);prior=r;
 }
 check(eq(archive.transfers.filter(r=>r.heardTick===current.tick),current.hereditas.provenance.filter(r=>r.heardTick===current.tick).sort(sortTransfers)));
 for(const r of current.hereditas.provenance)if(r.heardTick>=archive.startTick)check(archive.transfers.some(t=>eq(t,r)));
 return true;
}

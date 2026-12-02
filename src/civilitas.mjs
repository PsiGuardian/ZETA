// CIVILITAS A: derived host-only transmission network; never a source of agent knowledge.
import {assertCulturalTransfers} from './cultura-vitalis.mjs';
const order=(a,b)=>a<b?-1:a>b?1:0;
const check=b=>{if(!b)throw RangeError('CIVILITAS boundary');};
const key=r=>JSON.stringify([r.offer.teacher,r.offer.learner,r.offer.bodyId,r.offer.constituent.id,r.offer.constituent.revision]);
const eventKey=r=>JSON.stringify([key(r),r.heardTick,r.heardRevision]);
const copy=structuredClone;
export function culturalTransmissionNetwork(m,ctx){
 check(m?.culturalTransfers&&m.hereditas&&m.cultura);
 const archive=m.culturalTransfers;
 assertCulturalTransfers(archive,m,ctx);
 const active=new Set(m.hereditas.provenance.map(eventKey)),edges=new Map(),nodes=new Set();
 const alive=new Set(ctx.lineage.filter(r=>r.born<=m.tick&&(r.death===null||r.death>m.tick)).map(r=>ctx.worldId+':human:'+r.id));
 for(const r of archive.transfers){
  const o=r.offer,k=key(r);
  nodes.add(o.teacher);nodes.add(o.learner);
  let edge=edges.get(k);
  if(!edge){edge={teacher:o.teacher,learner:o.learner,bodyId:o.bodyId,constituent:copy(o.constituent),firstTick:r.heardTick,lastTick:r.heardTick,transferCount:0,activeTestimonies:0,events:[]};edges.set(k,edge);}
  edge.lastTick=r.heardTick;edge.transferCount++;
  const isActive=active.has(eventKey(r));if(isActive)edge.activeTestimonies++;
  edge.events.push({tick:r.heardTick,revision:r.heardRevision,relationship:r.relationship,active:isActive});
 }
 return {version:1,scope:m.scope,tick:m.tick,revision:m.revision,startTick:archive.startTick,
  nodes:[...nodes].sort(order).map(organismId=>({organismId,alive:alive.has(organismId)})),
  edges:[...edges.entries()].sort((a,b)=>order(a[0],b[0])).map(([,e])=>e),
  transferCount:archive.transfers.length,
  interpretation:'historical directed transfers; not membership, expertise, cooperation or authorization'};
}
// Lossless deterministic chunks of the existing transfer archive for export only.
// This does not compact checkpoints or remove native receipt identifiers.
export function segmentCulturalTransfers(m,ctx,{size=256}={}){
 check(Number.isSafeInteger(size)&&size>=1&&size<=4096);
 check(m?.culturalTransfers);assertCulturalTransfers(m.culturalTransfers,m,ctx);
 const a=m.culturalTransfers,segments=[];
 for(let i=0;i<a.transfers.length;i+=size)segments.push({index:segments.length,offset:i,transfers:copy(a.transfers.slice(i,i+size))});
 return {version:1,scope:a.scope,tick:a.tick,revision:a.revision,startTick:a.startTick,count:a.transfers.length,size,segments};
}
export function restoreCulturalTransferSegments(manifest,m,ctx){
 check(manifest?.version===1&&manifest.scope===m.scope&&manifest.tick===m.tick&&manifest.revision===m.revision&&Number.isSafeInteger(manifest.size)&&manifest.size>=1&&manifest.size<=4096&&Number.isSafeInteger(manifest.count)&&manifest.count>=0&&Array.isArray(manifest.segments)&&manifest.segments.length===Math.ceil(manifest.count/manifest.size));
 const transfers=[];
 for(const [i,s] of manifest.segments.entries()){
  check(s.index===i&&s.offset===i*manifest.size&&Array.isArray(s.transfers)&&s.transfers.length===Math.min(manifest.size,manifest.count-s.offset));
  for(const r of s.transfers)transfers.push(copy(r));
 }
 const result={version:1,scope:manifest.scope,tick:manifest.tick,revision:manifest.revision,startTick:manifest.startTick,transfers};
 assertCulturalTransfers(result,m,ctx);
 // Source checkpoint is the authority: structural validation alone cannot detect
 // deletion or alteration of an expired historical event.
 check(JSON.stringify(result)===JSON.stringify(m.culturalTransfers));
 return result;
}

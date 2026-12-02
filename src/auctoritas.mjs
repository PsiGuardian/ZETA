import {assertReciprocitas} from './reciprocitas.mjs';
import {assertCultura,archiveCulturalTransfers,assertCulturalTransfers} from './cultura-vitalis.mjs';
import {advanceHereditas,assertHereditas} from './hereditas.mjs';
import {assertVitalTradition} from './traditio-vitalis.mjs';
import {assertSustentatio} from './sustentatio.mjs';
import {assertPerennitas} from './perennitas.mjs';
import {maintenanceFeedback} from './maintentio.mjs';
import {assertRegulatio} from './regulatio.mjs';
import {receiveMetabolicFeedback} from './metabolica.mjs';
// ZC external authority candidate: consume confirmed native poses once, emit intentions only.
const check=b=>{if(!b)throw RangeError('AUCTORITAS invalid external locomotion boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,255}$/.test(x);
const pos=x=>x&&Number.isFinite(x.x)&&Number.isFinite(x.z)&&(x.y===undefined||Number.isFinite(x.y));
const copy=x=>JSON.parse(JSON.stringify(x));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,(a.y??0)-(b.y??0));
const order=(a,b)=>a<b?-1:a>b?1:0;
const living=s=>[...s.agents.map(a=>({a,kind:'human'})),...(s.fauna?.animals??[]).map(a=>({a,kind:'animal'}))];
const ref=(w,k,a)=>w+':'+k+':'+a.id;
const medium=a=>a.species==='fish'?'water':a.species==='bird'?'air':'land';
const pose=(p,k)=>k==='human'?{x:p.x,z:p.z}:{x:p.x,y:p.y,z:p.z};
export function initAuthority(){return {version:1,worldId:null,scope:null,revision:-1,previousRevision:-1,tick:-1,bindings:[],intents:[],outcomes:[]};}
export function locomotionIntent(worldId,tick,kind,a,target){
 check(token(worldId)&&nat(tick)&&pos(target)&&pos(a.natura.position));
 const organismId=ref(worldId,kind,a);
 return {id:organismId+':locomotion:'+tick,organismId,tick,kind,frame:'natura-world',from:pose(a.natura.position,kind),target:pose(target,kind),activity:a.natura.activity};
}
function validateCommand(command,intentId,distanceM,previousRevision,revision){
 check(command&&Object.keys(command).sort().join(',')==='admission,commandId,expectedRevision,intentId,status'&&command.intentId===intentId&&['refused','admitted','unobserved'].includes(command.admission));
 if(command.admission==='admitted'){
  check(token(command.commandId)&&nat(command.expectedRevision)&&command.expectedRevision>=previousRevision&&command.expectedRevision<revision&&['realized','stationary','failed','unobserved'].includes(command.status));
  if(command.status==='realized')check(distanceM>1e-8);
  if(command.status==='stationary')check(distanceM<=1e-8);
 }else check(command.status===command.admission&&command.commandId===null&&command.expectedRevision===null);
}
// Inputs are attestations from the trusted coupling host, not arbitrary client commands.
// Pose is separate from command status; passive motion is possible even on refusal.
export function prepareAuthority(s,c,physics,worldId,batch){
 const old=s.auctoritas,live=living(s);
 check(token(worldId)&&old&&batch?.schema===1&&batch.worldId===worldId&&batch.tick===s.tick&&token(batch.scope)&&nat(batch.revision)&&batch.revision>old.revision&&batch.frame==='natura-world'&&(old.worldId===null||old.worldId===worldId&&old.scope===batch.scope)&&Array.isArray(batch.rows)&&batch.rows.length===live.length);
 const rows=new Map(),actors=new Set(),bodies=new Set(),bindings=copy(old.bindings),prior=new Map(old.intents.map(i=>[i.organismId,i])),byId=new Map(bindings.map(b=>[b.organismId,b])),oldActors=new Map(bindings.map(b=>[b.actorId,b.organismId])),oldBodies=new Map(bindings.map(b=>[b.bodyId,b.organismId]));
 for(const r of batch.rows){check(token(r?.organismId)&&token(r.actorId)&&token(r.bodyId)&&!rows.has(r.organismId)&&!actors.has(r.actorId)&&!bodies.has(r.bodyId)&&pos(r.position));rows.set(r.organismId,r);actors.add(r.actorId);bodies.add(r.bodyId);}
 const changes=[],outcomes=[];
 for(const {a,kind} of live){
  const organismId=ref(worldId,kind,a),r=rows.get(organismId),previous=byId.get(organismId),intent=prior.get(organismId);
  check(r&&(!previous||previous.actorId===r.actorId&&previous.bodyId===r.bodyId)&&(!oldActors.has(r.actorId)||oldActors.get(r.actorId)===organismId)&&(!oldBodies.has(r.bodyId)||oldBodies.get(r.bodyId)===organismId));
  check(kind==='human'||Number.isFinite(r.position.y));
  const position=pose(r.position,kind),p=kind==='human'?physics.natura:physics.wildlife,cell=p.cellAt(c,position);
  check(nat(cell)&&cell<c.width*c.height&&(kind==='human'||p.contains(c,medium(a),position)));
  const from=pose(a.natura.position,kind),distanceM=distance(from,position),command=r.command??null;
  check(pos(from)&&Number.isFinite(distanceM));
  if(intent)validateCommand(command,intent.id,distanceM,old.revision,batch.revision);
  else check(command===null);
  if(!previous)bindings.push({organismId,actorId:r.actorId,bodyId:r.bodyId});
  changes.push({a,position,cell,kind});
  outcomes.push({organismId,actorId:r.actorId,bodyId:r.bodyId,tick:s.tick,revision:batch.revision,from,position,distanceM:previous?distanceM:null,command:copy(command),status:previous?'observed':'initial-binding'});
 }
 check(bindings.length<=100000);
 const nativeSocial=batch.metabolicFeedback?.vitalEncounters!==undefined||old.metabolic?.hereditas!==undefined;
 if(nativeSocial)check(s.vita?.lineage&&batch.metabolicFeedback&&batch.metabolicFeedback.vitalExchanges===undefined);
 const metabolic=batch.metabolicFeedback===undefined?null:receiveMetabolicFeedback(old.metabolic??null,batch.metabolicFeedback,{scope:batch.scope,tick:s.tick,revision:batch.revision,previousRevision:old.revision,bindings:outcomes});
 if(nativeSocial){const ctx={worldId,lineage:s.vita.lineage};Object.assign(metabolic,advanceHereditas(old.metabolic??null,metabolic,batch.metabolicFeedback.vitalEncounters??[],ctx));if(metabolic.cultura)metabolic.culturalTransfers=archiveCulturalTransfers(old.metabolic?.culturalTransfers??null,metabolic,ctx);}
 check((old.metabolic===undefined||metabolic!==null)&&(!metabolic||c.subsistenceAuthority==='external-acquisition-v1'));
 return {changes,ledger:{version:1,worldId,scope:batch.scope,revision:batch.revision,previousRevision:old.revision,tick:s.tick,bindings:bindings.sort((a,b)=>order(a.organismId,b.organismId)),intents:[],outcomes:outcomes.sort((a,b)=>order(a.organismId,b.organismId)),...(metabolic?{metabolic}: {})}};
}
export function applyAuthority(s,prepared){
 for(const {a,position,cell,kind} of prepared.changes){if(kind==='human'&&a.cell!==cell)s.metrics.migrations++;a.natura.position=position;a.cell=cell;a.natura.lastReceipt=null;delete a.natura.kinesis;if(!a.natura.visited.includes(cell))a.natura.visited.push(cell);}
 s.auctoritas=prepared.ledger;
}
export function finishAuthority(s,intents){
 const a=s.auctoritas,ids=new Set(living(s).map(({a:x,kind})=>ref(a.worldId,kind,x)));
 a.intents=intents.filter(i=>ids.has(i.organismId)).sort((x,y)=>order(x.organismId,y.organismId));
}
export function assertAuthority(s,c){
 if(!c.locomotionAuthority){check(s.auctoritas===undefined);return;}
 const x=s.auctoritas;check(x?.version===1&&Array.isArray(x.bindings)&&Array.isArray(x.intents)&&Array.isArray(x.outcomes)&&x.tick===s.tick-1&&Number.isSafeInteger(x.revision)&&Number.isSafeInteger(x.previousRevision)&&x.previousRevision>=-1);
 if(s.tick===0){check(x.worldId===null&&x.scope===null&&x.revision===-1&&x.previousRevision===-1&&!x.bindings.length&&!x.intents.length&&!x.outcomes.length);return;}
 check(token(x.worldId)&&token(x.scope)&&nat(x.revision)&&x.previousRevision<x.revision&&x.bindings.length<=100000);
 for(const k of ['organismId','actorId','bodyId'])check(x.bindings.every(b=>token(b[k]))&&new Set(x.bindings.map(b=>b[k])).size===x.bindings.length);
 const live=new Map(living(s).map(({a,kind})=>[ref(x.worldId,kind,a),{a,kind}]));
 const seen=new Set(),byId=new Map(x.bindings.map(b=>[b.organismId,b]));
 for(const i of x.intents){const r=live.get(i.organismId);check(r&&!seen.has(i.organismId)&&i.kind===r.kind&&i.tick===s.tick&&i.id===i.organismId+':locomotion:'+i.tick&&i.frame==='natura-world'&&pos(i.from)&&pos(i.target)&&distance(i.from,r.a.natura.position)<=1e-8);seen.add(i.organismId);}
 const received=new Set();for(const r of x.outcomes){const b=byId.get(r.organismId);check(b&&!received.has(r.organismId)&&r.actorId===b.actorId&&r.bodyId===b.bodyId&&r.tick===x.tick&&r.revision===x.revision&&pos(r.from)&&pos(r.position)&&['observed','initial-binding'].includes(r.status)&&(r.distanceM===null||Number.isFinite(r.distanceM)&&r.distanceM>=0&&Math.abs(r.distanceM-distance(r.from,r.position))<=1e-8));if(r.status==='initial-binding')check(r.distanceM===null&&r.command===null);else check(r.distanceM!==null);
  if(r.command!==null)validateCommand(r.command,r.organismId+':locomotion:'+x.tick,r.distanceM,x.previousRevision,x.revision);
  const a=live.get(r.organismId);if(a)check(distance(a.a.natura.position,r.position)<=1e-8);
  received.add(r.organismId);}
 for(const id of live.keys())if(byId.has(id))check(received.has(id));
 if(x.metabolic!==undefined){const m=x.metabolic;check(c.subsistenceAuthority==='external-acquisition-v1'&&m.version===1&&m.scope===x.scope&&m.tick===x.tick&&m.revision===x.revision&&Array.isArray(m.receiptIds)&&new Set(m.receiptIds).size===m.receiptIds.length&&m.receiptIds.every(token)&&Array.isArray(m.observations)&&Array.isArray(m.intentions)&&Array.isArray(m.intakes));
  for(const v of m.observations)check(byId.get(v.organismId)?.actorId===v.actorId&&v.scope===x.scope&&v.tick===x.tick&&v.revision===x.revision);
  const receiptIds=new Set(m.receiptIds);
  for(const r of m.intakes)check(receiptIds.has(r.nativeReceiptId)&&r.biologicalCreditAuthorized===false&&r.revision<=x.revision&&r.fromRevision>=x.previousRevision);
  if(m.reciprocitas!==undefined)assertReciprocitas(m.reciprocitas,m,x.outcomes);
  if(m.regulation!==undefined)assertRegulatio(m.regulation,m);
  if(m.maintenance!==undefined)check(m.regulation!==undefined&&JSON.stringify(m.maintenance)===JSON.stringify(maintenanceFeedback(m)));
  if(m.perennitas!==undefined){check(m.maintenance!==undefined);assertPerennitas(m.perennitas,m);}
  if(m.cultura!==undefined){check(m.sustentatio!==undefined);assertCultura(m.cultura,m,x.outcomes);}
  if(m.sustentatio!==undefined){check(m.perennitas!==undefined);assertSustentatio(m.sustentatio,m,x.outcomes);}
  if(m.vitalTradition!==undefined){check(m.sustentatio!==undefined);assertVitalTradition(m.vitalTradition,m);}
  if(m.hereditas!==undefined){check(s.vita?.lineage);assertHereditas(m.hereditas,m,{worldId:x.worldId,lineage:s.vita.lineage});}
  if(m.culturalTransfers!==undefined){check(m.hereditas&&m.cultura);assertCulturalTransfers(m.culturalTransfers,m,{worldId:x.worldId,lineage:s.vita.lineage});}
 }
}

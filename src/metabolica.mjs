import {updateReciprocitas} from './reciprocitas.mjs';
import {updateCultura} from './cultura-vitalis.mjs';
import {refreshSustentatioPlans} from './sustentatio.mjs';
import {updateVitalTradition} from './traditio-vitalis.mjs';
import {updateSustentatio,assertSustentatio} from './sustentatio.mjs';
import {updatePerennitas,assertPerennitas} from './perennitas.mjs';
import {maintenanceFeedback} from './maintentio.mjs';
import {updateRegulatio,assertRegulatio} from './regulatio.mjs';
import {regionalHomeostasis,homeostaticPriorities} from './homeostasis.mjs';
// METABOLICA: cognitive observation of SI native reserves, not a physical writer.
const check=b=>{if(!b)throw RangeError('METABOLICA observation boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const id=x=>typeof x==='string'&&x.length>0&&x.length<=256;
const copy=structuredClone;
const sort=(a,b)=>a<b?-1:a>b?1:0;
const index=(rows,k)=>{check(Array.isArray(rows));const m=new Map();for(const r of rows){check(id(r?.[k])&&!m.has(r[k]));m.set(r[k],r);}return m;};
const key=r=>{check(id(r?.id)&&nat(r.revision)&&r.revision>0);return JSON.stringify([r.id,r.revision]);};
const phases=['solidG','liquidG','vapourG'];
function stocks(rows){const m=new Map();check(Array.isArray(rows));for(const r of rows){const k=key(r.ref);check(!m.has(k)&&phases.every(p=>nat(r[p])));m.set(k,r);}return m;}
export function observeMetabolica(packet){
 check(packet?.version===1&&id(packet.organismId)&&id(packet.actorId)&&id(packet.scope)&&nat(packet.tick)&&nat(packet.revision)&&Number.isFinite(packet.physicalTimeS)&&packet.physicalTimeS>=0&&nat(packet.workRemainingUJ));
 const m=packet.metabolism;check(m?.version===1&&m.actorId===packet.actorId&&typeof m.motorPassive==='boolean'&&Number.isFinite(m.massKg)&&m.massKg>=0);
 const segments=index(m.segments,'bodyId'),totals=stocks(m.totals),sum=new Map();
 let mass=0;for(const s of segments.values()){check(Number.isFinite(s.massKg)&&s.massKg>0);mass+=s.massKg;let grams=0;for(const [k,r] of stocks(s.constituents)){const q=sum.get(k)??[0,0,0];phases.forEach((p,i)=>{q[i]+=r[p];grams+=r[p];check(nat(q[i])&&nat(grams));});sum.set(k,q);}check(Math.abs(grams/1000-s.massKg)<=1e-8);}
 check(Math.abs(mass-m.massKg)<=1e-8&&sum.size===totals.size);
 for(const [k,r] of totals)check(sum.has(k)&&phases.every((p,i)=>sum.get(k)[i]===r[p]));
 const energy=m.energy;if(energy!==null){check(energy?.actorId===packet.actorId&&['vitalRateUJPerS','dueUJ','vitalSpentUJ','unmetUJ','actuationSpentUJ'].every(k=>nat(energy[k]))&&energy.dueUJ===Math.floor(packet.physicalTimeS*energy.vitalRateUJPerS)&&energy.vitalSpentUJ+energy.unmetUJ===energy.dueUJ);}
 const regions=[],seen=new Set();for(const n of index(m.vascularNetworks??[],'networkId').values()){
  check(n.version===1&&n.actorId===packet.actorId&&n.physicalTimeS===packet.physicalTimeS);
  const k=key(n.constituent);
  for(const c of index(n.compartments,'bodyId').values()){
   const s=segments.get(c.bodyId);check(s&&!seen.has(c.bodyId)&&['intake','tissue','residue','reservoir'].includes(c.role)&&nat(c.minG)&&nat(c.maxG)&&c.minG<c.maxG&&nat(c.liquidG)&&c.liquidG<=c.maxG&&c.deficitG===Math.max(0,c.minG-c.liquidG)&&c.capacityRemainingG===c.maxG-c.liquidG&&stocks(s.constituents).get(k)?.liquidG===c.liquidG&&Number.isFinite(c.pressurePa));seen.add(c.bodyId);
   regions.push({networkId:n.networkId,bodyId:c.bodyId,role:c.role,constituent:copy(n.constituent),liquidG:c.liquidG,minG:c.minG,maxG:c.maxG,deficitG:c.deficitG,capacityRemainingG:c.capacityRemainingG});
  }
 }
 regions.sort((a,b)=>sort(a.networkId,b.networkId)||sort(a.bodyId,b.bodyId));
 const homeostasis=regionalHomeostasis(packet);
 return {version:1,...(homeostasis?{homeostasis}:{}),scope:packet.scope,tick:packet.tick,revision:packet.revision,organismId:packet.organismId,actorId:packet.actorId,physicalTimeS:packet.physicalTimeS,motorPassive:m.motorPassive,workRemainingUJ:packet.workRemainingUJ,energy:copy(energy),totals:copy(m.totals),regions};
}
// Local biological priorities are suggestions; HYDROS selects actual flow,
// shape, quantity, feasibility and energy debit. No normalized reserve credit.
export function metabolicIntent(view,{reserveFloorUJ=0}={}){
 check(nat(reserveFloorUJ)&&view?.version===1&&nat(view.workRemainingUJ)&&Array.isArray(view.regions)&&typeof view.motorPassive==='boolean');
 if(view.motorPassive)return {status:'passive',intentions:[]};
 const intentions=[],base={organismId:view.organismId,tick:view.tick,revision:view.revision};
 const networks=[...new Set(view.regions.map(r=>r.networkId))].sort(sort);
 for(const n of networks){
  const rs=view.regions.filter(r=>r.networkId===n),deficitG=rs.reduce((s,r)=>s+r.deficitG,0),surplusG=rs.reduce((s,r)=>s+Math.max(0,r.liquidG-r.minG),0);check(nat(deficitG)&&nat(surplusG));
  if(deficitG>0)intentions.push({...base,kind:surplusG>0?'request-distribution':'seek-liquid',networkId:n,constituent:copy(rs[0].constituent),deficitG,regionalDeficits:rs.filter(r=>r.deficitG>0).map(r=>({bodyId:r.bodyId,deficitG:r.deficitG}))});
 }
 if(view.workRemainingUJ<reserveFloorUJ)intentions.push({...base,kind:'seek-energy',reserveDeficitUJ:reserveFloorUJ-view.workRemainingUJ});
 return {status:'observed',intentions};
}

// Each accepted packet is one physical barrier. Repeated receipts never
// produce a second cognitive accounting entry, including after restoration.
export function receiveMetabolicFeedback(previous,feedback,{scope,tick,revision,previousRevision,bindings}){
 check(id(scope)&&nat(tick)&&nat(revision)&&Number.isSafeInteger(previousRevision)&&previousRevision>=-1&&revision>previousRevision&&feedback?.version===1&&Array.isArray(feedback.observations)&&Array.isArray(feedback.intakes)&&feedback.intakes.length<=64);
 if(previous!==null){check(previous.version===1&&previous.scope===scope&&previous.tick===tick-1&&previous.revision===previousRevision&&Array.isArray(previous.receiptIds));}
 const bound=index(bindings,'organismId'),seen=new Set(previous?.receiptIds??[]);check(seen.size===(previous?.receiptIds.length??0)&&[...seen].every(id));
 const observations=[],intents=[],received=[];
 for(const raw of index(feedback.observations,'organismId').values()){
  const b=bound.get(raw.organismId);check(b&&b.actorId===raw.actorId&&raw.scope===scope&&raw.tick===tick&&raw.revision===revision);
  const v=observeMetabolica(raw);check(raw.metabolism.segments.some(s=>s.bodyId===b.bodyId));
  observations.push(v);
  // No invented reserve threshold: only regional native minima and an
  // explicitly provided host-calibrated reserve floor.
  if(v.homeostasis){const p=homeostaticPriorities(v,previous?.observations?.find(o=>o.organismId===v.organismId)??null,{reserveFloorUJ:raw.reserveFloorUJ??0});v.forecast=p.forecast;intents.push(...p.intentions);}
  else intents.push(...metabolicIntent(v,{reserveFloorUJ:raw.reserveFloorUJ??0}).intentions);
 }
 const observed=index(observations,'organismId'),revisions=new Set();
 for(const r of feedback.intakes){
  const v=observed.get(r?.organismId);
  check(v&&r.version===1&&r.scope===scope&&r.tick===tick&&r.actorId===v.actorId&&id(r.nativeReceiptId)&&!seen.has(r.nativeReceiptId)&&nat(r.fromRevision)&&r.fromRevision>=previousRevision&&r.revision===r.fromRevision+1&&r.revision<=revision&&!revisions.has(r.revision)&&id(r.from)&&id(r.to)&&r.from!==r.to&&['solid','liquid'].includes(r.phase)&&nat(r.grams)&&r.grams>0&&nat(r.handlingWorkUJ)&&nat(r.workCreditedUJ)&&r.biologicalCreditAuthorized===false&&v.totals.some(s=>key(s.ref)===key(r.constituent)));
  const e=r.energyConversion;check(e===null?r.workCreditedUJ===0:e&&e.sourceBodyId===r.from&&e.consumedG===r.grams&&nat(e.potentialDebitedUJ)&&nat(e.unrecoveredUJ)&&nat(e.remainingPotentialUJ)&&e.workCreditedUJ===r.workCreditedUJ&&e.potentialDebitedUJ===e.workCreditedUJ+e.unrecoveredUJ);
  seen.add(r.nativeReceiptId);revisions.add(r.revision);received.push(copy(r));
 }
 const result={version:1,scope,tick,revision,observations:observations.sort((a,b)=>sort(a.organismId,b.organismId)),intentions:intents.sort((a,b)=>sort(a.organismId,b.organismId)||sort(a.kind,b.kind)),intakes:received.sort((a,b)=>a.revision-b.revision),receiptIds:[...seen].sort(sort)};
 if(previous?.regulation||observations.some(v=>v.homeostasis)){result.regulation=updateRegulatio(previous?.regulation??null,result);assertRegulatio(result.regulation,result);}
 if(feedback.reciprocitas!==undefined||previous?.reciprocitas){result.reciprocitas=updateReciprocitas(previous?.reciprocitas??null,result,feedback.reciprocitas??[],bindings);}
 if(result.regulation){result.maintenance=maintenanceFeedback(result);result.perennitas=updatePerennitas(previous?.perennitas??null,result);assertPerennitas(result.perennitas,result);}
 if(feedback.resources!==undefined||previous?.sustentatio){check(result.perennitas);result.sustentatio=updateSustentatio(previous?.sustentatio??null,result,feedback.resources??[],bindings);}
 if(feedback.cultura!==undefined)check(feedback.cultura===true);
 if(feedback.cultura===true||previous?.cultura){check(result.sustentatio);result.cultura=updateCultura(previous?.cultura??null,result,bindings);result.sustentatio=refreshSustentatioPlans(result.sustentatio,result);}
 if(result.sustentatio)assertSustentatio(result.sustentatio,result,bindings);
 if(feedback.vitalExchanges!==undefined||previous?.vitalTradition){check(result.sustentatio);result.vitalTradition=updateVitalTradition(previous,result,feedback.vitalExchanges??[]);}
 return result;
}

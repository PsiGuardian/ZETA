import test from 'node:test';import assert from 'node:assert/strict';import {observeMetabolica,metabolicIntent,receiveMetabolicFeedback} from '../src/metabolica.mjs';
const ref={id:'water',revision:1},stock=g=>({ref,solidG:0,liquidG:g,vapourG:0}),matrix={ref:{id:'matrix',revision:1},solidG:2000,liquidG:0,vapourG:0};
const packet={version:1,scope:'w',tick:1,revision:2,organismId:'w:human:1',actorId:'a',physicalTimeS:.125,workRemainingUJ:50,metabolism:{version:1,actorId:'a',massKg:4.1,motorPassive:false,segments:[{bodyId:'a',massKg:2.088,constituents:[matrix,stock(88)]},{bodyId:'b',massKg:2.012,constituents:[matrix,stock(12)]}],totals:[{...matrix,solidG:4000},stock(100)],energy:{actorId:'a',vitalRateUJPerS:1000,dueUJ:125,vitalSpentUJ:100,unmetUJ:25,actuationSpentUJ:0},vascularNetworks:[{version:1,networkId:'blood',actorId:'a',physicalTimeS:.125,constituent:ref,compartments:[{bodyId:'a',role:'reservoir',minG:25,maxG:200,liquidG:88,deficitG:0,capacityRemainingG:112,pressurePa:880},{bodyId:'b',role:'tissue',minG:25,maxG:200,liquidG:12,deficitG:13,capacityRemainingG:188,pressurePa:120}]}]}};
test('physical regional deficits and finite work remain separate; no stock mutation',()=>{const p=structuredClone(packet),v=observeMetabolica(p),r=metabolicIntent(v,{reserveFloorUJ:100});assert.deepEqual(p,packet);assert.equal(r.intentions[0].kind,'request-distribution');assert.equal(r.intentions[0].deficitG,13);assert.equal(r.intentions[1].reserveDeficitUJ,50);assert.equal(v.energy.unmetUJ,25);assert.equal(metabolicIntent({...v,motorPassive:true}).intentions.length,0);});
test('inconsistent native stocks, foreign compartment and energy ledger rejected',()=>{for(const change of [p=>p.metabolism.totals[1].liquidG++,p=>p.metabolism.vascularNetworks[0].compartments[1].deficitG++,p=>p.metabolism.vascularNetworks[0].compartments[1].bodyId='foreign',p=>p.metabolism.energy.dueUJ++]){const p=structuredClone(packet);change(p);assert.throws(()=>observeMetabolica(p));}});

test('native intake observations are accounted once across successive barriers and restored memory',()=>{
 const b={scope:'w',tick:1,revision:2,previousRevision:0,bindings:[{organismId:packet.organismId,actorId:'a',bodyId:'a'}]};
 const r={version:1,scope:'w',tick:1,organismId:packet.organismId,actorId:'a',nativeReceiptId:'in',fromRevision:1,revision:2,from:'source',to:'a',constituent:ref,phase:'liquid',grams:12,handlingWorkUJ:120,workCreditedUJ:0,energyConversion:null,biologicalCreditAuthorized:false};
 const first=receiveMetabolicFeedback(null,{version:1,observations:[packet],intakes:[r]},b);assert.deepEqual(first.receiptIds,['in']);assert.equal(first.intakes[0].grams,12);
 const next={...b,tick:2,revision:3,previousRevision:2},p={...packet,tick:2,revision:3},restored=structuredClone(first);
 assert.throws(()=>receiveMetabolicFeedback(restored,{version:1,observations:[p],intakes:[{...r,tick:2,fromRevision:2,revision:3}]},next));
 const v=receiveMetabolicFeedback(restored,{version:1,observations:[p],intakes:[]},next);assert.deepEqual(v.receiptIds,['in']);assert.deepEqual(v.intakes,[]);assert.equal(v.observations[0].workRemainingUJ,50);
 assert.throws(()=>receiveMetabolicFeedback(first,{version:1,observations:[packet],intakes:[]},b));
});

import {homeostaticPriorities,homeostaticBias} from '../src/homeostasis.mjs';
function regionalPacket(){
 const p=structuredClone(packet),n=p.metabolism.vascularNetworks[0],region=(bodyId,remainingUJ,targetWorkUJ)=>({bodyId,remainingUJ,targetWorkUJ,allocatedUJ:remainingUJ,receivedUJ:0,releasedUJ:0,exportedUJ:0,pumpSpentUJ:0,vitalSpentUJ:0,vitalDueUJ:0,unmetVitalUJ:0,vitalRateUJPerS:0,deficitUJ:Math.max(0,targetWorkUJ-remainingUJ),deliveryStatus:remainingUJ<targetWorkUJ?'delivery-deficit':'adequate'});
 n.perfusion={version:1,networkId:'blood',actorId:'a',physicalTimeS:p.physicalTimeS,unit:'microjoule',actorRemainingUJ:50,actorUnallocatedUJ:10,regionalRemainingUJ:40,regions:[region('a',35,25),region('b',5,25)]};
 n.regeneration={version:1,networkId:'blood',actorId:'a',physicalTimeS:p.physicalTimeS,regions:[{bodyId:'b',damage:10,integrityPPM:999990,remainingWorkUJ:5,repairPointsPerG:5,repairUJPerG:5,maxUsefulRepairG:2,fundedRepairG:1,repairConstituent:{id:'matrix',revision:1}}]};
 n.phase='contraction';n.flowStatus='observing';return p;
}
test('regional energy and repair priorities are native and bounded; no normalized reserve conversion',()=>{
 const p=regionalPacket(),before=structuredClone(p),v=observeMetabolica(p),r=homeostaticPriorities(v);
 assert.deepEqual(p,before);assert.equal(v.homeostasis.unallocatedUJ,10);assert.ok(r.intentions.some(i=>i.kind==='request-regional-allocation'&&i.deficitUJ===20));assert.ok(r.intentions.some(i=>i.kind==='request-perfusion-review'));assert.ok(r.intentions.some(i=>i.kind==='request-repair'&&i.damage===10));
 assert.equal(r.forecast.vitalForecastUJ,1000);assert.equal(r.forecast.motorForecastUJ,null);assert.deepEqual(homeostaticBias(r.intentions,p.organismId),{explore:.25,rest:.4});assert.deepEqual(homeostaticBias(r.intentions,'foreign'),{explore:0,rest:0});
 assert.deepEqual(homeostaticPriorities({...v,motorPassive:true}).intentions,[]);assert.equal(v.homeostasis.cycles[0].phase,'contraction');
});
test('native regional accounts cannot double allocate or invent repair funding',()=>{
 for(const mutate of [p=>p.metabolism.vascularNetworks[0].perfusion.actorUnallocatedUJ++,p=>p.metabolism.vascularNetworks[0].perfusion.regions[1].remainingUJ++,p=>p.metabolism.vascularNetworks[0].regeneration.regions[0].fundedRepairG++,p=>{p.metabolism.vascularNetworks[0].perfusion.regions[0].receivedUJ++;p.metabolism.vascularNetworks[0].perfusion.regions[0].allocatedUJ--;}]){const p=regionalPacket();mutate(p);assert.throws(()=>observeMetabolica(p));}
});
test('shortage beyond internal surplus yields both redistribution and external search; motor forecast needs adjacent observations',()=>{
 const p=regionalPacket(),n=p.metabolism.vascularNetworks[0];n.compartments[0].minG=80;n.compartments[1].minG=40;n.compartments[1].deficitG=28;
 const v=observeMetabolica(p),prev={...v,tick:0,revision:1,physicalTimeS:0,energy:{...v.energy,actuationSpentUJ:0}},current={...v,energy:{...v.energy,actuationSpentUJ:5}};
 const r=homeostaticPriorities(current,prev);assert.equal(r.forecast.motorForecastUJ,40);assert.ok(r.intentions.some(i=>i.kind==='request-distribution'&&i.deficitG===28));assert.ok(r.intentions.some(i=>i.kind==='seek-liquid'&&i.deficitG===20));
 assert.equal(homeostaticPriorities(current,{...prev,scope:'other'}).forecast.motorForecastUJ,null);
});
test('homeostatic intentions are attached to current feedback and restored deterministically',()=>{
 const p=regionalPacket(),b={scope:'w',tick:1,revision:2,previousRevision:0,bindings:[{organismId:p.organismId,actorId:'a',bodyId:'a'}]},f={version:1,observations:[p],intakes:[]};
 const m=receiveMetabolicFeedback(null,f,b);assert.ok(m.intentions.some(i=>i.kind==='request-repair'));assert.equal(m.observations[0].forecast.vitalForecastUJ,1000);
 const next={...p,tick:2,revision:3},opts={...b,tick:2,revision:3,previousRevision:2},feed={...f,observations:[next]};
 assert.deepEqual(receiveMetabolicFeedback(m,feed,opts),receiveMetabolicFeedback(structuredClone(m),feed,opts));
});

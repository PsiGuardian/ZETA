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

import {assertPerennitas} from '../src/perennitas.mjs';
import {initAuthority,prepareAuthority,applyAuthority,finishAuthority,assertAuthority} from '../src/auctoritas.mjs';
test('PERENNITAS uses confirmed intake associations without treating them as causal or physical authorization',()=>{
 const make=(tick,revision,a,b)=>{
  const p=regionalPacket(),n=p.metabolism.vascularNetworks[0];
  p.tick=tick;p.revision=revision;p.metabolism.massKg=4+(a+b)/1000;p.metabolism.totals[1].liquidG=a+b;
  for(const [i,g,min] of [[0,a,80],[1,b,40]]){
   const s=p.metabolism.segments[i],c=n.compartments[i];s.massKg=2+g/1000;s.constituents[1].liquidG=g;
   Object.assign(c,{minG:min,liquidG:g,deficitG:Math.max(0,min-g),capacityRemainingG:c.maxG-g,pressurePa:g*10});
  }
  return p;
 };
 const binding={organismId:packet.organismId,actorId:'a',bodyId:'a'};
 const feed=(previous,tick,revision,previousRevision,a,b,intakes=[])=>receiveMetabolicFeedback(previous,{version:1,observations:[make(tick,revision,a,b)],intakes},{scope:'w',tick,revision,previousRevision,bindings:[binding]});
 const intake=(tick,revision,grams)=>({version:1,scope:'w',tick,organismId:binding.organismId,actorId:'a',nativeReceiptId:'in-'+tick,fromRevision:revision-1,revision,from:'source',to:'b',constituent:ref,phase:'liquid',grams,handlingWorkUJ:10,workCreditedUJ:0,energyConversion:null,biologicalCreditAuthorized:false});
 const a=feed(null,1,2,0,88,12),b=feed(a,2,3,2,88,22,[intake(2,3,10)]),c=feed(b,3,4,3,98,17,[intake(3,4,5)]);
 const first=a.perennitas.plans[0],last=c.perennitas.plans[0],r=last.responses.find(x=>x.kind==='liquid-intake');
 assert.equal(first.resourceNeeds.find(x=>x.kind==='liquid').deficitG,20);assert.equal(first.resourceNeeds.find(x=>x.kind==='liquid').sourceObserved,false);
 assert.equal(r.improved,1);assert.equal(r.worsened,1);assert.equal(r.unchanged,0);assert.deepEqual(r.receiptIds,['in-2','in-3']);
 assert.equal(last.tasks.find(x=>x.kind==='seek-liquid').consecutiveObservations,3);
 assert.equal(assertPerennitas(c.perennitas,c),true);assert.deepEqual(c,feed(structuredClone(b),3,4,3,98,17,[intake(3,4,5)]));
 const bad=structuredClone(c.perennitas);bad.plans[0].responses[0].improved++;assert.throws(()=>assertPerennitas(bad,c));
});
test('PERENNITAS is checkpointed by AUCTORITAS, replays exactly and rejects a fabricated plan',()=>{
 const agent={id:1,cell:0,natura:{position:{x:1,z:1},visited:[0],activity:'rest',lastReceipt:null}},state={tick:0,agents:[agent],metrics:{migrations:0},auctoritas:initAuthority()},config={locomotionAuthority:'external-v1',subsistenceAuthority:'external-acquisition-v1',width:2,height:2},physics={natura:{cellAt:()=>0}};
 const batch=(tick,revision)=>({schema:1,worldId:'w',scope:'w',tick,revision,frame:'natura-world',rows:[{organismId:packet.organismId,actorId:'a',bodyId:'a',position:{x:1,z:1},command:null}],metabolicFeedback:{version:1,observations:[{...regionalPacket(),tick,revision}],intakes:[]}});
 const next=(s,b)=>{applyAuthority(s,prepareAuthority(s,config,physics,'w',b));finishAuthority(s,[]);s.tick++;assertAuthority(s,config);};
 next(state,batch(0,0));const restored=structuredClone(state);next(state,batch(1,1));next(restored,batch(1,1));assert.deepEqual(state,restored);
 const plan=state.auctoritas.metabolic.perennitas.plans[0];assert.equal(plan.tasks.find(x=>x.kind==='request-repair').consecutiveObservations,2);
 const bad=structuredClone(state);bad.auctoritas.metabolic.perennitas.plans[0].tasks[0].status='executed';assert.throws(()=>assertAuthority(bad,config));
});

test('receipt history has no artificial 4096-ID lifetime cap and still refuses old identifiers',()=>{
 const prior={version:1,scope:'w',tick:0,revision:1,receiptIds:Array.from({length:4096},(_,i)=>'old-'+i)},b={scope:'w',tick:1,revision:2,previousRevision:1,bindings:[{organismId:packet.organismId,actorId:'a',bodyId:'a'}]};
 const r={version:1,scope:'w',tick:1,organismId:packet.organismId,actorId:'a',nativeReceiptId:'new',fromRevision:1,revision:2,from:'source',to:'a',constituent:ref,phase:'liquid',grams:12,handlingWorkUJ:120,workCreditedUJ:0,energyConversion:null,biologicalCreditAuthorized:false};
 const result=receiveMetabolicFeedback(prior,{version:1,observations:[packet],intakes:[r]},b);assert.equal(result.receiptIds.length,4097);
 assert.throws(()=>receiveMetabolicFeedback(prior,{version:1,observations:[packet],intakes:[{...r,nativeReceiptId:'old-0'}]},b));
 const next={...b,tick:2,revision:3,previousRevision:2},p={...packet,tick:2,revision:3};
 assert.throws(()=>receiveMetabolicFeedback(structuredClone(result),{version:1,observations:[p],intakes:[{...r,tick:2,fromRevision:2,revision:3,nativeReceiptId:'old-0'}]},next));
});
test('optional resource sightings feed the same metabolic barrier, never current knowledge of an unseen source',()=>{
 const p=regionalPacket(),n=p.metabolism.vascularNetworks[0];n.compartments[0].minG=80;n.compartments[1].minG=40;n.compartments[1].deficitG=28;
 const b={scope:'w',tick:1,revision:2,previousRevision:0,bindings:[{organismId:p.organismId,actorId:'a',bodyId:'a',position:{x:1,z:1}}]},r={version:1,scope:'w',tick:1,revision:2,organismId:p.organismId,actorId:'a',bodyId:'spring',constituent:ref,phase:'liquid',availableG:50,position:{x:3,z:1},frame:'natura-world',status:'observed'};
 const a=receiveMetabolicFeedback(null,{version:1,observations:[p],intakes:[],resources:[r]},b);assert.equal(a.sustentatio.plans[0].candidates[0].source.bodyId,'spring');
 const next={...p,tick:2,revision:3},opts={...b,tick:2,revision:3,previousRevision:2},z=receiveMetabolicFeedback(a,{version:1,observations:[next],intakes:[]},opts);assert.equal(z.sustentatio.plans[0].status,'no-current-source');
 assert.deepEqual(z,receiveMetabolicFeedback(structuredClone(a),{version:1,observations:[next],intakes:[]},opts));
});

test('SUSTENTATIO adapts a local source preference after two unfavorable receipt associations',()=>{
 const make=(tick,revision,a,b)=>{
  const p=regionalPacket(),n=p.metabolism.vascularNetworks[0];
  p.tick=tick;p.revision=revision;p.metabolism.massKg=4+(a+b)/1000;p.metabolism.totals[1].liquidG=a+b;
  for(const [i,g,min] of [[0,a,80],[1,b,40]]){const s=p.metabolism.segments[i],c=n.compartments[i];s.massKg=2+g/1000;s.constituents[1].liquidG=g;Object.assign(c,{minG:min,liquidG:g,deficitG:Math.max(0,min-g),capacityRemainingG:c.maxG-g,pressurePa:g*10});}
  return p;
 };
 const binding={organismId:packet.organismId,actorId:'a',bodyId:'a',position:{x:0,z:0}};
 const source=(tick,revision,bodyId,x)=>({version:1,scope:'w',tick,revision,organismId:binding.organismId,actorId:'a',bodyId,constituent:ref,phase:'liquid',availableG:100,position:{x,z:0},frame:'natura-world',status:'observed'});
 const receipt=(tick,revision)=>({version:1,scope:'w',tick,organismId:binding.organismId,actorId:'a',nativeReceiptId:'bad-'+tick,fromRevision:revision-1,revision,from:'near',to:'b',constituent:ref,phase:'liquid',grams:5,handlingWorkUJ:10,workCreditedUJ:0,energyConversion:null,biologicalCreditAuthorized:false});
 const feed=(previous,tick,revision,previousRevision,a,b,intakes=[])=>receiveMetabolicFeedback(previous,{version:1,observations:[make(tick,revision,a,b)],intakes,resources:[source(tick,revision,'near',1),source(tick,revision,'far',3)]},{scope:'w',tick,revision,previousRevision,bindings:[binding]});
 const a=feed(null,1,2,0,88,12),b=feed(a,2,3,2,89,7,[receipt(2,3)]),c=feed(b,3,4,3,90,2,[receipt(3,4)]);
 assert.equal(a.sustentatio.plans[0].candidates[0].source.bodyId,'near');
 assert.equal(b.sustentatio.plans[0].candidates[0].source.bodyId,'near');
 const plan=c.sustentatio.plans[0];assert.equal(plan.responses[0].worsened,2);assert.equal(plan.candidates[0].source.bodyId,'far');assert.equal(plan.candidates[0].accessConfirmed,false);
 assert.deepEqual(c,feed(structuredClone(b),3,4,3,90,2,[receipt(3,4)]));
});

import {offerVitalPractice,assertVitalTradition,vitalPracticeDestination} from '../src/traditio-vitalis.mjs';
test('TRADITIO VITALIS from personal native-receipt associations to bilateral hint, own adverse result and exact replay',()=>{
 const teacher='w:human:1',learner='w:human:2';
 const bindings=[{organismId:teacher,actorId:'a',bodyId:'a',position:{x:0,z:0}},{organismId:learner,actorId:'c',bodyId:'c',position:{x:0,z:1}}];
 const make=(tick,revision,i,b)=>{
  const p=regionalPacket(),n=p.metabolism.vascularNetworks[0];
  p.tick=tick;p.revision=revision;p.organismId=bindings[i].organismId;p.metabolism.massKg=4+(88+b)/1000;p.metabolism.totals[1].liquidG=88+b;
  for(const [j,g,min] of [[0,88,80],[1,b,40]]){const s=p.metabolism.segments[j],c=n.compartments[j];s.massKg=2+g/1000;s.constituents[1].liquidG=g;Object.assign(c,{minG:min,liquidG:g,deficitG:Math.max(0,min-g),capacityRemainingG:c.maxG-g,pressurePa:g*10});}
  if(i===1){const map={a:'c',b:'d'};p.actorId=p.metabolism.actorId=p.metabolism.energy.actorId=n.actorId=n.perfusion.actorId=n.regeneration.actorId='c';for(const rows of [p.metabolism.segments,n.compartments,n.perfusion.regions,n.regeneration.regions])for(const r of rows)r.bodyId=map[r.bodyId];}
  return p;
 };
 const source=(tick,revision,b,bodyId,x)=>({version:1,scope:'w',tick,revision,organismId:b.organismId,actorId:b.actorId,bodyId,constituent:ref,phase:'liquid',availableG:100,position:{x,z:0},frame:'natura-world',status:'observed'});
 const receipt=(tick,revision,i)=>({version:1,scope:'w',tick,organismId:bindings[i].organismId,actorId:bindings[i].actorId,nativeReceiptId:'tvi-'+tick,fromRevision:revision-1,revision,from:'spring',to:i?'d':'b',constituent:ref,phase:'liquid',grams:5,handlingWorkUJ:10,workCreditedUJ:0,energyConversion:null,biologicalCreditAuthorized:false});
 const feed=(previous,tick,revision,previousRevision,a,b,intakes=[],vitalExchanges=[])=>receiveMetabolicFeedback(previous,{version:1,observations:[make(tick,revision,0,a),make(tick,revision,1,b)],intakes,resources:bindings.flatMap(b=>[source(tick,revision,b,'near',1),source(tick,revision,b,'spring',3)]),vitalExchanges},{scope:'w',tick,revision,previousRevision,bindings});
 const a=feed(null,1,2,0,5,12),b=feed(a,2,3,2,10,12,[receipt(2,3,0)]),c=feed(b,3,4,3,15,12,[receipt(3,4,0)]);
 const offer=offerVitalPractice(c,teacher,learner,'spring',ref);assert.ok(offer);
 const exchange={offer,teacherConsent:true,learnerConsent:true,localEncounterAttested:true};
 const d=feed(c,4,5,4,15,12,[],[exchange]);
 assert.deepEqual(d.vitalTradition.learners[1].practices[0].outcomes,[]);assert.deepEqual(vitalPracticeDestination(d.vitalTradition,learner,{tick:4,revision:5}),{x:3,z:0});assert.equal(d.sustentatio.plans[1].candidates[0].source.bodyId,'near');
 assert.equal(offerVitalPractice(d,learner,teacher,'spring',ref),null);
 const e=feed(d,5,6,5,15,7,[receipt(5,6,1)]);
 assert.deepEqual(e.vitalTradition.learners[1].practices[0].outcomes,[{receiptId:'tvi-5',outcome:'worsened',tick:5}]);assert.equal(e.vitalTradition.plans[1].recommendation,null);assert.deepEqual(e.vitalTradition.plans[1].costs,[{receiptId:'tvi-5',grams:5,handlingWorkUJ:10,workCreditedUJ:0}]);
 assert.equal(assertVitalTradition(e.vitalTradition,e),true);assert.deepEqual(e,feed(structuredClone(d),5,6,5,15,7,[receipt(5,6,1)]));
 assert.equal(e.receiptIds.length,3);const bad=structuredClone(e.vitalTradition);bad.learners[1].practices[0].outcomes[0].outcome='improved';assert.throws(()=>assertVitalTradition(bad,e));
});

test('HEREDITAS through AUCTORITAS: postnatal offer and independent consent from native receipt associations',()=>{
 const teacher='w:human:1',learner='w:human:3';
 const bindings=[{organismId:teacher,actorId:'a',bodyId:'a',position:{x:0,z:0}},{organismId:learner,actorId:'c',bodyId:'c',position:{x:0,z:1}}];
 const make=(tick,revision,i,b)=>{
  const p=regionalPacket(),n=p.metabolism.vascularNetworks[0];
  p.tick=tick;p.revision=revision;p.organismId=bindings[i].organismId;p.metabolism.massKg=4+(88+b)/1000;p.metabolism.totals[1].liquidG=88+b;
  for(const [j,g,min] of [[0,88,80],[1,b,40]]){const s=p.metabolism.segments[j],c=n.compartments[j];s.massKg=2+g/1000;s.constituents[1].liquidG=g;Object.assign(c,{minG:min,liquidG:g,deficitG:Math.max(0,min-g),capacityRemainingG:c.maxG-g,pressurePa:g*10});}
  if(i===1){const map={a:'c',b:'d'};p.actorId=p.metabolism.actorId=p.metabolism.energy.actorId=n.actorId=n.perfusion.actorId=n.regeneration.actorId='c';for(const rows of [p.metabolism.segments,n.compartments,n.perfusion.regions,n.regeneration.regions])for(const r of rows)r.bodyId=map[r.bodyId];}
  return p;
 };
 const source=(tick,revision,b,bodyId,x)=>({version:1,scope:'w',tick,revision,organismId:b.organismId,actorId:b.actorId,bodyId,constituent:ref,phase:'liquid',availableG:100,position:{x,z:0},frame:'natura-world',status:'observed'});
 const receipt=(tick,revision,i)=>({version:1,scope:'w',tick,organismId:bindings[i].organismId,actorId:bindings[i].actorId,nativeReceiptId:'tvi-'+tick,fromRevision:revision-1,revision,from:'spring',to:i?'d':'b',constituent:ref,phase:'liquid',grams:5,handlingWorkUJ:10,workCreditedUJ:0,energyConversion:null,biologicalCreditAuthorized:false});

 const state={tick:20,agents:[{id:1,cell:0,natura:{position:{x:0,z:0},visited:[0]}},{id:3,cell:0,natura:{position:{x:0,z:1},visited:[0]}}],vita:{lineage:[{id:1,born:0,parents:[],death:null},{id:2,born:0,parents:[],death:20},{id:3,born:20,parents:[1,2],death:null}]},metrics:{migrations:0},auctoritas:initAuthority()},config={locomotionAuthority:'external-v1',subsistenceAuthority:'external-acquisition-v1',width:2,height:2},physics={natura:{cellAt:()=>0}};
 const batch=(tick,revision,a,b,intakes=[],encounter=true)=>({schema:1,worldId:'w',scope:'w',tick,revision,frame:'natura-world',rows:bindings.map(b=>({...b,command:null})),metabolicFeedback:{version:1,observations:[make(tick,revision,0,a),make(tick,revision,1,b)],intakes,resources:bindings.flatMap(b=>[source(tick,revision,b,'near',1),source(tick,revision,b,'spring',3)]),vitalEncounters:encounter?[{version:1,scope:'w',tick,revision,a:teacher,b:learner}]:[]}});
 const next=(s,b)=>{applyAuthority(s,prepareAuthority(s,config,physics,'w',b));finishAuthority(s,[]);s.tick++;assertAuthority(s,config);return s.auctoritas.metabolic;};
 const boot=batch(20,0,5,12,[],false),badBirth=batch(20,0,5,12);assert.throws(()=>prepareAuthority(state,config,physics,'w',badBirth));
 const a=next(state,boot);assert.equal(a.vitalTradition.learners[1].practices.length,0);
 next(state,batch(21,1,10,12,[receipt(21,1,0)]));
 const c=next(state,batch(22,2,15,12,[receipt(22,2,0)]));assert.equal(c.hereditas.offers.length,1);assert.equal(c.vitalTradition.learners[1].practices.length,0);
 const saved=structuredClone(state),accept=batch(23,3,15,12);
 const injected=structuredClone(accept);injected.metabolicFeedback.vitalExchanges=[];assert.throws(()=>prepareAuthority(state,config,physics,'w',injected));assert.deepEqual(state,saved);
 const d=next(state,accept);assert.equal(d.hereditas.provenance[0].relationship,'parent-to-child');assert.deepEqual(d.vitalTradition.learners[1].practices[0].outcomes,[]);assert.deepEqual(d,next(saved,accept));assert.deepEqual(state,saved);
 const bad=structuredClone(state);bad.auctoritas.metabolic.hereditas.provenance=[];assert.throws(()=>assertAuthority(bad,config));
 const e=next(state,batch(24,4,15,7,[receipt(24,4,1)]));assert.equal(e.vitalTradition.plans[1].recommendation,null);assert.equal(e.vitalTradition.learners[1].practices[0].outcomes[0].outcome,'worsened');
});

import {assertCultura,culturalResponses} from '../src/cultura-vitalis.mjs';
test('CULTURA retains personal intake associations beyond 16 frames; contextual variation and adverse evidence change preferences',()=>{
 const binding={organismId:packet.organismId,actorId:'a',bodyId:'a',position:{x:0,z:0}};
 const make=(tick,b,min=40)=>{
  const p=regionalPacket(),n=p.metabolism.vascularNetworks[0];p.tick=tick;p.revision=tick+1;p.metabolism.massKg=4+(88+b)/1000;p.metabolism.totals[1].liquidG=88+b;
  for(const [i,g,minimum] of [[0,88,80],[1,b,min]]){const s=p.metabolism.segments[i],c=n.compartments[i];s.massKg=2+g/1000;s.constituents[1].liquidG=g;Object.assign(c,{minG:minimum,liquidG:g,deficitG:Math.max(0,minimum-g),capacityRemainingG:c.maxG-g,pressurePa:g*10});}
  return p;
 };
 const receipt=tick=>({version:1,scope:'w',tick,organismId:binding.organismId,actorId:'a',nativeReceiptId:'cvi-'+tick,fromRevision:tick,revision:tick+1,from:'spring',to:'b',constituent:ref,phase:'liquid',grams:5,handlingWorkUJ:10,workCreditedUJ:0,energyConversion:null,biologicalCreditAuthorized:false});
 const feed=(previous,tick,b,withIntake=false,min=40,missing=false)=>receiveMetabolicFeedback(previous,{version:1,observations:missing?[]:[make(tick,b,min)],intakes:withIntake?[receipt(tick)]:[],resources:missing?[]:['near','spring'].map((bodyId,i)=>({version:1,scope:'w',tick,revision:tick+1,organismId:binding.organismId,actorId:'a',bodyId,constituent:ref,phase:'liquid',availableG:100,position:{x:i?3:1,z:0},frame:'natura-world',status:'observed'})),cultura:true},{scope:'w',tick,revision:tick+1,previousRevision:previous?.revision??0,bindings:[binding]});
 let m=feed(null,1,2);m=feed(m,2,7,true);m=feed(m,3,12,true);assert.equal(m.sustentatio.plans[0].candidates[0].source.bodyId,'spring');
 for(let tick=4;tick<=24;tick++)m=feed(m,tick,12);
 assert.equal(m.sustentatio.tracks[0].frames.length,16);assert.equal(m.cultura.individuals[0].rows.length,2);assert.equal(m.sustentatio.plans[0].candidates[0].source.bodyId,'spring');
 m=feed(m,25,12,false,41);assert.deepEqual(culturalResponses(m,binding.organismId),[]);assert.equal(m.sustentatio.plans[0].candidates[0].source.bodyId,'near');
 m=feed(m,26,12,false,40);assert.equal(m.sustentatio.plans[0].candidates[0].source.bodyId,'spring');
 m=feed(m,27,12,false,40,true);assert.equal(m.cultura.individuals[0].rows.length,2);assert.deepEqual(m.sustentatio.plans,[]);
 m=feed(m,28,12);assert.equal(m.sustentatio.plans[0].candidates[0].source.bodyId,'spring');
 const prior=structuredClone(m);m=feed(m,29,11,true);assert.deepEqual(m,feed(prior,29,11,true));assert.equal(m.sustentatio.plans[0].candidates[0].source.bodyId,'near');
 assert.equal(assertCultura(m.cultura,m,[binding]),true);const bad=structuredClone(m.cultura);bad.individuals[0].rows.at(-1).outcome='improved';assert.throws(()=>assertCultura(bad,m,[binding]));
});

import {culturalLocality,assertCulturalTransfers} from '../src/cultura-vitalis.mjs';
test('CULTURA three synthetic generations: renewed personal learning, durable transmission history and divergent preferences',()=>{
 const ids=[1,3,5].map(i=>'w:human:'+i),roots=['a','c','e'],ends=['b','d','f'];
 const bindings=ids.map((organismId,i)=>({organismId,actorId:roots[i],bodyId:roots[i],position:{x:0,z:i}}));
 const agent=i=>({id:[1,3,5][i],cell:0,natura:{position:structuredClone(bindings[i].position),visited:[0]}});
 const state={tick:20,agents:[agent(0),agent(1)],vita:{lineage:[{id:1,born:0,parents:[],death:null},{id:2,born:0,parents:[],death:20},{id:3,born:20,parents:[1,2],death:null},{id:4,born:0,parents:[],death:43}]},metrics:{migrations:0},auctoritas:initAuthority()},config={locomotionAuthority:'external-v1',subsistenceAuthority:'external-acquisition-v1',width:2,height:2},physics={natura:{cellAt:()=>0}};
 // This fixture injects VITA-shaped births, not a native reproductive simulation.
 const make=(tick,revision,i,b)=>{
  const p=regionalPacket(),n=p.metabolism.vascularNetworks[0],root=roots[i],end=ends[i],map={a:root,b:end};
  p.tick=tick;p.revision=revision;p.organismId=ids[i];p.metabolism.massKg=4+(88+b)/1000;p.metabolism.totals[1].liquidG=88+b;
  for(const [j,g,min] of [[0,88,80],[1,b,40]]){const s=p.metabolism.segments[j],c=n.compartments[j];s.massKg=2+g/1000;s.constituents[1].liquidG=g;Object.assign(c,{minG:min,liquidG:g,deficitG:Math.max(0,min-g),capacityRemainingG:c.maxG-g,pressurePa:g*10});}
  p.actorId=p.metabolism.actorId=p.metabolism.energy.actorId=n.actorId=n.perfusion.actorId=n.regeneration.actorId=root;
  for(const rows of [p.metabolism.segments,n.compartments,n.perfusion.regions,n.regeneration.regions])for(const r of rows)r.bodyId=map[r.bodyId];
  return p;
 };
 const next=(s,stocks,{intake=null,source='spring',encounter=null}={})=>{
  const tick=s.tick,revision=tick-20,b=bindings.slice(0,stocks.length),intakes=intake===null?[]:[{version:1,scope:'w',tick,organismId:ids[intake],actorId:roots[intake],nativeReceiptId:'cvi-gen-'+tick,fromRevision:revision-1,revision,from:source,to:ends[intake],constituent:ref,phase:'liquid',grams:5,handlingWorkUJ:10,workCreditedUJ:0,energyConversion:null,biologicalCreditAuthorized:false}];
  const batch={schema:1,worldId:'w',scope:'w',tick,revision,frame:'natura-world',rows:b.map(x=>({...x,command:null})),metabolicFeedback:{version:1,observations:stocks.map((g,i)=>make(tick,revision,i,g)),intakes,resources:b.flatMap(x=>['near','spring'].map((bodyId,i)=>({version:1,scope:'w',tick,revision,organismId:x.organismId,actorId:x.actorId,bodyId,constituent:ref,phase:'liquid',availableG:100,position:{x:i?3:1,z:0},frame:'natura-world',status:'observed'}))),vitalEncounters:encounter?[{version:1,scope:'w',tick,revision,a:ids[encounter[0]],b:ids[encounter[1]]}]:[],cultura:true}};
  applyAuthority(s,prepareAuthority(s,config,physics,'w',batch));finishAuthority(s,[]);s.tick++;assertAuthority(s,config);return s.auctoritas.metabolic;
 };
 const boot=next(state,[5,5]);assert.ok(boot.cultura.individuals.every(i=>i.rows.length===0));
 next(state,[10,5],{intake:0});let m=next(state,[15,5],{intake:0,encounter:[0,1]});assert.equal(m.hereditas.offers.length,1);
 m=next(state,[15,5],{encounter:[0,1]});assert.equal(m.culturalTransfers.transfers.length,1);assert.equal(m.cultura.individuals[1].rows.length,0);
 next(state,[15,10],{intake:1});next(state,[15,15],{intake:1});
 while(state.tick<44)m=next(state,[15,15]);
 assert.equal(m.vitalTradition.learners[1].practices.length,0);assert.equal(m.hereditas.provenance.length,0);assert.equal(m.culturalTransfers.transfers.length,1);
 state.agents.push(agent(2));state.vita.lineage.push({id:5,born:44,parents:[3,4],death:null});
 m=next(state,[15,15,12]);assert.equal(m.cultura.individuals[2].rows.length,0);assert.equal(m.vitalTradition.learners[2].practices.length,0);
 m=next(state,[15,15,12],{encounter:[1,2]});assert.equal(m.hereditas.offers.length,1);
 const restored=structuredClone(state);m=next(state,[15,15,12],{encounter:[1,2]});assert.deepEqual(m,next(restored,[15,15,12],{encounter:[1,2]}));
 assert.equal(m.culturalTransfers.transfers.length,2);assert.deepEqual(m.culturalTransfers.transfers.map(r=>[r.offer.teacher,r.offer.learner,r.relationship]),[[ids[0],ids[1],'parent-to-child'],[ids[1],ids[2],'parent-to-child']]);assert.equal(m.cultura.individuals[2].rows.length,0);
 m=next(state,[15,15,7],{intake:2});assert.equal(m.vitalTradition.plans[2].recommendation,null);
 next(state,[15,15,12],{intake:2,source:'near'});m=next(state,[15,15,17],{intake:2,source:'near',encounter:[0,1]});
 assert.equal(m.sustentatio.plans[2].candidates[0].source.bodyId,'near');
 const report=culturalLocality(m);assert.deepEqual(report.groups.map(g=>g.practices.map(p=>[p.bodyId,p.independentSupporters.length])),[[['spring',2]],[['near',1]]]);
 const bad=structuredClone(m.culturalTransfers);bad.transfers[0].relationship='non-parental';assert.throws(()=>assertCulturalTransfers(bad,m,{worldId:'w',lineage:state.vita.lineage}));
});


test('RECIPROCITAS opt-in native intake archive persists through METABOLICA barriers',()=>{
 const b={scope:'w',tick:1,revision:2,previousRevision:0,bindings:[{organismId:packet.organismId,actorId:'a',bodyId:'a'}]};
 const r={version:1,scope:'w',tick:1,organismId:packet.organismId,actorId:'a',nativeReceiptId:'rec-in',fromRevision:1,revision:2,from:'source',to:'a',constituent:ref,phase:'liquid',grams:12,handlingWorkUJ:120,workCreditedUJ:0,energyConversion:null,biologicalCreditAuthorized:false};
 const first=receiveMetabolicFeedback(null,{version:1,observations:[packet],intakes:[r],reciprocitas:[{receiptId:'rec-in',mode:'solo'}]},b);
 assert.equal(first.reciprocitas.rows[0].handlingWorkUJ,120);
 const next={...b,tick:2,revision:3,previousRevision:2},feed={version:1,observations:[{...packet,tick:2,revision:3}],intakes:[]};
 const second=receiveMetabolicFeedback(first,feed,next);
 assert.deepEqual(second.reciprocitas.rows,first.reciprocitas.rows);
 assert.deepEqual(second,receiveMetabolicFeedback(structuredClone(first),feed,next));
 assert.throws(()=>receiveMetabolicFeedback(first,{...feed,reciprocitas:[{receiptId:'rec-in',mode:'solo'}]},next));
});

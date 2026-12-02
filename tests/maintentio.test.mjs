import test from 'node:test';import assert from 'node:assert/strict';import {maintenanceAgenda,maintenanceFeedback} from '../src/maintentio.mjs';
const id='w:human:1',ref={id:'water',revision:1},base={organismId:id,tick:1,revision:3};
const view={version:1,...base,motorPassive:false,homeostasis:{version:1},regions:[{networkId:'n',bodyId:'in',role:'intake',constituent:ref,liquidG:5,minG:25,deficitG:20,capacityRemainingG:45},{networkId:'n',bodyId:'tissue',role:'tissue',constituent:ref,liquidG:0,minG:40,deficitG:40,capacityRemainingG:100},{networkId:'n',bodyId:'out',role:'residue',constituent:ref,liquidG:30,minG:20,deficitG:0,capacityRemainingG:0}]};
const intents=['seek-liquid','seek-energy','request-distribution','request-repair','conserve-work'].map(kind=>({...base,kind}));
test('permanent maintenance agenda separates acquisition, intake, distribution, repair, excretion and rest',()=>{
 const v=structuredClone(view),r=maintenanceAgenda(v,intents);assert.deepEqual(v,view);assert.equal(r.status,'maintenance-proposed');assert.equal(new Set(r.tasks.map(t=>t.stage)).size,6);
 const intake=r.tasks.find(t=>t.stage==='assimilation');assert.equal(intake.evidence.uncoveredDeficitG,50);assert.equal(intake.evidence.sourceObserved,false);
 const out=r.tasks.find(t=>t.stage==='evacuation');assert.equal(out.evidence.destinationObserved,false);assert.equal(out.evidence.minG,20);assert.ok(r.tasks.every(t=>t.status==='proposed'));
});
test('passive organisms, stale or foreign intentions and unsaturated residues never authorize action',()=>{
 assert.deepEqual(maintenanceAgenda({...view,motorPassive:true},intents).tasks,[]);
 const v=structuredClone(view);v.regions[2].capacityRemainingG=1;v.regions[0].capacityRemainingG=0;
 const r=maintenanceAgenda(v,[{...intents[0],tick:0},{...intents[1],organismId:'foreign'}]);assert.equal(r.status,'monitoring');assert.deepEqual(r.tasks,[]);
 const current={scope:'w',tick:1,revision:3,observations:[view],intentions:intents};assert.deepEqual(maintenanceFeedback(current),maintenanceFeedback(structuredClone(current)));
});

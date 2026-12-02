import test from 'node:test';import assert from 'node:assert/strict';
import {updatePerennitas,assertPerennitas} from '../src/perennitas.mjs';
import {maintenanceFeedback} from '../src/maintentio.mjs';
const id='w:human:1',ref={id:'water',revision:1};
function frame(tick,{stock=10,residue=20,time=tick,passive=false,missing=false,actorId='a',maxG=40}={}){
 const regions=[{networkId:'n',bodyId:'in',role:'intake',constituent:ref,liquidG:stock,minG:25,maxG:50},{networkId:'n',bodyId:'out',role:'residue',constituent:ref,liquidG:residue,minG:20,maxG}].map(r=>({...r,deficitG:Math.max(0,r.minG-r.liquidG),capacityRemainingG:r.maxG-r.liquidG}));
 const base={organismId:id,tick,revision:tick+1},v={version:1,...base,scope:'w',actorId,physicalTimeS:time,motorPassive:passive,homeostasis:{version:1},regions};
 const deficit=regions.reduce((s,r)=>s+r.deficitG,0),surplus=regions.reduce((s,r)=>s+Math.max(0,r.liquidG-r.minG),0);
 const intentions=missing||passive?[]:[...(deficit>surplus?[{...base,kind:'seek-liquid',networkId:'n',constituent:ref,deficitG:deficit-surplus}]:[]),...(deficit&&surplus?[{...base,kind:'request-distribution',networkId:'n',constituent:ref,deficitG:deficit}]:[])];
 const c={scope:'w',tick,revision:tick+1,observations:missing?[]:[v],intentions,regulation:{tracks:[]}};c.maintenance=maintenanceFeedback(c);return c;
}
const step=(p,c)=>{const m=updatePerennitas(p,c);assert.equal(assertPerennitas(m,c),true);return m;};
test('intention persistence is observed continuity, not execution; missing evidence and passive state reset history',()=>{
 let m=step(null,frame(0));m=step(m,frame(1));m=step(m,frame(2));
 const r=m.plans[0].tasks.find(t=>t.kind==='seek-liquid');assert.equal(r.firstObservedTick,0);assert.equal(r.consecutiveObservations,3);assert.equal(r.observedSpanS,2);assert.equal(r.status,'proposed');
 m=step(m,frame(3,{stock:25}));assert.ok(m.plans[0].closed.some(t=>t.kind==='seek-liquid'&&!t.successConfirmed));
 m=step(m,frame(4,{missing:true}));assert.deepEqual(m.plans,[]);
 m=step(m,frame(5));assert.equal(m.plans[0].tasks[0].consecutiveObservations,1);
 m=step(m,frame(6,{passive:true}));assert.equal(m.plans[0].status,'passive');assert.deepEqual(m.plans[0].tasks,[]);
 m=step(m,frame(7));assert.equal(m.tracks[0].frames.length,1);
});
test('preventive evacuation is based on observed fill rate and capacity, not invented waste or destination',()=>{
 const a=step(null,frame(0,{residue:30})),b=step(a,frame(1,{residue:36,time:.5})),r=b.plans[0].preventive[0];
 assert.equal(r.kind,'request-excretion-review');assert.equal(r.remainingCapacityG,4);assert.equal(r.observedFillRateGps,12);assert.equal(r.destinationObserved,false);
 const sameTime=step(a,frame(1,{residue:36,time:0}));assert.deepEqual(sameTime.plans[0].preventive,[]);
 const changed=step(a,frame(1,{residue:36,maxG:45,time:.5}));assert.deepEqual(changed.plans[0].preventive,[]);
});
test('bounded 1024-barrier cognitive maintenance replay and current snapshot corruption rejection',()=>{
 let m=null;for(let i=0;i<1024;i++){
  const c=frame(i,{stock:i%3===0?25:10,residue:20+i%20}),saved=structuredClone(c),a=step(m,c),b=step(m===null?null:structuredClone(m),c);
  assert.deepEqual(a,b);assert.deepEqual(c,saved);assert.ok(a.tracks[0].frames.length<=16);m=a;
 }
 const current=frame(1023,{stock:25,residue:23}),bad=structuredClone(m);bad.plans[0].status='executed';assert.throws(()=>assertPerennitas(bad,current));
 assert.equal(assertPerennitas(m,current),true);
});

test('two native no-flow reports yield review, never a diagnosis of rupture',()=>{
 const sample=(tick)=>({tick,revision:tick+1,physicalTimeS:tick,regions:[],cycles:[{networkId:'n',phase:tick?'contraction':'relaxation',flowStatus:'no-flow-cycle'}],motorPassive:false,intakes:[],seekLiquid:[],seekEnergy:false});
 const a=step(null,frame(0)),c=frame(1);c.regulation={tracks:[{organismId:id,actorId:'a',samples:[sample(0),sample(1)]}]};
 const b=step(a,c),r=b.plans[0].preventive.find(x=>x.observedNoFlowSamples===2);assert.equal(r.kind,'request-circulation-review');assert.equal(r.status,'proposed');
});

import test from 'node:test';import assert from 'node:assert/strict';
import {ZetaGameBridge} from '../src/game-bridge.js';import {PerceptioSession} from '../src/perceptio-session.mjs';
import {imitationStepEvent,updateImitation} from '../src/imitatio.mjs';import {updateTraditionHistory} from '../src/traditio-activitas.mjs';import {updateMultiplex} from '../src/traditio-multiplex.mjs';
import {livingTraditions} from '../src/traditio-vivens.mjs';import {compositionHypotheses,compositeObservation} from '../src/compositio-functionalis.mjs';import {explorationAffordanceEvent} from '../src/exploratio.mjs';
test('VIVENS real native demographic renewal and corroborated synthetic sensor exchange after birth',()=>{
 const b=new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}});for(let i=0;i<300;i++)b.step(1);
 const life=b.biologicalEvents(),death=new Map(life.events.filter(e=>e.type==='death').map(e=>[e.organismId,e.tick]));
 const birth=life.events.find(e=>e.kind==='human'&&e.type==='birth'&&e.parents.some(p=>(death.get(p)??Infinity)>e.tick+1)&&(death.get(e.organismId)??Infinity)>e.tick+2&&e.tick+2<=life.tick);assert.ok(birth);
 const teacher=birth.parents.find(p=>(death.get(p)??Infinity)>birth.tick+1),child=birth.organismId,num=id=>Number(id.split(':').at(-1));
 const step=(observer,sequence,tick,performerId,value)=>imitationStepEvent({observer,sequence,tick,performerId,subject:'place',index:0,length:1,modality:'sound',operation:'tone',parameter:'rate',unit:'Hz',value});
 const a=updateImitation(null,teacher,[step(teacher,'model',birth.tick+1,num(teacher),2)],birth.tick+1);
 let c=updateImitation(null,child,[step(child,'model',birth.tick+1,num(teacher),2)],birth.tick+1);c=updateImitation(c,child,[step(child,'own',birth.tick+2,num(child),3)],birth.tick+2);
 let h=updateTraditionHistory(null,[a,c],birth.tick+2,[{learner:child,model:'model',realization:'own'}]);const m=updateMultiplex(null,h),r=livingTraditions(h,m,life);
 assert.equal(r.transmissions[0].relationship,'parent-to-child');assert.equal(r.transmissions[0].acrossGenerations,true);assert.ok(r.performances.find(p=>p.actor===child).generation>0);assert.ok(life.events.some(e=>e.type==='death'));
 const session=new PerceptioSession(b,()=>[]);session.capture();assert.deepEqual(session.livingTraditions(h,m),r);for(const person of session.publicView().individuals)assert.deepEqual(session.imitationModels(person.id),[]);
 const bad=structuredClone(life);bad.events=bad.events.filter(e=>e.organismId!==child);assert.throws(()=>livingTraditions(h,m,bad));
});
test('COMPOSITIO open joining graph requires local accessible endpoints, preserves unknown functions',()=>{
 const observer='w:human:1',tick=3,parts=['a','b','c'].map((role,i)=>({role,shape:{kind:'box',volumeM3:.001},extentM:[.1,.1,.1],relativePositionM:[i*.1,0,0],orientationXYZW:[0,0,0,1],observedMassKg:2}));
 const geometry={contract:'C20-observed-composition',worldId:'w',physicalRevision:4,rootRole:'a',parts,joints:[],links:[]},bindings=parts.map(p=>({role:p.role,bodyId:p.role})),connections=[{id:'ab',a:'a',b:'b',connectorRole:'a',kind:'ball',observer,tick,revision:4},{id:'bc',a:'b',b:'c',connectorRole:'b',kind:'ball',observer,tick,revision:4}];
 const h={observer,rows:bindings.map(({bodyId:subject})=>explorationAffordanceEvent({id:'af-'+subject,observer,subject,tick,operation:'access',parameter:'reach',unit:'boolean',min:1,nominal:1,max:1}))},input={geometry,bindings,connections,materialDigest:'a'.repeat(64)};
 const out=compositionHypotheses(h,tick,input);assert.equal(out.length,3);assert.ok(out.some(x=>x.components.length===1&&x.connections.length===2));assert.ok(out.every(x=>x.discoveredFunction===null&&!x.executionAuthorized));assert.equal(compositionHypotheses({...h,rows:h.rows.slice(0,2)},tick,input).length,1);
 const observed=compositeObservation({...geometry,joints:[{a:'a',b:'b',kind:'ball'}]});assert.equal(observed.observedComposite,true);assert.equal(observed.massKg,6);assert.equal(observed.discoveredFunction,null);
});

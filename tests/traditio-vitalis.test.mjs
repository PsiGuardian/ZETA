import test from 'node:test';import assert from 'node:assert/strict';import {offerVitalPractice,updateVitalTradition,assertVitalTradition,vitalPracticeDestination} from '../src/traditio-vitalis.mjs';
const teacher='w:human:1',learner='w:human:2',ref={id:'water',revision:1};
function frame(tick,{distant=false,missing=false,bad=false,passive=false}={}){
 const ids=missing?[learner]:[teacher,learner],source={bodyId:'spring',constituent:ref,phase:'liquid',availableG:100,position:{x:4,z:0}};
 return {scope:'w',tick,revision:tick+1,receiptIds:[],intakes:[],observations:ids.map(organismId=>({organismId,motorPassive:passive})),regulation:{tracks:[]},sustentatio:{tracks:ids.map((organismId,i)=>({organismId,actorId:'a'+organismId,frames:[{position:{x:distant?i*4:i,z:0},sightings:[source]}]})),plans:ids.map(organismId=>({organismId,responses:organismId===teacher?[{bodyId:'spring',constituent:ref,improved:2,worsened:bad?1:0}]:[],candidates:[{deficitG:20,source:{bodyId:'other',constituent:ref,availableG:50,observedPreference:0}}]}))}};
}
test('bilateral testimony requires personal evidence, both consents and local presence; no private data exported',()=>{
 const a=frame(0),b=frame(1),offer=offerVitalPractice(a,teacher,learner,'spring',ref),x={offer,teacherConsent:true,learnerConsent:true,localEncounterAttested:true};
 assert.ok(offer);assert.equal(Object.hasOwn(offer,'receiptIds'),false);assert.equal(offerVitalPractice(frame(0,{bad:true}),teacher,learner,'spring',ref),null);
 assert.throws(()=>updateVitalTradition(a,b,[{...x,learnerConsent:false}]));assert.throws(()=>updateVitalTradition(a,frame(1,{distant:true}),[x]));assert.throws(()=>updateVitalTradition(a,b,[x,x]));
 const m=updateVitalTradition(a,b,[x]);assert.equal(m.learners[1].practices[0].heardTick,1);assert.deepEqual(m.learners[1].practices[0].outcomes,[]);assert.deepEqual(vitalPracticeDestination(m,learner,{tick:1,revision:2}),{x:4,z:0});assert.equal(m.plans[1].recommendation.accessConfirmed,false);
 const bad=structuredClone(m);bad.plans[1].recommendation.accessConfirmed=true;assert.throws(()=>assertVitalTradition(bad,b));
});
test('testimony is not inherited; lost visibility disables target, absence drops memory and TTL expires',()=>{
 let a=frame(0),offer=offerVitalPractice(a,teacher,learner,'spring',ref),b=frame(1);b.vitalTradition=updateVitalTradition(a,b,[{offer,teacherConsent:true,learnerConsent:true,localEncounterAttested:true}]);
 const c=frame(2);c.sustentatio.tracks[1].frames[0].sightings=[];c.vitalTradition=updateVitalTradition(b,c,[]);assert.equal(c.vitalTradition.plans[1].recommendation,null);assert.equal(c.vitalTradition.learners[1].practices.length,1);
 let p=c;for(let i=3;i<19;i++){const n=frame(i);n.vitalTradition=updateVitalTradition(p,n,[]);p=n;}assert.equal(p.vitalTradition.learners[1].practices.length,0);
 const d=frame(2,{missing:true});d.sustentatio.tracks=[];d.sustentatio.plans=[];d.observations=[];d.vitalTradition=updateVitalTradition(b,d,[]);assert.deepEqual(d.vitalTradition.learners,[]);
 const n=frame(3);assert.ok(updateVitalTradition(d,n,[]).learners.every(l=>l.practices.length===0));
});

import test from 'node:test';import assert from 'node:assert/strict';
import {ZetaGameBridge} from '../src/game-bridge.js';
import {PerceptioSession} from '../src/perceptio-session.mjs';
const config={biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048};
const make=()=>new ZetaGameBridge({worldId:'native',config});
const sensor=({observer,tick})=>[{id:'e:'+tick,observer,subject:'sample:1',kind:'measurement',tick,signals:[{name:'length',unit:'m',value:2+tick,sigma:1}]}];
test('native VITA projection and sampling are passive and checkpoint replay is exact',()=>{
 const b=make(),s=new PerceptioSession(b,sensor),before=b.checkpoint(),view=s.publicView(),id=view.individuals[0].id;
 assert.equal(view.individuals.length,24);assert.equal(view.individuals[0].physiology.health,100);s.capture();assert.deepEqual(b.checkpoint(),before);
 assert.equal(s.capture().status,'already-captured');s.step(1);s.capture();assert.equal(s.belief(id,{subject:'sample:1',name:'length',unit:'m',eventIds:['e:0','e:1'],assumeIndependentStationary:true}).mean,2.5);
 const restored=PerceptioSession.restore(s.checkpoint(),x=>ZetaGameBridge.restore(x),sensor);assert.deepEqual(restored.checkpoint(),s.checkpoint());s.step(1);restored.step(1);s.capture();restored.capture();assert.deepEqual(restored.checkpoint(),s.checkpoint());
});
test('failed sensory batch does not partially commit, future-tick events are rejected',()=>{
 const b=make(),s=new PerceptioSession(b,x=>x.observer==='native:human:2'?[{...sensor(x)[0],tick:x.tick+1}]:sensor(x));const before=s.checkpoint();assert.throws(()=>s.capture());assert.deepEqual(s.checkpoint(),before);
});
test('private event histories are not part of public projection',()=>{const s=new PerceptioSession(make(),sensor);s.capture();assert.equal(JSON.stringify(s.publicView()).includes('sample:1'),false);assert.ok(s.privateHistory('native:human:1'));const bad=s.checkpoint();bad.histories[0].observer='ghost';assert.throws(()=>PerceptioSession.restore(bad,x=>ZetaGameBridge.restore(x),sensor));});

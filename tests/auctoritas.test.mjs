import test from 'node:test';import assert from 'node:assert/strict';
import {ZetaEngine} from '../src/index.js';
import {getPhysicsPort} from '../src/physics-port.js';
import {CURRENT_WORLD_PROFILE as profile} from '../src/release.js';
import {ZetaGameBridge} from '../src/game-bridge.js';
const {circulatio,vitalis,echo,...base}=profile;
const config={...base,locomotionAuthority:'external-v1',width:12,height:12,seed:27,initialPopulation:24,maxPopulation:80,maxTicks:256};
test('external authority requires NATURA and refuses an unknown profile',()=>{assert.throws(()=>new ZetaEngine({locomotionAuthority:'external-v1'}),/AUCTORITAS/);assert.throws(()=>new ZetaEngine({...config,locomotionAuthority:'other'}),/AUCTORITAS/);});
if(getPhysicsPort()){
 test('confirmed poses are consumed once; no NATURA or FAUNA move and no legacy tick; replay',()=>{
  const b=new ZetaGameBridge({worldId:'w',config}),original=b.checkpoint(),first=b.representation();
  const batch=(b,revision)=>{const v=b.representation(),intents=new Map((b.locomotion()?.intents??[]).map(i=>[i.organismId,i]));return {schema:1,worldId:'w',scope:'mechanics',tick:v.tick,revision,frame:'natura-world',rows:v.organisms.map(a=>({organismId:a.id,actorId:a.id+':actor',bodyId:a.id+':body',position:a.body.position,command:intents.has(a.id)?{intentId:intents.get(a.id).id,admission:'refused',status:'refused',commandId:null,expectedRevision:null}:null}))};};
  assert.throws(()=>b.step(1),/AUCTORITAS/);assert.deepEqual(b.checkpoint(),original);
  const x=batch(b,0),r=b.stepWithExternalLocomotion(x);assert.equal(r.tick,1);assert.ok(r.locomotion.intents.length>0);
  const positions=new Map(first.organisms.map(a=>[a.id,a.body.position]));for(const a of b.representation().organisms)if(positions.has(a.id))assert.deepEqual(a.body.position,positions.get(a.id));
  const cp=b.checkpoint();assert.throws(()=>b.stepWithExternalLocomotion(x));assert.deepEqual(b.checkpoint(),cp);
  const u=ZetaGameBridge.restore(cp),next=batch(b,1);assert.deepEqual(b.stepWithExternalLocomotion(next),u.stepWithExternalLocomotion(next));assert.deepEqual(b.checkpoint(),u.checkpoint());
  const bad=batch(b,2);bad.rows.pop();const before=b.checkpoint();assert.throws(()=>b.stepWithExternalLocomotion(bad));assert.deepEqual(b.checkpoint(),before);
 });
}

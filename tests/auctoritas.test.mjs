import test from 'node:test';import assert from 'node:assert/strict';
import {initAuthority,prepareAuthority,applyAuthority,locomotionIntent,finishAuthority,assertAuthority} from '../src/auctoritas.mjs';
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

test('exclusive receipt validation and checkpoint consistency are tested without a physics installation',()=>{
 const a={id:1,cell:0,natura:{position:{x:1,z:1},visited:[0],activity:'explore',lastReceipt:null}},b={id:1,species:'bird',cell:0,natura:{position:{x:2,y:1,z:1},visited:[0],activity:'move',lastReceipt:null}};
 const state={tick:0,agents:[a],fauna:{animals:[b]},metrics:{migrations:0},auctoritas:initAuthority()},c={locomotionAuthority:'external-v1',width:2,height:2},p={natura:{cellAt:()=>0},wildlife:{cellAt:()=>0,contains:()=>true}};
 const batch={schema:1,worldId:'w',scope:'s',tick:0,revision:0,frame:'natura-world',rows:[{organismId:'w:human:1',actorId:'a',bodyId:'a-body',position:{x:1,z:1},command:null},{organismId:'w:animal:1',actorId:'b',bodyId:'b-body',position:{x:2,y:1,z:1},command:null}]};
 assertAuthority(state,c);const before=structuredClone(state);assert.throws(()=>prepareAuthority(state,c,p,'w',{...batch,rows:batch.rows.slice(1)}));assert.deepEqual(state,before);
 applyAuthority(state,prepareAuthority(state,c,p,'w',batch));const intent=locomotionIntent('w',1,'human',a,{x:2,z:1});finishAuthority(state,[intent]);state.tick++;assertAuthority(state,c);
 const moved=structuredClone(batch);moved.tick=1;moved.revision=1;moved.rows[0].position.x=1.1;moved.rows[0].command={intentId:intent.id,admission:'admitted',commandId:'native-command',expectedRevision:0,status:'realized'};
 const invalid=structuredClone(moved);invalid.rows[0].command.status='stationary';const saved=structuredClone(state);assert.throws(()=>prepareAuthority(state,c,p,'w',invalid));assert.deepEqual(state,saved);
 const foreign=structuredClone(moved);foreign.rows[0].bodyId='b-body';assert.throws(()=>prepareAuthority(state,c,p,'w',foreign));assert.deepEqual(state,saved);
 applyAuthority(state,prepareAuthority(state,c,p,'w',moved));finishAuthority(state,[]);state.tick++;assertAuthority(state,c);assert.equal(a.natura.position.x,1.1);assert.throws(()=>prepareAuthority(state,c,p,'w',moved));
 const corrupt=structuredClone(state);corrupt.auctoritas.outcomes.find(r=>r.organismId==='w:human:1').position.x=9;assert.throws(()=>assertAuthority(corrupt,c));
});

test('external acquisition-only profile is opt-in and requires exclusive locomotion',()=>{
 assert.throws(()=>new ZetaEngine({subsistenceAuthority:'external-acquisition-v1'}),/ASSIMILATIO/);
 assert.throws(()=>new ZetaEngine({...config,subsistenceAuthority:'unknown'}),/ASSIMILATIO/);
});

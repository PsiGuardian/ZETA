import test from 'node:test';import assert from 'node:assert/strict';
import {biologicalEvents,biologicalChanges} from '../src/biological-events.mjs';
import {ZetaGameBridge,createGameProtocol} from '../src/game-bridge.js';
test('ZC lifecycle cursor uses actual ledger ticks, distinct species domains, no fabricated founder birth',()=>{
 const h={id:1,born:0,death:3,parents:[],sex:'female'},a={...h,species:'wolf',death:null},child={id:3,born:2,death:null,parents:[1,2],sex:'male'};
 const input={worldId:'w',tick:3,humanLineage:[h,child],animalLineage:[a]};
 const r=biologicalEvents(input);assert.equal(r.events.length,4);assert.equal(r.events.filter(e=>e.type==='founder').length,2);assert.equal(r.events.find(e=>e.type==='birth').organismId,'w:human:3');assert.equal(r.events.find(e=>e.type==='death').tick,3);
 assert.deepEqual(biologicalEvents(input,2).events,r.events.filter(e=>e.tick>2));assert.deepEqual(biologicalEvents(input,3).events,[]);
 assert.throws(()=>biologicalEvents(input,4));assert.equal(biologicalEvents({...input,humanLineage:null}).capabilities.humanLineage,false);
});
test('native biological event cursors and adjacent change observations replay without mutating checkpoints',()=>{
 const s=new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',fauna:'fauna-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),first=s.representation();
 const initial=s.biologicalEvents();assert.equal(initial.events.length,first.organisms.length);assert.ok(initial.events.every(e=>e.type==='founder'));
 const cp=s.checkpoint();assert.deepEqual(s.biologicalEvents(),initial);assert.deepEqual(s.checkpoint(),cp);
 const u=ZetaGameBridge.restore(cp);s.step(1);u.step(1);assert.deepEqual(s.biologicalEvents(0),u.biologicalEvents(0));assert.deepEqual(s.biologicalChanges(first),u.biologicalChanges(first));assert.ok(s.biologicalChanges(first).events.length>0);
 const start=s.representation().tick;for(let i=0;i<300;i++)s.step(1);
 const end=s.biologicalEvents();assert.ok(end.events.some(e=>e.type==='death'));assert.deepEqual(end.events.filter(e=>e.tick>start),s.biologicalEvents(start).events);
 assert.throws(()=>s.biologicalChanges(first));
});
test('change projection never interprets absence as death; requires adjacent boundaries',()=>{
 const row={id:'w:human:1',kind:'human',species:'human',bornTick:0,ageTicks:18,stage:'adult',growth:1,gestation:null,physiology:{health:100}};
 const a={schema:1,worldId:'w',tick:2,organisms:[row]},b={...a,tick:3,organisms:[{...row,ageTicks:19,physiology:{health:99}}]};
 assert.equal(biologicalChanges(a,b).events[0].fields.physiology.after.health,99);assert.deepEqual(biologicalChanges(a,{...b,organisms:[]}).events,[]);assert.throws(()=>biologicalChanges(a,{...b,tick:4}));
});

test('read-only SDK commands expose lifecycle cursor and changes without touching the native checkpoint',()=>{
 const call=createGameProtocol();let seq=0;const ask=(command,args={})=>{const r=call({id:'zc'+(++seq),apiVersion:1,command,args});assert.equal(r.ok,true,r.error);return r.value;};
 assert.equal(ask('init',{worldId:'sdk-zc',config:{biology:'vita-v1',fauna:'fauna-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}).biologicalEventPort,1);
 const first=ask('representation'),before=ask('checkpoint');assert.equal(ask('biologicalEvents',{afterTick:-1}).events.length,first.organisms.length);assert.deepEqual(ask('checkpoint'),before);
 ask('step',{n:1});const after=ask('checkpoint'),changes=ask('biologicalChanges',{previousRepresentation:first});assert.equal(changes.tick,1);assert.ok(changes.events.length>0);assert.deepEqual(ask('checkpoint'),after);
});

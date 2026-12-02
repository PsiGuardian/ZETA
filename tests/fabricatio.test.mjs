import test from 'node:test';import assert from 'node:assert/strict';
import {PerceptioSession} from '../src/perceptio-session.mjs';import {ZetaGameBridge} from '../src/game-bridge.js';
import {normalizeIntentio,intentioEvent} from '../src/intentio.mjs';
const A='w:human:1',B='w:human:2',goal={metric:'mass',unit:'g'};
const first={operation:'extract',from:'soil',to:'cache',amount:20,unit:'g'},second={operation:'transfer',from:'cache',to:'store',amount:10,unit:'g'};
const o=normalizeIntentio({id:'intentio:0:1:2',requester:A,recipient:B,tick:0,objective:goal,target:'store',meeting:{site:'cache',x:1,z:0},first,second});
const sig=(name,unit,value)=>({name,unit,value,sigma:0});
const frame={objective:goal,context:{operations:['extract','transfer'],sites:['soil','cache','store'].map(id=>({id,reachable:true,value:id==='soil'?100:0,sigma:0,destination:id==='store',capacity:100}))}};
const sensor=({observer,tick})=>observer===B&&tick===1?[intentioEvent(o,tick)]:observer===A&&tick===2?[{id:o.id+':reply',observer,subject:o.id,kind:'intentio-reply:accepted',tick,signals:[sig('performer-id','native-id',2)]}]:[];
function setup(){const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);s.capture();s.step(1);s.capture();s.step(1);s.capture();return s;}
test('FABRICATIO allocates each living actor at most one agenda, suspends exact commitments and preserves private knowledge',()=>{
 const s=setup(),agreements=[{offer:o,status:'suspended'}],r=s.fabricatioRound(()=>[frame],agreements);
 assert.equal(r.decisions.length,24);assert.equal(new Set(r.decisions.map(x=>x.observer)).size,24);
 assert.ok(r.decisions.filter(x=>[A,B].includes(x.observer)).every(x=>x.agendaOwner==='collective'&&x.status==='suspended'));
 assert.ok(r.decisions.filter(x=>![A,B].includes(x.observer)).every(x=>x.agendaOwner==='individual'));
 const cp=s.checkpoint(),u=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),sensor);
 assert.deepEqual(s.fabricatioRound(()=>[frame],agreements),u.fabricatioRound(()=>[frame],agreements));
 assert.deepEqual(s.checkpoint(),u.checkpoint());
 assert.throws(()=>s.fabricatioRound(()=>[frame],[...agreements,...agreements]));
});
test('FABRICATIO does not force material or navigation without local practice, nor add routes to a non-NATURA profile',()=>{
 const s=setup(),agreements=[{offer:o,status:'active'}],r=s.fabricatioRound(()=>[frame],agreements);
 assert.ok(r.decisions.filter(x=>[A,B].includes(x.observer)).every(x=>x.agendaOwner==='collective'&&!x.intent));
 const cp=s.checkpoint(),u=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),sensor);
 const after=s.advanceFabricatio(()=>[frame],agreements);assert.deepEqual(after.materialRoutes,[]);assert.equal(after.tick,3);
 assert.deepEqual(after,u.advanceFabricatio(()=>[frame],agreements));assert.deepEqual(s.checkpoint(),u.checkpoint());
});

test('external mechanical reservations cannot overlap active material routes',()=>{
 const s=setup(),agreements=[{offer:o,status:'active'}],before=s.checkpoint();
 assert.throws(()=>s.advanceFabricatio(()=>[frame],agreements,{excludedRoutes:[A]}));
 assert.deepEqual(s.checkpoint(),before);
 const after=s.advanceFabricatio(()=>null,[],{excludedRoutes:[A,B]});assert.equal(after.tick,3);
 assert.deepEqual(after.materialRoutes,[]);
});

import test from 'node:test';import assert from 'node:assert/strict';
import {proposeIntentio,respondIntentio,reviewIntentio,intentioEvent} from '../src/intentio.mjs';
import {PerceptioSession} from '../src/perceptio-session.mjs';import {ZetaGameBridge} from '../src/game-bridge.js';
const A='w:human:1',B='w:human:2',goal={metric:'mass',unit:'g'},phys={energy:90,hydration:90,rest:90,satiety:90};
const first={operation:'extract',from:'soil',to:'cache',unit:'g',amount:20},second={operation:'transfer',from:'cache',to:'store',unit:'g',amount:10};
const episodes=(action,mode,teacher)=>[1,2].map(n=>({action,mode,teacher,outcomeId:action.operation+':'+n,tick:1,result:'positive'}));
const own=episodes(first,'self'),witness=episodes(second,'witness',B),recipient=episodes(second,'self');
const frame={objective:goal,context:{operations:['extract','transfer'],sites:['soil','cache','store'].map(id=>({id,reachable:false,value:id==='soil'?100:0,sigma:0,destination:id==='store',capacity:100}))}};
const s=(name,unit,value)=>({name,unit,value,sigma:0});
function history(observer,tick,extra=[]){const other=observer===A?B:A;return {observer,rows:[{id:'presence',observer,tick,subject:other,kind:'social-presence',signals:[s('performer-id','native-id',observer===A?2:1)]},...['soil','cache','store'].map((subject,i)=>({id:'pos:'+i,observer,tick,subject,kind:'site-position:natura-world',signals:[s('x','m',i),s('z','m',0)]})),{id:'aff',observer,tick,subject:'soil',kind:'affordance:extract',signals:[s('available-amount','g',30)]},...extra]};}
const proposal=()=>proposeIntentio(history(A,3),()=>[...own,...witness],[frame],3,phys).offer;
test('composes exact witnessed and personal practices, local target and meeting, no template',()=>{
 const o=proposal();assert.ok(o);assert.deepEqual(o.first,first);assert.deepEqual(o.second,second);assert.deepEqual(o.meeting,{site:'cache',x:1,z:0});assert.equal(o.target,'store');
 for(const rows of [own,witness,[...own,witness[0],witness[0]],[...own,...witness,...recipient]])assert.equal(proposeIntentio(history(A,3),()=>rows,[frame],3,phys).offer,null);
 const h=history(A,3);h.rows=h.rows.filter(x=>x.subject!=='cache');assert.equal(proposeIntentio(h,()=>[...own,...witness],[frame],3,phys).offer,null);
});
test('recipient independently consents to exact contribution and current shared context',()=>{
 const o=proposal(),event=intentioEvent(o,4),h=history(B,4,[event]),r=respondIntentio(h,()=>recipient,[frame],4,phys);assert.deepEqual(r,[{offer:o,status:'accepted',reason:null}]);
 assert.equal(respondIntentio(h,()=>[],[frame],4,phys)[0].reason,'unpracticed-contribution');
 assert.equal(respondIntentio(h,()=>recipient,[frame],4,{...phys,energy:10})[0].reason,'vital');
 const changed=structuredClone(event);changed.signals.find(x=>x.name==='meeting-x').value=9;
 assert.equal(respondIntentio(history(B,4,[changed]),()=>recipient,[frame],4,phys)[0].reason,'unobserved-context');
 assert.deepEqual(respondIntentio(history(B,5,[{...event,tick:5}]),()=>recipient,[frame],5,phys),[]);
});
test('review suspends missing knowledge and withdraws only on measured obstacle, vital or expired hypothesis',()=>{
 const o=proposal();assert.equal(reviewIntentio(history(A,5),o,[frame],5,phys).status,'continue-hypothesis');
 assert.equal(reviewIntentio(history(A,5),o,[],5,phys).status,'suspend');
 assert.equal(reviewIntentio(history(A,5),o,[frame],5,{...phys,energy:10}).status,'withdraw');
 const unavailable={id:'blocked',observer:A,tick:5,subject:'cache',kind:'site-unavailable',signals:[s('unavailable','boolean',1)]};
 assert.equal(reviewIntentio(history(A,5,[unavailable]),o,[frame],5,phys).reason,'observed-unavailable');
 assert.equal(reviewIntentio(history(A,13),o,[frame],13,phys).reason,'expired');
});
test('native private queries are read-only after capture and restore exactly',()=>{
 const event=intentioEvent(proposal(),4),sensor=({observer,tick})=>observer===B&&tick===4?history(B,4,[event]).rows:[];
 const z=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);
 z.step(4);z.capture();const cp=z.checkpoint(),r=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),sensor);
 assert.equal(z.intentioProposal(A,[frame]).offer,null);assert.equal(z.intentioResponses(B,[frame])[0].status,'declined');assert.deepEqual(z.intentioResponses(B,[frame]),r.intentioResponses(B,[frame]));assert.deepEqual(z.checkpoint(),cp);assert.deepEqual(r.checkpoint(),cp);
});

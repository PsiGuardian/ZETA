import test from 'node:test';import assert from 'node:assert/strict';
import {localSkills,proposeCooperation,respondCooperation} from '../src/societas.mjs';
import {PerceptioSession} from '../src/perceptio-session.mjs';import {ZetaGameBridge} from '../src/game-bridge.js';
const A='w:human:1',B='w:human:2',C='w:human:3',tick=3,phys={energy:90,hydration:90,rest:90,satiety:90};
const row=(id,mode,teacher,result='positive',operation='move')=>({outcomeId:id,tick:1,mode,teacher,result,action:{operation}});
const w1=row('e1','witness',B),w2=row('e2','witness',B),personal=[row('b1','self'),row('b2','self')];
const signal=(value)=>({name:'performer-id',unit:'native-id',sigma:0,value});
const present=(observer,n,t=tick)=>({id:'present:'+n,observer,subject:'w:human:'+n,kind:'social-presence',tick:t,signals:[signal(n)]});
const aff=(observer)=>({id:'aff',observer,subject:'soil',kind:'affordance:move',tick,signals:[{name:'available-amount',unit:'g',value:40,sigma:0}]});
const hist=(observer,rows)=>({observer,rows});
const frame={objective:{metric:'mass',unit:'g'},context:{operations:['move'],sites:[{id:'soil',destination:false,reachable:true,value:100,sigma:0},{id:'cache',destination:true,reachable:true,value:0,sigma:0,capacity:100}]}};
const request=(requester,n)=>({id:'req:'+n,observer:B,subject:'societas:2:'+n+':2:move',kind:'cooperation-request:move',tick,signals:[signal(n)]});
test('private witnessed competence deduplicates multi-objective observations and does not infer own skill',()=>{
 const s=localSkills(A,[w1,w1,w2],tick);assert.equal(s.length,1);assert.equal(s[0].actor,B);assert.equal(s[0].successes,2);assert.equal(s[0].status,'practiced');
 assert.equal(localSkills(A,[w1,w1],tick)[0].status,'tentative');
 assert.equal(localSkills(A,[w1,w2,{...w2,result:'negative'}],tick)[0].status,'tentative');
 assert.deepEqual(localSkills(C,[],tick),[]);
});
test('request requires a current perceived peer and an affordance, positive deficit and complementary practice',()=>{
 const h=hist(A,[present(A,2),aff(A)]),r=proposeCooperation(h,[w1,w2],[frame],tick,phys);
 assert.deepEqual(r,{status:'proposed',request:{id:'societas:3:1:2:move',requester:A,recipient:B,operation:'move',tick}});
 for(const h2 of [hist(A,[present(A,2,2),aff(A)]),hist(A,[present(A,2)]),hist(A,[present(A,3),aff(A)])])assert.equal(proposeCooperation(h2,[w1,w2],[frame],tick,phys).request,null);
 assert.equal(proposeCooperation(h,[w1,w2,...personal],[frame],tick,phys).request,null);
 assert.equal(proposeCooperation(h,[w1,w2],[{...frame,context:{...frame.context,sites:frame.context.sites.map(s=>s.destination?{...s,value:100}:s)}}],tick,phys).request,null);
 assert.equal(proposeCooperation(h,[w1,w2],[frame],tick,{...phys,energy:20}).status,'vital');
});
test('consent is independent, observed, bounded and subordinate to vital and native control',()=>{
 const h=hist(B,[present(B,1),present(B,3),request(A,1),request(C,3)]),r=respondCooperation(h,personal,tick,phys);
 assert.deepEqual(r.map(x=>[x.request.requester,x.status,x.reason]),[[A,'accepted',null],[C,'declined','other-request']]);
 assert.equal(respondCooperation(h,[],tick,phys)[0].reason,'unpracticed');
 assert.equal(respondCooperation(h,personal,tick,{...phys,energy:20})[0].reason,'vital');
 assert.equal(respondCooperation(h,personal,tick,phys,{controlled:true})[0].reason,'controlled');
 assert.equal(respondCooperation(h,personal,tick,phys,{busy:true})[0].reason,'busy');
 assert.deepEqual(respondCooperation(hist(B,[request(A,1)]),personal,tick,phys),[]);
 assert.deepEqual(respondCooperation(hist(B,[present(B,1),{...request(A,1),subject:'wrong'}]),personal,tick,phys),[]);
});
test('native private cooperation queries replay without changing the engine or knowledge',()=>{
 const sensor=({observer,tick})=>observer===B&&tick===3?[present(B,1),request(A,1)]:[];
 const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);
 s.step(3);s.capture();const before=s.checkpoint(),r=PerceptioSession.restore(before,x=>ZetaGameBridge.restore(x),sensor);
 assert.deepEqual(s.socialSkills(B),[]);assert.equal(s.cooperationResponses(B)[0].status,'declined');assert.deepEqual(s.cooperationResponses(B),r.cooperationResponses(B));
 assert.deepEqual(s.cooperationProposal(A,[frame]),r.cooperationProposal(A,[frame]));assert.deepEqual(s.checkpoint(),before);assert.deepEqual(r.checkpoint(),before);assert.equal(Object.hasOwn(s.publicView(),'socialSkills'),false);
});

test('messages issued after capture are receivable on the next tick only, never on a later replay',()=>{
 const emitted=proposeCooperation(hist(A,[present(A,2),aff(A)]),[w1,w2],[frame],tick,phys).request;
 const event={id:'delivered',observer:B,subject:emitted.id,kind:'cooperation-request:move',tick:tick+1,signals:[signal(1)]};
 assert.deepEqual(respondCooperation(hist(B,[present(B,1,tick),{...event,tick}]),personal,tick,phys),[]);
 const result=respondCooperation(hist(B,[present(B,1,tick+1),event]),personal,tick+1,phys);
 assert.deepEqual(result,[{request:emitted,status:'accepted',reason:null}]);
 assert.deepEqual(respondCooperation(hist(B,[present(B,1,tick+2),{...event,tick:tick+2}]),personal,tick+2,phys),[]);
});

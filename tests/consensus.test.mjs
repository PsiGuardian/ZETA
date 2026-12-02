import test from 'node:test';
import assert from 'node:assert/strict';
import {objectiveExpressionEvent,proposeConsensus,consensusOfferEvent,respondConsensus,reviewConsensus} from '../src/consensus.mjs';
import {PerceptioSession} from '../src/perceptio-session.mjs';
import {ZetaGameBridge} from '../src/game-bridge.js';
const A='w:human:1',B='w:human:2',C='w:human:3',phys={energy:90,hydration:90,rest:90,satiety:90};
const g=(min,max,unit='Hz')=>({subject:'pattern-x',metric:'rhythm',unit,min,max});
const present=(observer,actor,tick)=>({id:'p:'+actor,observer,subject:actor,kind:'social-presence',tick,signals:[{name:'performer-id',unit:'native-id',sigma:0,value:Number(actor.split(':').at(-1))}]});
const own=(a,t,x)=>objectiveExpressionEvent(a,a,t,x);
const h=(observer,rows)=>({observer,rows});
function proposal(){return proposeConsensus(h(A,[own(A,3,g(1,5)),present(A,B,3),present(A,C,3),objectiveExpressionEvent(A,B,3,g(2,6)),objectiveExpressionEvent(A,C,3,g(3,4))]),3,phys).proposal;}
test('CONSENSUS intersection of independently expressed goals, arbitrary metric, no imposed goal',()=>{
 const p=proposal();assert.deepEqual(p.goal,g(3,4));assert.deepEqual(p.participants,[A,B,C]);
 const rows=[own(A,3,g(1,5)),present(A,B,3),objectiveExpressionEvent(A,B,3,g(2,3,'m'))];
 assert.equal(proposeConsensus(h(A,rows),3,phys).proposal,null);
 assert.equal(proposeConsensus(h(A,[own(A,3,g(1,5)),objectiveExpressionEvent(A,B,3,g(2,4))]),3,phys).proposal,null);
 assert.equal(proposeConsensus(h(A,rows),3,phys,{controlled:true}).status,'controlled');
});
test('CONSENSUS independent next-barrier consent and changed goals',()=>{
 const p=proposal(),event=consensusOfferEvent(p,B,4);
 const rows=[present(B,A,4),own(B,4,g(2,6)),event];
 assert.equal(respondConsensus(h(B,rows),4,phys)[0].status,'accepted');
 assert.equal(respondConsensus(h(B,[present(B,A,4),own(B,4,g(5,6)),event]),4,phys)[0].reason,'incompatible-local-goal');
 assert.equal(respondConsensus(h(B,rows),4,phys,{busy:true})[0].status,'declined');
 assert.deepEqual(respondConsensus(h(B,rows),5,phys),[]);
 assert.throws(()=>consensusOfferEvent(p,C,5));
 assert.equal(reviewConsensus(h(B,[own(B,5,g(5,6))]),p,5,phys).status,'withdraw');
 assert.equal(reviewConsensus(h(C,[own(C,5,g(3,4))]),p,5,phys).status,'compatible');
 assert.equal(reviewConsensus(h(C,[]),p,5,phys).status,'suspend');
});
test('CONSENSUS native session queries use local events and preserve private boundary',()=>{
 const sensor=({observer,tick})=>observer===A&&tick===0?[own(A,0,g(1,5)),present(A,B,0),objectiveExpressionEvent(A,B,0,g(2,4))]:[];
 const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);
 s.capture();const cp=s.checkpoint(),v=s.publicView(),res=s.consensusProposal(A);
 const restored=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),sensor);
 assert.deepEqual(restored.consensusProposal(A),res);assert.deepEqual(s.checkpoint(),cp);assert.deepEqual(s.publicView(),v);
});

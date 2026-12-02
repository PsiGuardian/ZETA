import test from 'node:test';
import assert from 'node:assert/strict';
import {commitmentDecisionEvent,commitmentOutcomeEvent,updateFides,assertFides,fidesReport} from '../src/fides.mjs';
import {PerceptioSession} from '../src/perceptio-session.mjs';
import {ZetaGameBridge} from '../src/game-bridge.js';
const A='w:human:1',B='w:human:2',C='w:human:3';
const q=(t,who=A)=>({id:'societas:'+t+':'+(who===A?'1':'3')+':2:move',requester:who,recipient:B,tick:t,operation:'move'});
const decision=(t,{context='spring',accepted=true,observer=A}={})=>commitmentDecisionEvent(q(t,observer),observer,t+1,{context,deadline:t+3,requesterConsent:true,recipientConsent:accepted});
const result=(t,at,outcome,context='spring')=>commitmentOutcomeEvent(q(t),A,at,{context,outcome,evidenceId:'e'+t});
const step=(p,r)=>updateFides(p,A,[r],r.tick);
test('FIDES separates refusal, inability, withdrawal and unobserved expiry from reliability',()=>{
 let a=step(null,decision(1,{accepted:false}));a=step(a,decision(4));a=step(a,result(4,6,'incapable'));
 a=step(a,decision(7));a=step(a,result(7,9,'withdrawn'));a=step(a,decision(10));
 const r=fidesReport(a,20)[0];assert.deepEqual(r.commitments.map(x=>x.status),['refused','incapable','withdrawn','unobserved-expired']);assert.equal(r.reliability,null);
});
test('FIDES contextual reliability, late performance and recovery over eight resolved observations',()=>{
 let a=step(null,decision(1));a=step(a,result(1,4,'nonfulfilled-observed'));
 a=step(a,decision(5));a=step(a,result(5,9,'fulfilled'));
 assert.equal(fidesReport(a,9)[0].reliability,0);assert.equal(fidesReport(a,9)[0].late,1);
 for(let t=10;t<42;t+=4){a=step(a,decision(t));a=step(a,result(t,t+2,'fulfilled'));}
 a=step(a,decision(43,{context:'forest'}));a=step(a,result(43,46,'nonfulfilled-observed','forest'));
 const r=fidesReport(a,50);assert.equal(r.find(x=>x.context==='spring').reliability,1);assert.equal(r.find(x=>x.context==='forest').reliability,0);
 assert.equal(fidesReport(a,50).find(x=>x.context==='spring').sampleSize,8);
 assert.deepEqual(fidesReport(structuredClone(a),50),r);
});
test('FIDES rejects fabricated resolution structure, foreign observer and duplicate evidence',()=>{
 const d=decision(1),a=step(null,d);
 assert.throws(()=>step(a,result(1,3,'nonfulfilled-observed')));
 assert.throws(()=>step(a,result(1,3,'fulfilled','other')));
 assert.throws(()=>step(null,result(1,3,'fulfilled')));
 assert.throws(()=>updateFides(a,A,[decision(4,{observer:C})],5));
 const b=step(a,result(1,3,'fulfilled')),c=step(b,decision(4));
 const bad=commitmentOutcomeEvent(q(4),A,6,{context:'spring',outcome:'fulfilled',evidenceId:'e1'});assert.throws(()=>step(c,bad));
 assert.throws(()=>assertFides(b,C,6));
});
test('FIDES native session archive survives observation eviction and checkpoint restore',()=>{
 const sensor=({observer,tick})=>{
  if(observer===A&&tick===2)return [decision(1)];
  if(observer===A&&tick===3)return [result(1,3,'fulfilled')];
  return [{id:'obs:'+tick,observer,subject:'local',kind:'ambient',tick,signals:[]}];
 };
 const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor,{limit:2});
 for(let t=1;t<=5;t++){s.step();s.capture();}
 assert.equal(s.privateHistory(A).rows.some(x=>x.kind.startsWith('fides-')),false);
 assert.equal(s.fidesReport(A)[0].reliability,1);assert.deepEqual(s.fidesReport(B),[]);
 const cp=s.checkpoint(),restored=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),sensor);
 assert.deepEqual(restored.fidesReport(A),s.fidesReport(A));assert.deepEqual(restored.checkpoint(),cp);
 assert.equal(Object.hasOwn(s.publicView(),'fides'),false);
 const bad=structuredClone(cp);bad.fides[0].rows.reverse();assert.throws(()=>PerceptioSession.restore(bad,x=>ZetaGameBridge.restore(x),sensor));
});

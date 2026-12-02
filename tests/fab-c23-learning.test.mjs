import test from 'node:test';import assert from 'node:assert/strict';
import {learnFabricationExperience,assertFabricationLearning,fabricationLearningReport,rankFabricationHypotheses} from '../src/fab-c23-learning.mjs';
import {PerceptioSession} from '../src/perceptio-session.mjs';import {ZetaGameBridge} from '../src/game-bridge.js';
const A='w:human:1',B='w:human:2',ref={id:'matrix',revision:1},shape={kind:'cuboid',sizeMm:[10,10,10]};
const c={targets:[{ref,sizeMm:[5,10,10]}],stock:[{kind:'piece',parts:[{ref,shape,massG:10,waste:false}]}],energyUJ:100,capabilities:['cut'],materialDigest:'a'.repeat(64),policyDigest:'b'.repeat(64)};
const m=[{kind:'cut',inputs:['s0'],axis:0,atMm:5}],n=[{kind:'cut',inputs:['s0'],axis:1,atMm:5}];
const row=(tick,status='native-inventory-realized-in-sandbox')=>({contract:'FAB-C23-observation-v1',id:'trial-'+tick,observer:A,tick,provenance:String(tick).repeat(64),context:c,method:m,status,committed:status==='native-inventory-realized-in-sandbox'?1:0,workSpentUJ:status==='native-inventory-realized-in-sandbox'?'20':'0',refusal:status==='native-inventory-realized-in-sandbox'?null:{index:0,reason:'native refusal'},missing:[]});
test('FAB-C23 separates success, refusal, and stock shortage; no automatic recipe',()=>{
 let a=learnFabricationExperience(null,A,row(1),1);a=learnFabricationExperience(a,A,row(2),2);
 a=learnFabricationExperience(a,A,row(3,'native-refused-partial-sandbox'),3);
 const short={...row(4),method:[],status:'insufficient-compatible-stock',committed:0,workSpentUJ:'0',missing:[0]};
 a=learnFabricationExperience(a,A,short,4);
 const g=fabricationLearningReport(a,4);assert.equal(g.find(x=>x.method.length).realized,2);assert.equal(g.find(x=>x.method.length).refused,1);assert.equal(g.find(x=>!x.method.length).stockShortages,1);
 const ranked=rankFabricationHypotheses(a,c,[n,m],4);assert.deepEqual(ranked[0].method,m);assert.equal(ranked[0].executionAuthorized,false);
 assert.ok(rankFabricationHypotheses(a,{...c,energyUJ:99},[m,n],4).every(x=>x.realized===0));
 assert.deepEqual(learnFabricationExperience(a,A,short,4),a);assert.throws(()=>learnFabricationExperience(a,A,{...short,missing:[]},4));assert.throws(()=>assertFabricationLearning(a,B,4));
});
test('FAB-C23 rejects fabricated operation references, excess work and duplicate provenance',()=>{
 const a=learnFabricationExperience(null,A,row(1),1);
 for(const change of [{method:[{...m[0],inputs:['o9:0']}]},{workSpentUJ:'101'},{observer:B},{provenance:row(1).provenance}])assert.throws(()=>learnFabricationExperience(a,A,{...row(2),...change},2));
});
test('FAB-C23 private native session archive survives exact checkpoint restore',()=>{
 const sensor=()=>[],s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);
 s.step();s.capture();s.recordFabricationExperience(A,row(1));
 assert.equal(s.fabricationLearningReport(A)[0].realized,1);assert.deepEqual(s.fabricationLearningReport(B),[]);
 const cp=s.checkpoint(),u=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),sensor);
 assert.deepEqual(u.checkpoint(),cp);assert.deepEqual(u.fabricationLearningReport(A),s.fabricationLearningReport(A));assert.equal(Object.hasOwn(s.publicView(),'fabricationLearning'),false);
});

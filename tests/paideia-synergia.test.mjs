import test from 'node:test';import assert from 'node:assert/strict';
import {ZetaGameBridge} from '../src/game-bridge.js';import {PerceptioSession} from '../src/perceptio-session.mjs';import {imitationStepEvent} from '../src/imitatio.mjs';import {explorationAffordanceEvent} from '../src/exploratio.mjs';import {learnSynergia,synergiaReport} from '../src/synergia.mjs';
const A='w:human:1',B='w:human:2';
test('PAIDEIA native developmental milestone, fresh affordances, restoration and personal comparison',()=>{
 const b=new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),step=(sequence,tick,performerId,value)=>imitationStepEvent({observer:A,sequence,tick,performerId,subject:'place',index:0,length:1,modality:'sound',operation:'tone',parameter:'rate',unit:'Hz',value});
 const sensor=({observer,tick})=>observer===A?[...(tick===1?[step('model',1,2,2)]:tick===3?[step('own',3,1,1.5)]:[]),explorationAffordanceEvent({id:'af-'+tick,observer:A,subject:'place',tick,operation:'tone',parameter:'rate',unit:'Hz',min:1,nominal:1.5,max:1.5})]:[];
 const s=new PerceptioSession(b,sensor);s.step();s.capture();const p=s.paideiaReport(A)[0],r=b.representation().organisms.find(o=>o.id===A);assert.equal(p.development.stage,r.stage);assert.equal(p.development.growth,r.growth);assert.deepEqual(s.paideiaReport(B),[]);
 s.step();s.capture();const candidate=s.paideiaReconstruction(A,'model',{willingness:1,draw:0});assert.ok(candidate);assert.equal(candidate.steps[0].value,1.5);
 s.step();s.capture();assert.equal(s.paideiaReport(A)[0].realizations[0].variantObserved,true);
 const cp=s.checkpoint(),u=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),sensor);assert.deepEqual(u.paideiaReport(A),s.paideiaReport(A));assert.deepEqual(u.checkpoint(),cp);
});
test('SYNERGIA separates effective, unmet and refused outcomes without inferred synergy',()=>{
 const goal={kind:'body-present',bodyId:'b'},out=(candidateId,status)=>status==='refused'?{contextId:'c',candidateId,status,reason:'native refusal',workUJ:null,durationS:null,objectives:[]}:{contextId:'c',candidateId,status,workUJ:10,durationS:.1,receipt:{workUJ:10,physicalDurationS:.1},objectives:[{objective:goal,passed:status==='effective'}]};
 const x={contract:'PRAXIS-local-campaign-v1',id:'trial',observer:A,tick:1,provenance:'a'.repeat(64),providerDigest:'b'.repeat(64),contextDigests:['c'.repeat(64)],report:{contractVersion:1,committed:false,campaignId:'campaign',objectives:[goal],contexts:[{id:'c'}],candidates:['a','b','c'].map(candidateId=>({candidateId})),results:[out('a','effective'),out('b','objective-unmet'),out('c','refused')]}};
 const a=learnSynergia(null,A,x,1),r=synergiaReport(a,1)[0];assert.equal(r.causalSynergy,null);assert.deepEqual(r.contexts[0].alternatives.map(t=>t.status),['effective','objective-unmet','refused']);assert.throws(()=>learnSynergia(null,B,x,1));const bad=structuredClone(x);bad.report.results[2].workUJ=0;assert.throws(()=>learnSynergia(null,A,bad,1));
});

test('native motion evidence remains private and idempotent on delayed retry',()=>{
 const b=new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),s=new PerceptioSession(b,()=>[]);s.step();s.capture();
 const row={contract:'MOTUS-local-observation-v1',id:'motion',scope:'w',observer:A,provenance:'a'.repeat(64),observedTick:1,transactionTick:0,baseRevision:0,finalRevision:1,measurement:{bodyId:'a',before:[0,0,0],after:[.01,0,0],deltaM:[.01,0,0],durationS:.005,substeps:4,workUJ:10}};
 s.recordMotionExperience(A,row);assert.deepEqual(s.motionReport(A),[row]);assert.deepEqual(s.motionReport(B),[]);
 assert.throws(()=>s.recordMotionExperience(A,{...row,measurement:{...row.measurement,deltaM:[.02,0,0]}}));
 s.step();s.capture();s.recordMotionExperience(A,{...row,observedTick:2});assert.deepEqual(s.motionReport(A),[row]);
 const cp=s.checkpoint(),u=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),()=>[]);assert.deepEqual(u.motionReport(A),[row]);assert.deepEqual(u.checkpoint(),cp);
});

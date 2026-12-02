import test from 'node:test';
import assert from 'node:assert/strict';
import {patternObservationEvent} from '../src/perceptio-patterns.mjs';
import {explorationAffordanceEvent,explorationOutcomeEvent,updateExploration,assertExploration,explorationCandidates,openExploration,explorationReport} from '../src/exploratio.mjs';
import {PerceptioSession} from '../src/perceptio-session.mjs';
import {ZetaGameBridge} from '../src/game-bridge.js';
const A='w:human:1',B='w:human:2';
const features=[{name:'periodicity',unit:'ratio',value:1,sigma:0},{name:'symmetry',unit:'ratio',value:.5,sigma:.1}];
const p=(id,modality,tick,subject,operation=null)=>patternObservationEvent({id,observer:A,subject,tick,modality,features,operation,performerId:operation?2:null});
const past=[p('s','sound',1,'voice','op-x'),p('m','movement',2,'gesture','op-y'),p('o','object',3,'stone','op-z')];
const target=p('t','form',20,'target');
const afford=(op,tick=20)=>explorationAffordanceEvent({id:'af:'+op+':'+tick,observer:A,subject:'target',tick,operation:op,parameter:'rate',unit:'Hz',min:1,nominal:2,max:3});
const h=rows=>({observer:A,rows});
function fixture(){const archive=updateExploration(null,A,[...past,target],20);return {archive,history:h([target,...['op-x','op-y','op-z'].map(op=>afford(op))])};}
test('EXPLORATIO persistent patterns generate bounded novel sequences with only current parameter affordances',()=>{
 const {archive,history}=fixture(),c=explorationCandidates(archive,history,20);
 assert.ok(c.some(x=>x.steps.length===3));assert.ok(c.every(x=>x.executionAuthorized===false&&x.steps.every(s=>s.value>=1&&s.value<=3)));
 assert.ok(c.some(x=>x.steps.some(s=>s.value===1)));assert.ok(c.some(x=>x.steps.some(s=>s.value===3)));
 assert.equal(explorationCandidates(archive,h([target,afford('op-x',19)]),20).length,0);
 assert.ok(explorationCandidates(archive,h([target,afford('op-x')]),20).every(x=>x.steps.length===1));
 assert.equal(explorationCandidates(archive,h([target,afford('op-x'),{...afford('op-x'),id:'conflict'}]),20).length,0);
 assert.throws(()=>assertExploration(archive,B,20));
});
test('EXPLORATIO curiosity opens at most one probe per tick and prioritizes untried sequences',()=>{
 const {archive,history}=fixture();assert.equal(openExploration(archive,history,20,{curiosity:0,draw:0}).trial,null);
 const next=openExploration(archive,history,20,{curiosity:1,draw:0});
 assert.equal(next.trial.proposal.steps.length,3);assert.equal(openExploration(next.archive,history,20,{curiosity:1,draw:0}).trial,null);
 const target2=p('t2','form',21,'target'),a=updateExploration(next.archive,A,[target2],21);
 const next2=openExploration(a,h([target2,...['op-x','op-y','op-z'].map(op=>afford(op,21))]),21,{curiosity:1,draw:0});
 assert.notDeepEqual(next2.trial.proposal.steps,next.trial.proposal.steps);
 assert.deepEqual(openExploration(structuredClone(archive),history,20,{curiosity:1,draw:0}),next);
});
test('EXPLORATIO personal outcome requires prior probe, unique evidence and later observation',()=>{
 const {archive,history}=fixture(),a=openExploration(archive,history,20,{curiosity:1,draw:0}).archive;
 const r=explorationOutcomeEvent({observer:A,trialId:'exploration:20',tick:21,evidenceId:'receipt-1',metric:'rhythm',unit:'Hz',before:2,after:3,beforeSigma:.1,afterSigma:.2});
 assert.throws(()=>updateExploration(archive,A,[r],21));
 const b=updateExploration(a,A,[r],21),report=explorationReport(b,21);
 assert.equal(report[0].outcome.delta,1);assert.deepEqual(report[0].outcome.interval,[.7,1.3]);
 assert.throws(()=>updateExploration(b,A,[r],21));
 const bad=structuredClone(b);bad.trials[0].proposal.steps[0].value=99;assert.throws(()=>assertExploration(bad,A,21));
 assert.equal(explorationReport(a,100)[0].status,'unobserved');
});
test('EXPLORATIO session preserves private patterns after short memory eviction and restores exact candidates',()=>{
 const now=p('now','form',5,'target'),events=[...past,now,afford('op-x',5),afford('op-y',5),afford('op-z',5)];
 const sensor=({observer,tick})=>observer===A?events.filter(r=>r.tick===tick):[];
 const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor,{limit:4});
 for(let t=1;t<=5;t++){s.step();s.capture();}
 assert.equal(s.privateHistory(A).rows.some(r=>r.id==='s'),false);
 const candidates=s.explorationCandidates(A);assert.ok(candidates.some(c=>c.steps.length===3));assert.deepEqual(s.explorationCandidates(B),[]);
 const cp=s.checkpoint(),v=s.publicView(),restored=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),sensor);
 assert.deepEqual(restored.explorationCandidates(A),candidates);assert.deepEqual(restored.checkpoint(),cp);assert.deepEqual(s.publicView(),v);
});

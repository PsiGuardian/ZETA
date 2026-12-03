import test from 'node:test';import assert from 'node:assert/strict';
import {seekDemonstration,respondLesson,lessonRequestEvent,lessonAgreement} from '../src/magisterium.mjs';
import {updateImitation,imitationStepEvent} from '../src/imitatio.mjs';import {updatePaideia} from '../src/paideia.mjs';import {explorationAffordanceEvent} from '../src/exploratio.mjs';import {learnSynergia} from '../src/synergia.mjs';import {compositeAlternatives} from '../src/inventio-composita.mjs';
const A='w:human:1',B='w:human:2',phys={energy:90,hydration:90,rest:90,satiety:90},policy={willingness:1,draw:0};
const aff=(observer,tick,subject,operation,parameter,unit,min,nominal,max)=>explorationAffordanceEvent({id:'af-'+subject+'-'+operation,observer,tick,subject,operation,parameter,unit,min,nominal,max});
const presence=(observer,tick,subject,n)=>({id:'presence-'+n,observer,tick,subject,kind:'social-presence',signals:[{name:'performer-id',unit:'native-id',value:n,sigma:0}]});
import {rememberLesson,observeLesson,disciplinaReport,correctionProposal} from '../src/disciplina.mjs';import {substitutionCandidates} from '../src/substitutio.mjs';import {PerceptioSession} from '../src/perceptio-session.mjs';import {ZetaGameBridge} from '../src/game-bridge.js';
import {repeatability,practiceEvidence} from '../src/peritia.mjs';import {recompositionCandidates} from '../src/recompositio.mjs';
test('DISCIPLINA repeated local errors and independent correction intention',()=>{
 const step=(sequence,tick,performerId,value)=>imitationStepEvent({observer:A,sequence,subject:'place',tick,performerId,index:0,length:1,modality:'sound',operation:'tone',parameter:'rate',unit:'Hz',value});
 let i=updateImitation(null,A,[step('model',1,2,2)],1);
 const a=updatePaideia(null,i,{id:A,kind:'human',bornTick:0,ageTicks:1,stage:'juvenile',growth:.5},1),h={observer:A,rows:[presence(A,2,B,2),aff(A,2,'place','tone','rate','Hz',1,2,3)]};
 const q=seekDemonstration(a,i,h,2,'model','place',phys,policy);let book=rememberLesson(null,i,q,2);
 i=updateImitation(i,A,[step('demo',4,2,2)],4);book=observeLesson(book,i,q.id,'demo',4);
 i=updateImitation(i,A,[step('one',5,1,1.5)],5);i=updateImitation(i,A,[step('two',6,1,1.5)],6);
 assert.deepEqual(disciplinaReport(book,i,6)[0].observed[0].recurring[0].interval,[-.5,-.5]);
 const current={observer:A,rows:[aff(A,7,'place','tone','rate','Hz',1,2,3)]};
 assert.equal(correctionProposal(book,i,current,7,q.id,phys,policy).steps[0].value,2);assert.equal(correctionProposal(book,i,current,7,q.id,phys,{...policy,willingness:0}),null);
 assert.throws(()=>observeLesson(book,i,q.id,'one',6));const p=repeatability(book,i,6)[0];assert.equal(p.attempts,2);assert.equal(p.steps[0].observedSpread,0);assert.equal(p.steps[0].functionalError,null);
});
test('RECOMPOSITIO reconstructs a bounded complete program with explicit dependencies',()=>{
 const goal={kind:'joint-present',jointId:'j'},program={version:1,maxDurationS:0,maxCommands:1,maxTransitions:2,budgets:[{actorId:'agent',maxWorkUJ:100000}],entry:'join',nodes:[{id:'join',kind:'native',next:'done',command:{kind:'funded-attach-joint',a:'b',b:'c',connectorBodyId:'b',maxForceN:101,maxTorqueNm:5}},{id:'done',kind:'finish',conditions:[]}]};
 const x={contract:'PRAXIS-local-campaign-v1',id:'trial',observer:A,tick:1,provenance:'a'.repeat(64),providerDigest:'b'.repeat(64),contextDigests:['c'.repeat(64)],programs:[{id:'old',program}],report:{contractVersion:1,committed:false,campaignId:'campaign',objectives:[goal],contexts:[{id:'native'}],candidates:[{candidateId:'old'}],results:[{contextId:'native',candidateId:'old',status:'refused',reason:'native ceiling',workUJ:null,durationS:null,objectives:[]}]}};
 const a=learnSynergia(null,A,x,1),h={observer:A,rows:['b','c','d'].map(s=>aff(A,2,s,'access','reach','boolean',1,1,1))};
 const geometry={contract:'C20-observed-composition',worldId:'w',physicalRevision:4,rootRole:'b',parts:['b','c','d'].map(role=>({role,shape:{kind:'box',volumeM3:.001},extentM:[.1,.1,.1],relativePositionM:[0,0,0],orientationXYZW:[0,0,0,1],observedMassKg:2})),joints:[],links:[]};
 const opts={experienceId:'trial',candidateId:'old',contextId:'native',geometry,bindings:geometry.parts.map(p=>({role:p.role,bodyId:p.role})),offers:[{id:'swap',observer:A,tick:2,revision:4,nodeId:'join',endpoint:'b',from:'c',to:'d'}]};
 const r=recompositionCandidates(a,h,2,opts)[0];assert.equal(r.proposedConnection.b,'d');assert.equal(r.program.nodes[0].command.b,'d');assert.deepEqual(r.bodyDependencies,['b','d']);assert.equal(r.executionAuthorized,false);assert.equal(r.comparison.constitutiveEquivalence,null);assert.equal(r.originalOutcome,'refused');assert.deepEqual(substitutionCandidates(a,{...h,rows:h.rows.slice(0,2)},2,opts),[]);
});

import {patternObservationEvent} from '../src/perceptio-patterns.mjs';import {explorationOutcomeEvent,behavioralAppraisalEvent,updateExploration,explorationCandidates,registerExplorationCandidate} from '../src/exploratio.mjs';import {reusablePractices} from '../src/peritia.mjs';
const features=[{name:'periodicity',unit:'ratio',value:1,sigma:0},{name:'symmetry',unit:'ratio',value:.5,sigma:.1}];
const pattern=(observer,tick,source=false)=>patternObservationEvent({id:'p'+tick,observer,subject:source?'model':'target',tick,modality:source?'sound':'movement',features,operation:source?'op-x':null,performerId:source?3:null});
function context(observer,tick){return {observer,rows:[explorationAffordanceEvent({id:'af'+tick,observer,subject:'target',tick,operation:'op-x',parameter:'rate',unit:'Hz',min:1,nominal:2,max:3})]};}
function start(observer){return updateExploration(null,observer,[pattern(observer,1,true)],1);}
function ready(a,t){return updateExploration(a,a.observer,[pattern(a.observer,t)],t);}
function experience(a,t,choice,contextName='discretionary'){
 a=ready(a,t);const h=context(a.observer,t),p=explorationCandidates(a,h,t).find(c=>c.steps[0].value===2);
 a=registerExplorationCandidate(a,h,t,p).archive;
 a=updateExploration(a,a.observer,[explorationOutcomeEvent({observer:a.observer,trialId:'exploration:'+t,tick:t+1,evidenceId:'e'+t,metric:'frequency',unit:'Hz',before:3,after:2})],t+1);
 return updateExploration(a,a.observer,[behavioralAppraisalEvent({observer:a.observer,trialId:'exploration:'+t,tick:t+2,context:contextName,choice})],t+2);
}

test('PERITIA separates measured effectiveness, preferences and current capability',()=>{
 const a=experience(experience(start(A),3,'renew'),6,'renew'),b=experience(experience(start(B),3,'avoid'),6,'avoid'),goal={subject:'target',metric:'frequency',unit:'Hz',direction:'decrease',threshold:.5};
 const x=practiceEvidence(a,8,goal)[0],y=practiceEvidence(b,8,goal)[0];assert.equal(x.observedReproducibleEffect,true);assert.equal(y.observedReproducibleEffect,true);assert.equal(y.preference,'avoid');assert.equal(reusablePractices(a,context(A,9),9,goal).length,1);assert.deepEqual(reusablePractices(b,context(B,9),9,goal),[]);assert.deepEqual(reusablePractices(a,{observer:A,rows:[]},9,goal),[]);assert.equal(practiceEvidence(a,8,{...goal,direction:'increase'})[0].unmet,2);
});
test('MANIPULATIO private observation, delayed retry and durable loss evidence',()=>{
 const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),()=>[]);s.step();s.capture();
 const row={contract:'MANIPULATIO-local-observation-v1',id:'move',scope:'w',observer:A,provenance:'a'.repeat(64),transactionTick:0,observedTick:1,baseRevision:1,finalRevision:2,kind:'move',measurement:{group:'hold',bodyId:'b',manipulatorBody:'a',beforeM:[0,0,0],afterM:[0,.01,0],workUJ:10,durationS:.005,grips:[{id:'hold:0',status:'broken',reason:'native test'}],nativeContactReports:[{outerSubstep:0,constraints:[]}]}};
 s.recordManipulationExperience(A,row);assert.equal(s.manipulationReport(A)[0].evaluation.heldAtBoundary,false);assert.deepEqual(s.manipulationReport(B),[]);s.step();s.capture();s.recordManipulationExperience(A,{...row,observedTick:2});assert.equal(s.manipulationReport(A).length,1);const cp=s.checkpoint(),u=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),()=>[]);assert.deepEqual(u.manipulationReport(A),s.manipulationReport(A));
});

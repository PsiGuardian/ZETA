import test from 'node:test';import assert from 'node:assert/strict';
import {seekDemonstration,respondLesson,lessonRequestEvent,lessonAgreement} from '../src/magisterium.mjs';
import {updateImitation,imitationStepEvent} from '../src/imitatio.mjs';import {updatePaideia} from '../src/paideia.mjs';import {explorationAffordanceEvent} from '../src/exploratio.mjs';import {learnSynergia} from '../src/synergia.mjs';import {compositeAlternatives} from '../src/inventio-composita.mjs';
const A='w:human:1',B='w:human:2',phys={energy:90,hydration:90,rest:90,satiety:90},policy={willingness:1,draw:0};
const aff=(observer,tick,subject,operation,parameter,unit,min,nominal,max)=>explorationAffordanceEvent({id:'af-'+subject+'-'+operation,observer,tick,subject,operation,parameter,unit,min,nominal,max});
const presence=(observer,tick,subject,n)=>({id:'presence-'+n,observer,tick,subject,kind:'social-presence',signals:[{name:'performer-id',unit:'native-id',value:n,sigma:0}]});
import {rememberLesson,observeLesson,disciplinaReport,correctionProposal} from '../src/disciplina.mjs';import {substitutionCandidates} from '../src/substitutio.mjs';import {PerceptioSession} from '../src/perceptio-session.mjs';import {ZetaGameBridge} from '../src/game-bridge.js';
import {repeatability,practiceEvidence} from '../src/peritia.mjs';import {recompositionCandidates} from '../src/recompositio.mjs';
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

import {specialisationReport,chooseSpecialisation} from '../src/specialisatio.mjs';import {openAdaptation,linkAdaptation,adaptationReport,assertAdaptations,observedCostFrontier} from '../src/adaptatio.mjs';
import {localComplementarity} from '../src/complementaritas.mjs';import {contributionExpressionEvent,participationAgreement} from '../src/participatio.mjs';import {comparableFrontier} from '../src/perfectio.mjs';import {learnProprioception} from '../src/proprioceptio.mjs';import {regulationProposal,assessRegulation} from '../src/sensorimotor-regulatio.mjs';
test('COMPLEMENTARITAS distinct expressions with repeated personally witnessed peer practice',()=>{
 const step=(sequence,tick)=>imitationStepEvent({observer:A,sequence,tick,performerId:2,subject:'target',index:0,length:1,modality:'sound',operation:'tone',parameter:'rate',unit:'Hz',value:2});
 let i=updateImitation(null,A,[step('one',1)],1);i=updateImitation(i,A,[step('two',2)],2);
 const x={actor:A,tick:3,subject:'target',modality:'movement',operation:'op-x',parameter:'rate',unit:'Hz',value:2,earliest:5,latest:9},y={...x,actor:B,modality:'sound',operation:'tone',earliest:6};
 const h={observer:A,rows:[...context(A,3).rows,presence(A,3,B,2),contributionExpressionEvent(x,A),contributionExpressionEvent(y,A)]};
 const out=localComplementarity(i,h,3,phys,policy);assert.ok(out);assert.equal(out.proposal.contributions.length,2);assert.equal(out.supported[1].observations,2);assert.equal(out.proposal.executionAuthorized,false);assert.equal(participationAgreement(out.proposal,[]).responses.length,0);assert.equal(localComplementarity(i,h,3,phys,{...policy,willingness:0}),null);assert.equal(localComplementarity(i,h,3,phys,policy,{minObservations:3}),null);
});
test('PERFECTIO compares only same native context and exact goals; contrary evidence excludes candidate',()=>{
 const goal={kind:'body-present',bodyId:'b'},program=n=>({version:1,maxCommands:n}),mk=(id,tick,context,rows)=>({contract:'PRAXIS-local-campaign-v1',id,observer:A,tick,provenance:String(tick).repeat(64),providerDigest:'b'.repeat(64),contextDigests:[context.repeat(64)],programs:rows.map(([candidateId,n])=>({id:candidateId,program:program(n)})),report:{contractVersion:1,committed:false,campaignId:id,objectives:[goal],contexts:[{id:'native'}],candidates:rows.map(([candidateId])=>({candidateId})),results:rows.map(([candidateId,n,status,workUJ])=>status==='refused'?{candidateId,contextId:'native',status,reason:'refused',workUJ:null,durationS:null,objectives:[]}:{candidateId,contextId:'native',status,workUJ,durationS:.1,receipt:{workUJ,physicalDurationS:.1},objectives:[{objective:goal,passed:status==='effective'}]})}});
 let a=learnSynergia(null,A,mk('one',1,'c',[['a',1,'effective',10],['b',2,'effective',20]]),1);a=learnSynergia(a,A,mk('two',2,'c',[['a2',1,'effective',12]]),2);a=learnSynergia(a,A,mk('different',3,'d',[['c',3,'effective',1]]),3);
 let f=comparableFrontier(a,3,'one','native');assert.equal(f.length,2);assert.deepEqual(f[0].workIntervalUJ,[10,12]);assert.equal(f[0].nonDominated,true);assert.equal(f[1].nonDominated,false);
 a=learnSynergia(a,A,mk('contrary',4,'c',[['a3',1,'refused',null]]),4);f=comparableFrontier(a,4,'one','native');assert.equal(f[0].nonDominated,false);assert.equal(f[0].workIntervalUJ,null);assert.equal(f[1].nonDominated,true);
});
test('REGULATIO load feedback attenuates a multi-joint intention and refuses loss',()=>{
 const load=(id)=>({id,samples:1,maxForceN:10,maxTorqueNm:10,peakForceN:9,peakTorqueNm:1,peakGapM:0}),m=jointId=>({jointId,unit:'rad',target:.1,before:0,after:.01,error:.1-.01,status:'observed'});
 const row={contract:'GESTUS-local-observation-v1',id:'move',scope:'w',observer:A,provenance:'a'.repeat(64),transactionTick:1,observedTick:1,baseRevision:1,finalRevision:2,durationS:.01,workUJ:10,measurements:['j','k'].map(m),coordination:{groups:[{group:'hold',bodyId:'b',manipulatorBody:'a',chain:['j','k'],beforeM:[0,0,0],afterM:[0,0,0],grips:[{id:'g',status:'active',reason:null}]}],nativeContactReports:[],actuationReceipts:[],loads:{version:1,joints:['j','k'].map(load),grips:[{...load('g'),saturatedSteps:1,lastRelativeSpeedMps:0}]}}};
 const a=learnProprioception(null,A,row,1),h={observer:A,rows:['j','k'].flatMap(s=>[aff(A,2,s,'joint-coordinate','coordinate','rad',.01,.01,.01),aff(A,2,s,'joint-target','coordinate','rad',-.2,0,.2)])};
 const q=regulationProposal(a,h,2,phys,policy);assert.equal(q.gainScale,.5);assert.equal(q.corrections.length,2);assert.equal(q.executionAuthorized,false);assert.equal(regulationProposal(a,h,2,phys,{...policy,willingness:0}),null);
 const lost=structuredClone(row);lost.coordination.groups[0].grips[0].status='broken';assert.equal(assessRegulation(lost).status,'grip-unavailable');assert.equal(regulationProposal(learnProprioception(null,A,lost,1),h,2,phys,policy),null);
});

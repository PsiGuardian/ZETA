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
import {divisionPlan,divisionProgress} from '../src/divisio-operis.mjs';import {experimentProposal,experimentOutcome} from '../src/experimentatio.mjs';import {reviseParticipation} from '../src/participatio.mjs';
test('DIVISIO OPERIS requires acyclic dependency, current renewed consent and prior observed contribution',()=>{
 const x={actor:A,tick:3,subject:'target',modality:'movement',operation:'op-x',parameter:'rate',unit:'Hz',value:2,earliest:5,latest:9},y={...x,actor:B,modality:'sound',operation:'tone'};
 const p={version:1,id:'participation:invitation:1:3',proposer:A,tick:3,subject:'target',earliest:5,latest:9,contributions:[x,y],executionAuthorized:false};
 let a=participationAgreement(p,[A,B].map(observer=>({invitationId:p.id,observer,tick:4,earliest:5,latest:9,status:'accepted',reason:null})));
 const plan=divisionPlan(a,[[A,B]],4);assert.deepEqual(plan.order,[[A],[B]]);assert.throws(()=>divisionPlan(a,[[A,B],[B,A]],4));
 a=reviseParticipation(a,[A,B].map(observer=>({invitationId:p.id,observer,tick:5,status:'compatible',reason:null})),5);
 const event=imitationStepEvent({observer:A,sequence:'done-a',subject:'target',tick:5,performerId:1,index:0,length:1,modality:'movement',operation:'op-x',parameter:'rate',unit:'Hz',value:2});
 const i=updateImitation(null,A,[event],5);assert.equal(divisionProgress(a,plan,i,context(A,5),5).contributions[1].status,'waiting');
 a=reviseParticipation(a,[{invitationId:p.id,observer:B,tick:6,status:'compatible',reason:null}],6);
 const r=divisionProgress(a,plan,i,context(A,6),6,[{actor:A,sequence:'done-a'}]);assert.equal(r.contributions[1].status,'ready-hypothesis');assert.equal(r.collectiveEffect,null);assert.equal(r.executionAuthorized,false);assert.equal(divisionProgress(a,plan,i,context(A,7),7,[{actor:A,sequence:'done-a'}]).contributions[1].status,'waiting');
});
test('EXPERIMENTATIO builds bounded voluntary campaign from observed variants and matches result',()=>{
 const goal={kind:'joint-present',jointId:'j'},program={version:1,maxDurationS:0,maxCommands:1,maxTransitions:2,budgets:[{actorId:'agent',maxWorkUJ:100000}],entry:'join',nodes:[{id:'join',kind:'native',next:'done',command:{kind:'funded-attach-joint',a:'b',b:'c',connectorBodyId:'b',maxForceN:101,maxTorqueNm:5}},{id:'done',kind:'finish',conditions:[]}]};
 const x={contract:'PRAXIS-local-campaign-v1',id:'trial',observer:A,tick:1,provenance:'a'.repeat(64),providerDigest:'b'.repeat(64),contextDigests:['c'.repeat(64)],programs:[{id:'old',program}],report:{contractVersion:1,committed:false,campaignId:'campaign',objectives:[goal],contexts:[{id:'native'}],candidates:[{candidateId:'old'}],results:[{contextId:'native',candidateId:'old',status:'refused',reason:'native ceiling',workUJ:null,durationS:null,objectives:[]}]}};
 const a=learnSynergia(null,A,x,1),h={observer:A,rows:[...['b','c'].map(s=>aff(A,2,s,'access','reach','boolean',1,1,1)),aff(A,2,'b','maxForceN','maxForceN','N',50,75,90)]},opts={experienceId:'trial',candidateId:'old',contextId:'native'};
 const rule={...policy,maxWorkUJ:100000,maxDurationS:0,maxVariants:2},q=experimentProposal(a,h,2,opts,phys,rule);assert.ok(q);assert.equal(q.campaign.candidates.length,3);assert.equal(q.executionAuthorized,false);assert.equal(experimentProposal(a,h,2,opts,phys,{...rule,willingness:0}),null);assert.equal(experimentProposal(a,h,2,opts,phys,{...rule,maxWorkUJ:1}),null);
 const later={...structuredClone(x),id:'later',tick:3,provenance:'d'.repeat(64),programs:q.campaign.candidates,report:{...x.report,campaignId:q.campaign.id,candidates:q.campaign.candidates.map(c=>({candidateId:c.id})),results:q.campaign.candidates.map(c=>({...x.report.results[0],candidateId:c.id}))}};
 const next=learnSynergia(a,A,later,3);assert.equal(experimentOutcome(next,3,q,'later').status,'matching-observed-campaign');assert.equal(experimentOutcome(next,3,{...q,contextDigest:'e'.repeat(64)},'later'),null);
});

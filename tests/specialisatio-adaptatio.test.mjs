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
test('SPECIALISATIO reversible recurrence and independent choice',()=>{
 const a=experience(experience(experience(start(A),3,'renew'),6,'renew'),9,'renew'),goal={subject:'target',metric:'frequency',unit:'Hz',direction:'decrease',threshold:.5};
 const r=specialisationReport(a,context(A,12),12,[goal])[0];assert.equal(r.status,'recurrent-capability');assert.equal(r.workUJ,null);assert.equal(r.effective,3);
 assert.ok(chooseSpecialisation(a,context(A,12),12,goal,phys,policy));assert.equal(chooseSpecialisation(a,context(A,12),12,goal,phys,{...policy,willingness:0}),null);
 assert.equal(specialisationReport(a,{observer:A,rows:[]},12,[goal])[0].status,'unavailable-or-contrary-evidence');assert.equal(specialisationReport(a,context(A,100),100,[goal])[0].status,'inactive');
});
test('ADAPTATIO records substitution and subsequent matching observed refusal without claiming cost',()=>{
 const goal={kind:'joint-present',jointId:'j'},program={version:1,maxDurationS:0,maxCommands:1,maxTransitions:2,budgets:[{actorId:'agent',maxWorkUJ:100000}],entry:'join',nodes:[{id:'join',kind:'native',next:'done',command:{kind:'funded-attach-joint',a:'b',b:'c',connectorBodyId:'b',maxForceN:101,maxTorqueNm:5}},{id:'done',kind:'finish',conditions:[]}]};
 const x={contract:'PRAXIS-local-campaign-v1',id:'trial',observer:A,tick:1,provenance:'a'.repeat(64),providerDigest:'b'.repeat(64),contextDigests:['c'.repeat(64)],programs:[{id:'old',program}],report:{contractVersion:1,committed:false,campaignId:'campaign',objectives:[goal],contexts:[{id:'native'}],candidates:[{candidateId:'old'}],results:[{contextId:'native',candidateId:'old',status:'refused',reason:'native ceiling',workUJ:null,durationS:null,objectives:[]}]}};
 const a=learnSynergia(null,A,x,1),h={observer:A,rows:['b','c','d'].map(s=>aff(A,2,s,'access','reach','boolean',1,1,1))};
 const geometry={contract:'C20-observed-composition',worldId:'w',physicalRevision:4,rootRole:'b',parts:['b','c','d'].map(role=>({role,shape:{kind:'box',volumeM3:.001},extentM:[.1,.1,.1],relativePositionM:[0,0,0],orientationXYZW:[0,0,0,1],observedMassKg:2})),joints:[],links:[]};
 const opts={experienceId:'trial',candidateId:'old',contextId:'native',geometry,bindings:geometry.parts.map(p=>({role:p.role,bodyId:p.role})),offers:[{id:'swap',observer:A,tick:2,revision:4,nodeId:'join',endpoint:'b',from:'c',to:'d'}]};
 const r=recompositionCandidates(a,h,2,opts)[0];assert.equal(r.proposedConnection.b,'d');assert.equal(r.program.nodes[0].command.b,'d');assert.deepEqual(r.bodyDependencies,['b','d']);assert.equal(r.executionAuthorized,false);assert.equal(r.comparison.constitutiveEquivalence,null);assert.equal(r.originalOutcome,'refused');assert.deepEqual(substitutionCandidates(a,{...h,rows:h.rows.slice(0,2)},2,opts),[]);const opened=openAdaptation(null,a,h,2,opts,'swap');assert.ok(opened.adaptation);assert.equal(adaptationReport(opened.book,a,2)[0].status,'awaiting-observed-experiment');const newer=structuredClone(x);newer.id='later';newer.tick=3;newer.provenance='d'.repeat(64);newer.programs[0].program=r.program;const next=learnSynergia(a,A,newer,3);const linked=linkAdaptation(opened.book,next,3,opened.adaptation.id,{experienceId:'later',candidateId:'old',contextId:'native'});const report=adaptationReport(linked,next,3)[0];assert.equal(report.status,'refused');assert.equal(report.workDifferenceUJ,null);assert.equal(report.sameContext,true);assert.ok(assertAdaptations(structuredClone(linked),next,3));assert.deepEqual(observedCostFrontier(next,3,'later','native'),[]);
});


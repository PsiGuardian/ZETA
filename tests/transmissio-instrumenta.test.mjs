import test from 'node:test';import assert from 'node:assert/strict';
import {learnInstrumentExperience} from '../src/instrument-learning.mjs';
import {instrumentaCandidates,chooseInstrumenta,constitutiveObservations} from '../src/instrumenta.mjs';
import {hybridDemonstration,reconstructObservedPractice,reviewObservedPractice,transmissionReport} from '../src/transmissio.mjs';
import {updateMultiplex} from '../src/traditio-multiplex.mjs';
import {updateTraditionHistory} from '../src/traditio-activitas.mjs';
import {openCultura} from '../src/cultura-activitas.mjs';
import {imitationStepEvent,updateImitation} from '../src/imitatio.mjs';
import {explorationAffordanceEvent} from '../src/exploratio.mjs';
const A='w:human:1',B='w:human:2',D='a'.repeat(64),phys={energy:90,hydration:90,rest:90,satiety:90};
const protocol={namespace:'i',actorId:'agent',instrumentBodyId:'tool',targetBodyId:'target',newBodyId:'part',grip:{},cut:{}};
const refusal=kind=>({command:{id:'r',kind},reason:'native prerequisite'});
function row(t,success=true){return {contract:'INS-C24-local-observation-v1',id:'r'+t,observer:A,observedTick:t,provenance:String(t).repeat(64),context:{baselineDigest:D,materialDigest:D,providerDigest:D,geometry:{contract:'C20-observed-composition',rootRole:'instrument',worldId:'w',physicalRevision:1,parts:[{role:'instrument',observedMassKg:2},{role:'target',observedMassKg:2}]}},evidence:{version:1,contract:'INS-C24-experiment-evidence',worldId:'w',baselineRevision:1,protocol,personalEvidence:false,autonomousDiscovery:null,selection:null,control:{status:'native-refused',workSpentUJ:0,refusal:refusal('cut-solid-body')},instrumented:{status:success?'native-partition-realized-in-sandbox':'native-refused',workSpentUJ:success?40050:20000,fragments:success?[{massKg:1},{massKg:1}]:[],nativeConstitutive:success?{admissible:true}:null,receiptIds:success?['hold','cut']:['hold'],refusal:success?null:refusal('cut-solid-body')},comparison:{controlKind:'same-partition-request-without-active-grip',workDeltaUJ:success?40050:20000,observedPartitionDifference:success?2:0,efficiencyGain:null,directManualAlternative:null}}};}


test('TRANSMISSIO voluntary demonstration and two successive independently witnessed reconstructions retain two roots',()=>{
 const C='w:human:3',E='w:human:4',F='w:human:5',step=(observer,sequence,tick,performerId,operation,index=0,length=1,value=2)=>imitationStepEvent({observer,sequence,tick,performerId,subject:'place',index,length,modality:'movement',operation,parameter:'rate',unit:'Hz',value});
 const b=updateImitation(null,B,[step(B,'a',1,2,'x')],1),c=updateImitation(null,C,[step(C,'b',2,3,'y')],2);
 let a=updateImitation(null,A,[step(A,'a',1,2,'x')],1);a=updateImitation(a,A,[step(A,'b',2,3,'y')],2);
 const h=(observer,tick,max=3)=>({observer,rows:['x','y'].map(operation=>explorationAffordanceEvent({id:'af-'+operation,observer,subject:'place',tick,operation,parameter:'rate',unit:'Hz',min:1,nominal:1.5,max}))});
 const n=openCultura(null,a,h(A,3),3,phys,{curiosity:1,draw:0}),steps=n.creation.proposal.steps;
 for(const [i,s] of steps.entries())a=updateImitation(a,A,[step(A,'own',4+i,1,s.operation,i,2)],4+i);
 const options={willingness:1,draw:0},demo=hybridDemonstration(n.archive,a,h(A,6),6,n.creation.id,'own','place',phys,options);assert.ok(demo);assert.equal(demo.executionAuthorized,false);assert.equal(hybridDemonstration(n.archive,a,h(A,6),6,n.creation.id,'own','place',phys,{...options,controlled:true}),null);
 let history=updateTraditionHistory(null,[b,c],2);history=updateTraditionHistory(history,[a],5);const m=updateMultiplex(null,history,[{imitation:a,cultura:n.archive,creationId:n.creation.id,sequence:'own'}]);
 let e=null;for(const [i,s] of steps.entries())e=updateImitation(e,E,[step(E,'own',4+i,1,s.operation,i,2)],4+i);
 const reconstruction=reconstructObservedPractice(e,h(E,6,1.5),6,'own',phys,options);assert.ok(reconstruction.steps.every(s=>s.value===1.5));
 for(const [i,s] of steps.entries())e=updateImitation(e,E,[step(E,'next',7+i,4,s.operation,i,2,1.5)],7+i);
 assert.equal(reviewObservedPractice(e,8,'own','next').variantObserved,true);history=updateTraditionHistory(history,[e],8,[{learner:E,model:'own',realization:'next'}]);
 let f=null;for(const [i,s] of steps.entries())f=updateImitation(f,F,[step(F,'next',7+i,4,s.operation,i,2,1.5)],7+i);
 for(const [i,s] of steps.entries())f=updateImitation(f,F,[step(F,'later',100+i,5,s.operation,i,2,1.5)],100+i);
 history=updateTraditionHistory(history,[f],101,[{learner:F,model:'next',realization:'later'}]);const report=transmissionReport(m,history);
 assert.equal(report.descendantCount,2);assert.equal(report.performances.find(p=>p.id===JSON.stringify([F,'later'])).origins.length,2);assert.equal(report.returns.length,1);
});
test('INSTRUMENTA variants come only from observed ranges and keep refusals and constitutive evidence separate',()=>{
 const x=row(1);x.context.geometry={...x.context.geometry,parts:x.context.geometry.parts.map(p=>({...p,shape:{kind:'box',volumeM3:.001},extentM:[.1,.1,.1],relativePositionM:p.role==='instrument'?[0,0,0]:[0,.1,0],orientationXYZW:[0,0,0,1]})),joints:[],links:[],externalConstraints:0};x.evidence.protocol.grip={preloadN:100};x.evidence.protocol.cut={processZoneM:.001};
 const a=learnInstrumentExperience(null,A,x,1),h={observer:A,rows:[...['tool','target'].map(subject=>explorationAffordanceEvent({id:'access-'+subject,observer:A,subject,tick:2,operation:'access',parameter:'reach',unit:'boolean',min:1,nominal:1,max:1})),explorationAffordanceEvent({id:'grip',observer:A,subject:'tool',tick:2,operation:'grip-preload',parameter:'preloadN',unit:'N',min:50,nominal:100,max:150})]};
 const q={observer:A,tick:2,instrumentBodyId:'tool',targetBodyId:'target',evidenceId:'local-config',geometry:x.context.geometry,materialDigest:x.context.materialDigest,providerDigest:x.context.providerDigest,grip:x.evidence.protocol.grip,cut:x.evidence.protocol.cut};
 const candidates=instrumentaCandidates(a,h,2,[q]);assert.deepEqual(candidates.map(p=>p.protocol.grip.preloadN),[100,50,150]);assert.ok(candidates.every(p=>!p.executionAuthorized&&p.predictedWorkUJ===null));assert.equal(constitutiveObservations(a,2)[0].constitutive.admissible,true);
 assert.equal(chooseInstrumenta(a,h,2,[q],phys,{willingness:1,draw:0,controlled:true}),null);assert.deepEqual(chooseInstrumenta(a,h,2,[q],phys,{willingness:1,draw:0}),candidates[0]);
 assert.equal(instrumentaCandidates(a,{...h,rows:h.rows.slice(0,2)},2,[q]).length,1);
});

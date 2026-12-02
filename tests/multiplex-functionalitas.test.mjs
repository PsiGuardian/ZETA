import test from 'node:test';import assert from 'node:assert/strict';
import {learnInstrumentExperience} from '../src/instrument-learning.mjs';
import {instrumentDescriptor,configurationDistance,functionalHypotheses} from '../src/functionalitas.mjs';
import {updateMultiplex,multiplexReport,hybridPreferences} from '../src/traditio-multiplex.mjs';
import {updateTraditionHistory} from '../src/traditio-activitas.mjs';
import {openCultura} from '../src/cultura-activitas.mjs';
import {imitationStepEvent,updateImitation} from '../src/imitatio.mjs';
import {explorationAffordanceEvent} from '../src/exploratio.mjs';
const A='w:human:1',B='w:human:2',D='a'.repeat(64),phys={energy:90,hydration:90,rest:90,satiety:90};
const protocol={namespace:'i',actorId:'agent',instrumentBodyId:'tool',targetBodyId:'target',newBodyId:'part',grip:{},cut:{}};
const refusal=kind=>({command:{id:'r',kind},reason:'native prerequisite'});
function row(t,success=true){return {contract:'INS-C24-local-observation-v1',id:'r'+t,observer:A,observedTick:t,provenance:String(t).repeat(64),context:{baselineDigest:D,materialDigest:D,providerDigest:D,geometry:{contract:'C20-observed-composition',rootRole:'instrument',worldId:'w',physicalRevision:1,parts:[{role:'instrument',observedMassKg:2},{role:'target',observedMassKg:2}]}},evidence:{version:1,contract:'INS-C24-experiment-evidence',worldId:'w',baselineRevision:1,protocol,personalEvidence:false,autonomousDiscovery:null,selection:null,control:{status:'native-refused',workSpentUJ:0,refusal:refusal('cut-solid-body')},instrumented:{status:success?'native-partition-realized-in-sandbox':'native-refused',workSpentUJ:success?40050:20000,fragments:success?[{massKg:1},{massKg:1}]:[],nativeConstitutive:success?{admissible:true}:null,receiptIds:success?['hold','cut']:['hold'],refusal:success?null:refusal('cut-solid-body')},comparison:{controlKind:'same-partition-request-without-active-grip',workDeltaUJ:success?40050:20000,observedPartitionDifference:success?2:0,efficiencyGain:null,directManualAlternative:null}}};}

test('MULTIPLEX corroborates two earlier origins and preserves them after observer absence',()=>{
 const C='w:human:3',step=(observer,sequence,tick,performerId,operation,index=0,length=1)=>imitationStepEvent({observer,sequence,tick,performerId,subject:'place',index,length,modality:'movement',operation,parameter:'rate',unit:'Hz',value:2});
 const b=updateImitation(null,B,[step(B,'a',1,2,'x')],1),c=updateImitation(null,C,[step(C,'b',2,3,'y')],2);
 let a=updateImitation(null,A,[step(A,'a',1,2,'x')],1);a=updateImitation(a,A,[step(A,'b',2,3,'y')],2);
 const h={observer:A,rows:['x','y'].map(operation=>explorationAffordanceEvent({id:'af-'+operation,observer:A,subject:'place',tick:3,operation,parameter:'rate',unit:'Hz',min:1,nominal:2,max:3}))};
 const n=openCultura(null,a,h,3,phys,{curiosity:1,draw:0});for(const [i,s] of n.creation.proposal.steps.entries())a=updateImitation(a,A,[step(A,'own',4+i,1,s.operation,i,2)],4+i);
 let history=updateTraditionHistory(null,[b,c],2);history=updateTraditionHistory(history,[a],5);
 const m=updateMultiplex(null,history,[{imitation:a,cultura:n.archive,creationId:n.creation.id,sequence:'own'}]),report=multiplexReport(m,history);
 assert.equal(report.hybrids,1);assert.equal(report.nodes.find(p=>p.id===JSON.stringify([A,'own'])).origins.length,2);
 history=updateTraditionHistory(history,[],100);assert.equal(multiplexReport(structuredClone(m),history).hybrids,1);
 assert.equal(hybridPreferences(n.archive,a,null,5)[0].disposition,'undetermined');
 assert.throws(()=>updateMultiplex(null,history,[{imitation:a,cultura:n.archive,creationId:n.creation.id,sequence:'missing'}]));
});
test('FUNCTIONALITAS exact geometry distance and unknown hypotheses retain refusal evidence',()=>{
 const shape=p=>({...p,shape:{kind:'box',volumeM3:.001},extentM:[.1,.1,.1],relativePositionM:p.role==='instrument'?[0,0,0]:[0,.1,0],orientationXYZW:[0,0,0,1]});
 const full=x=>({...x,context:{...x.context,geometry:{...x.context.geometry,parts:x.context.geometry.parts.map(shape),joints:[],links:[],externalConstraints:0}}});
 const x=full(row(1)),y=full(row(2,false));y.context.materialDigest='b'.repeat(64);
 let a=learnInstrumentExperience(null,A,x,1);a=learnInstrumentExperience(a,A,y,2);
 assert.equal(configurationDistance(instrumentDescriptor(x),instrumentDescriptor(y)).geometry,0);assert.equal(configurationDistance(instrumentDescriptor(x),instrumentDescriptor(y)).materialTableEqual,false);
 const h={observer:A,rows:['new-tool','new-target'].map(subject=>explorationAffordanceEvent({id:'access-'+subject,observer:A,subject,tick:3,operation:'access',parameter:'reach',unit:'boolean',min:1,nominal:1,max:1}))};
 const q={observer:A,tick:3,instrumentBodyId:'new-tool',targetBodyId:'new-target',evidenceId:'local-config',geometry:x.context.geometry,materialDigest:x.context.materialDigest,providerDigest:x.context.providerDigest,grip:{},cut:{}};
 const r=functionalHypotheses(a,h,3,[q])[0];assert.equal(r.analogues.length,2);assert.equal(r.analogues[1].status,'native-refused');assert.equal(r.predictedWorkUJ,null);assert.equal(r.executionAuthorized,false);
 assert.deepEqual(functionalHypotheses(a,{...h,rows:h.rows.slice(0,1)},3,[q]),[]);
});

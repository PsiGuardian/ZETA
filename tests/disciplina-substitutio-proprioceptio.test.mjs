import test from 'node:test';import assert from 'node:assert/strict';
import {seekDemonstration,respondLesson,lessonRequestEvent,lessonAgreement} from '../src/magisterium.mjs';
import {updateImitation,imitationStepEvent} from '../src/imitatio.mjs';import {updatePaideia} from '../src/paideia.mjs';import {explorationAffordanceEvent} from '../src/exploratio.mjs';import {learnSynergia} from '../src/synergia.mjs';import {compositeAlternatives} from '../src/inventio-composita.mjs';
const A='w:human:1',B='w:human:2',phys={energy:90,hydration:90,rest:90,satiety:90},policy={willingness:1,draw:0};
const aff=(observer,tick,subject,operation,parameter,unit,min,nominal,max)=>explorationAffordanceEvent({id:'af-'+subject+'-'+operation,observer,tick,subject,operation,parameter,unit,min,nominal,max});
const presence=(observer,tick,subject,n)=>({id:'presence-'+n,observer,tick,subject,kind:'social-presence',signals:[{name:'performer-id',unit:'native-id',value:n,sigma:0}]});
import {rememberLesson,observeLesson,disciplinaReport,correctionProposal} from '../src/disciplina.mjs';import {substitutionCandidates} from '../src/substitutio.mjs';import {PerceptioSession} from '../src/perceptio-session.mjs';import {ZetaGameBridge} from '../src/game-bridge.js';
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
 assert.throws(()=>observeLesson(book,i,q.id,'one',6));
});
test('SUBSTITUTIO substitutes one observed endpoint without inventing full program',()=>{
 const goal={kind:'joint-present',jointId:'j'},program={version:1,nodes:[{id:'join',kind:'native',command:{kind:'funded-attach-joint',a:'b',b:'c',connectorBodyId:'b',maxForceN:101,maxTorqueNm:5}}]};
 const x={contract:'PRAXIS-local-campaign-v1',id:'trial',observer:A,tick:1,provenance:'a'.repeat(64),providerDigest:'b'.repeat(64),contextDigests:['c'.repeat(64)],programs:[{id:'old',program}],report:{contractVersion:1,committed:false,campaignId:'campaign',objectives:[goal],contexts:[{id:'native'}],candidates:[{candidateId:'old'}],results:[{contextId:'native',candidateId:'old',status:'refused',reason:'native ceiling',workUJ:null,durationS:null,objectives:[]}]}};
 const a=learnSynergia(null,A,x,1),h={observer:A,rows:['b','c','d'].map(s=>aff(A,2,s,'access','reach','boolean',1,1,1))};
 const geometry={contract:'C20-observed-composition',worldId:'w',physicalRevision:4,rootRole:'b',parts:['b','c','d'].map(role=>({role,shape:{kind:'box',volumeM3:.001},extentM:[.1,.1,.1],relativePositionM:[0,0,0],orientationXYZW:[0,0,0,1],observedMassKg:2})),joints:[],links:[]};
 const opts={experienceId:'trial',candidateId:'old',contextId:'native',geometry,bindings:geometry.parts.map(p=>({role:p.role,bodyId:p.role})),offers:[{id:'swap',observer:A,tick:2,revision:4,nodeId:'join',endpoint:'b',from:'c',to:'d'}]};
 const r=substitutionCandidates(a,h,2,opts)[0];assert.equal(r.proposedConnection.b,'d');assert.equal(r.program,null);assert.equal(r.comparison.constitutiveEquivalence,null);assert.equal(r.originalOutcome,'refused');assert.deepEqual(substitutionCandidates(a,{...h,rows:h.rows.slice(0,2)},2,opts),[]);
});
test('PROPRIOCEPTIO private durable observation, error and delayed retry',()=>{
 const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),()=>[]);s.step();s.capture();
 const row={contract:'GESTUS-local-observation-v1',id:'gesture',scope:'w',observer:A,provenance:'a'.repeat(64),transactionTick:0,observedTick:1,baseRevision:1,finalRevision:2,durationS:.01,workUJ:10,measurements:[{jointId:'j',unit:'rad',target:.1,before:0,after:.05,error:.05,status:'observed'}]};
 s.recordProprioception(A,row);assert.equal(s.proprioceptionReport(A)[0].evaluation[0].status,'closer');assert.deepEqual(s.proprioceptionReport(B),[]);s.step();s.capture();s.recordProprioception(A,{...row,observedTick:2});assert.equal(s.proprioceptionReport(A).length,1);const cp=s.checkpoint(),u=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),()=>[]);assert.deepEqual(u.proprioceptionReport(A),s.proprioceptionReport(A));assert.throws(()=>s.recordProprioception(A,{...row,observedTick:2,measurements:[{...row.measurements[0],error:0}]}));
});

test('PROPRIOCEPTIO motor intention requires fresh coordinate and range; no attribution of disturbance',()=>{
 const sensor=({observer,tick})=>observer===A&&tick===2?[aff(A,2,'j','joint-coordinate','coordinate','rad',.02,.025,.03),aff(A,2,'j','joint-target','coordinate','rad',-.08,0,.08)]:[];
 const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);s.step();s.capture();
 s.recordProprioception(A,{contract:'GESTUS-local-observation-v1',id:'gesture',scope:'w',observer:A,provenance:'a'.repeat(64),transactionTick:1,observedTick:1,baseRevision:1,finalRevision:2,durationS:.01,workUJ:10,measurements:[{jointId:'j',unit:'rad',target:.1,before:0,after:.05,error:.05,status:'observed'}]});
 assert.equal(s.proprioceptiveCorrection(A,'j',policy),null);s.step();s.capture();const q=s.proprioceptiveCorrection(A,'j',policy);assert.ok(q);assert.equal(q.target,.08);assert.equal(q.direction,'positive');assert.equal(q.coordinateChanged,true);assert.equal(q.executionAuthorized,false);assert.equal(s.proprioceptiveCorrection(B,'j',policy),null);assert.equal(s.proprioceptiveCorrection(A,'j',{...policy,willingness:0}),null);
});

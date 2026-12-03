import test from 'node:test';import assert from 'node:assert/strict';
import {seekDemonstration,respondLesson,lessonRequestEvent,lessonAgreement} from '../src/magisterium.mjs';
import {updateImitation,imitationStepEvent} from '../src/imitatio.mjs';import {updatePaideia} from '../src/paideia.mjs';import {explorationAffordanceEvent} from '../src/exploratio.mjs';import {learnSynergia} from '../src/synergia.mjs';import {compositeAlternatives} from '../src/inventio-composita.mjs';
const A='w:human:1',B='w:human:2',phys={energy:90,hydration:90,rest:90,satiety:90},policy={willingness:1,draw:0};
const aff=(observer,tick,subject,operation,parameter,unit,min,nominal,max)=>explorationAffordanceEvent({id:'af-'+subject+'-'+operation,observer,tick,subject,operation,parameter,unit,min,nominal,max});
const presence=(observer,tick,subject,n)=>({id:'presence-'+n,observer,tick,subject,kind:'social-presence',signals:[{name:'performer-id',unit:'native-id',value:n,sigma:0}]});
test('MAGISTERIUM independently willing participants and local witnessed model, no assigned role',()=>{
 const step=observer=>imitationStepEvent({observer,sequence:'model',subject:'place',tick:1,performerId:2,index:0,length:1,modality:'sound',operation:'tone',parameter:'rate',unit:'Hz',value:2});
 const i=updateImitation(null,A,[step(A)],1),j=updateImitation(null,B,[step(B)],1);
 const a=updatePaideia(null,i,{id:A,kind:'human',bornTick:0,ageTicks:1,stage:'juvenile',growth:.5},1);
 const h={observer:A,rows:[presence(A,2,B,2),aff(A,2,'place','tone','rate','Hz',1,2,3)]};
 const q=seekDemonstration(a,i,h,2,'model','place',phys,policy);assert.ok(q);assert.equal(seekDemonstration(a,i,h,2,'model','place',phys,{...policy,controlled:true}),null);
 const k={observer:B,rows:[presence(B,3,A,1),aff(B,3,'place','tone','rate','Hz',1,2,3),lessonRequestEvent(q,B,3)]};
 const r=respondLesson(j,k,3,q,phys,policy);assert.equal(r.status,'accepted');assert.equal(lessonAgreement(q,r).executionAuthorized,false);assert.equal(respondLesson(j,k,3,q,phys,{...policy,willingness:0}).status,'declined');assert.equal(respondLesson(j,{...k,rows:k.rows.slice(0,2)},3,q,phys,policy).status,'declined');
});
test('INVENTIO COMPOSITA bounded variants of a refused native program, no effect forecast',()=>{
 const goal={kind:'joint-present',jointId:'j'},program={version:1,nodes:[{id:'join',kind:'native',command:{kind:'funded-attach-joint',a:'b',b:'c',connectorBodyId:'b',maxForceN:101,maxTorqueNm:5}}]};
 const x={contract:'PRAXIS-local-campaign-v1',id:'trial',observer:A,tick:1,provenance:'a'.repeat(64),providerDigest:'b'.repeat(64),contextDigests:['c'.repeat(64)],programs:[{id:'old',program}],report:{contractVersion:1,committed:false,campaignId:'campaign',objectives:[goal],contexts:[{id:'native'}],candidates:[{candidateId:'old'}],results:[{contextId:'native',candidateId:'old',status:'refused',reason:'native ceiling',workUJ:null,durationS:null,objectives:[]}]}};
 const a=learnSynergia(null,A,x,1),h={observer:A,rows:[...['b','c'].map(s=>aff(A,2,s,'access','reach','boolean',1,1,1)),aff(A,2,'b','maxForceN','maxForceN','N',50,75,90)]},opts={experienceId:'trial',candidateId:'old',contextId:'native'};
 const r=compositeAlternatives(a,h,2,opts);assert.deepEqual(r.map(q=>q.modification.after),[50,75,90]);assert.ok(r.every(q=>q.originalOutcome==='refused'&&!q.executionAuthorized&&q.predictedEffect===null));assert.equal(a.rows[0].programs[0].program.nodes[0].command.maxForceN,101);assert.deepEqual(compositeAlternatives(a,{...h,rows:h.rows.slice(1)},2,opts),[]);
});

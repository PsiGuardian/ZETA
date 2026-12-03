import test from 'node:test';import assert from 'node:assert/strict';
import {appendOrganisationEvent,assertOrganisationHistory,organisationReport,organisationMeasurementEvent,organisationWitness,organisationPatternOffer} from '../src/organisatio.mjs';
import {participationAgreement,contributionExpressionEvent,participationInviteEvent} from '../src/participatio.mjs';import {updateImitation,imitationStepEvent} from '../src/imitatio.mjs';
import {explorationAffordanceEvent} from '../src/exploratio.mjs';
import {PerceptioSession} from '../src/perceptio-session.mjs';import {ZetaGameBridge} from '../src/game-bridge.js';
const A='w:human:1',B='w:human:2',C='w:human:3',D='w:human:4',goal={subject:'target',metric:'mass',unit:'g',direction:'increase',threshold:5};
const phys={energy:90,hydration:90,rest:90,satiety:90},policy={willingness:1,draw:0};
function agreement(tick,actors=[A,B]){
 const p={version:1,id:'participation:invitation:'+actors[0].split(':').at(-1)+':'+tick,proposer:actors[0],tick,subject:'target',earliest:tick+2,latest:tick+6,executionAuthorized:false,contributions:actors.map((actor,k)=>({actor,tick,subject:'target',modality:'movement',operation:'op-'+k,parameter:'rate',unit:'Hz',value:2,earliest:tick+2,latest:tick+6}))};
 return participationAgreement(p,actors.map(observer=>({invitationId:p.id,observer,tick:tick+1,earliest:p.earliest,latest:p.latest,status:'accepted',reason:null})));
}
const event=(observer,actor,sequence,tick,k,sigma=0)=>imitationStepEvent({observer,sequence,subject:'target',tick,performerId:Number(actor.split(':').at(-1)),index:0,length:1,modality:'movement',operation:'op-'+k,parameter:'rate',unit:'Hz',value:2,sigma});
function fixture(){
 const a=agreement(3),roundId=a.proposal.id;let b=appendOrganisationEvent(null,'w',4,{kind:'open',tick:4,agreement:a,edges:[[A,B]],goal,parent:null});
 const add=(tick,kind,fields)=>b=appendOrganisationEvent(b,'w',tick,{kind,tick,roundId,...fields});
 const measure=(tick,phase,value,sigma)=>add(tick,'measure',{phase,event:organisationMeasurementEvent({observer:A,roundId,subject:'target',tick,metric:'mass',unit:'g',value,sigma})});
 const review=(tick,observer)=>add(tick,'review',{reviews:[{invitationId:roundId,observer,tick,status:'compatible',reason:null}]});
 const step=(i,actor,sequence,tick,k)=>{review(tick,actor);i=updateImitation(i,A,[event(A,actor,sequence,tick,k)],tick);add(tick,'completion',{actor,witness:organisationWitness(i,sequence,tick)});return i;};
 measure(4,'before',10,1);let i=step(null,A,'a1',5,0);i=step(i,B,'b1',6,1);measure(7,'after',18,1);
 return {b,i,a,roundId};
}
import {institutionOfferEvents,acquireInstitution,reconstructInstitution,assertInstitutionMemory,institutionContribution,institutionHistory,institutionReport,institutionMaterialEvidence} from '../src/institutio-vivens.mjs';
import {learnPhysicalFabrication} from '../src/physical-fabrication-learning.mjs';
const presence=(observer,sender,tick)=>({id:'present-'+tick,observer,subject:sender,tick,kind:'social-presence',signals:[{name:'performer-id',unit:'native-id',value:Number(sender.split(':').at(-1)),sigma:0}]});
function offerFixture(){const {b,i,roundId}=fixture(),offer=organisationPatternOffer(b,roundId,i,{observer:A,rows:[presence(A,C,8)]},8,C,phys,policy);return {b,offer,roundId};}
import {ruleProposal,ruleEvents,ruleDecision,assertConstitution,appendConstitution,constitutionReport,compareRules} from '../src/constitutio.mjs';
function ruleFixture(){
 const {b,offer}=offerFixture(),events=institutionOfferEvents(offer),id=events[0].id.replace(/:offer$/,''),a=acquireInstitution(null,{observer:C,rows:[...events,presence(C,A,9)]},9,id,phys,policy).memory;
 const h={observer:C,rows:[presence(C,D,10),explorationAffordanceEvent({id:'available',observer:C,tick:10,subject:'target',operation:'op-0',parameter:'rate',unit:'Hz',min:1,nominal:2,max:3})]};
 const assignments=[{actor:C,operation:'op-0'},{actor:D,operation:'op-1'}],q=ruleProposal(a,h,10,id,assignments,[['op-0','op-1']],phys,policy);return {b,a,id,h,assignments,q};
}
function decision(q,observer,policyOverride=policy,alter=false){
 const m=q.members.find(m=>m.actor===observer),packet=ruleEvents(q,observer);
 if(alter)packet.at(-1).signals[0].name='from:wrong';
 return ruleDecision(q,{observer,rows:[...packet,presence(observer,q.proposer,q.tick+1),explorationAffordanceEvent({id:'available',observer,tick:q.tick+1,subject:q.goal.subject,operation:m.operation,parameter:m.parameter,unit:m.unit,min:1,nominal:2,max:3})]},q.tick+1,phys,policyOverride);
}
function adopted(){
 const f=ruleFixture(),{q,a,b}=f;let book=appendConstitution(null,'w',10,{kind:'propose',tick:10,proposal:q,acquisition:a.rows[0],outcomeRound:null},b);
 for(const observer of [C,D])book=appendConstitution(book,'w',11,{kind:'decision',tick:11,ruleId:q.id,decision:decision(q,observer)},b);
 return {...f,book};
}
test('CONSTITUTIO exact dependency consent, independent refusal and durable unanimous adoption',()=>{
 const {q,a,b}=ruleFixture();assert.ok(q);assert.equal(decision(q,D,policy,true),null);
 let book=appendConstitution(null,'w',10,{kind:'propose',tick:10,proposal:q,acquisition:a.rows[0],outcomeRound:null},b);
 book=appendConstitution(book,'w',11,{kind:'decision',tick:11,ruleId:q.id,decision:decision(q,C)},b);assert.equal(constitutionReport(book,b)[0].status,'proposed');
 const rejected=appendConstitution(book,'w',11,{kind:'decision',tick:11,ruleId:q.id,decision:decision(q,D,{...policy,willingness:0})},b);assert.equal(constitutionReport(rejected,b)[0].status,'declined');
 book=appendConstitution(book,'w',11,{kind:'decision',tick:11,ruleId:q.id,decision:decision(q,D)},b);assert.equal(constitutionReport(book,b)[0].status,'adopted');assert.ok(assertConstitution(JSON.parse(JSON.stringify(book)),b));
 const bad=structuredClone(book);bad.events[0].proposal.dependencies.reverse();bad.events[0].proposal.dependencies=[['op-1','op-0']];assert.throws(()=>assertConstitution(bad,b));
});
test('CONSTITUTIO contest suspends new admission; revision has fresh consent, alternative coexistence',()=>{
 const {book:initial,b,a,q,id,assignments}=adopted();let book=appendConstitution(initial,'w',12,{kind:'challenge',tick:12,ruleId:q.id,observer:D,action:'contest'},b);
 assert.equal(constitutionReport(book,b)[0].status,'contested');
 const h={observer:C,rows:[presence(C,D,13),explorationAffordanceEvent({id:'available',observer:C,tick:13,subject:'target',operation:'op-0',parameter:'rate',unit:'Hz',min:1,nominal:2,max:3})]};
 const revised=ruleProposal(a,h,13,id,assignments,[['op-1','op-0']],phys,policy,{parent:q.id});
 book=appendConstitution(book,'w',13,{kind:'propose',tick:13,proposal:revised,acquisition:a.rows[0],outcomeRound:null},b);assert.equal(constitutionReport(book,b)[1].status,'proposed');
 for(const observer of [C,D])book=appendConstitution(book,'w',14,{kind:'decision',tick:14,ruleId:revised.id,decision:decision(revised,observer)},b);
 assert.equal(constitutionReport(book,b)[1].status,'adopted');assert.equal(compareRules(book,b,[q.id,revised.id])[0].measured.length,0);
 book=appendConstitution(book,'w',15,{kind:'challenge',tick:15,ruleId:revised.id,observer:C,action:'withdraw'},b);assert.equal(constitutionReport(book,b)[1].status,'withdrawn');
});
test('CONSTITUTIO binding checks exact round and preserves observed outcomes for revision',()=>{
 const {book:initial,b,q,a,id,assignments}=adopted(),next=agreement(12,[C,D]),roundId=next.proposal.id;
 const wrong=appendOrganisationEvent(b,'w',13,{kind:'open',tick:13,agreement:next,edges:[[D,C]],goal,parent:null});
 assert.throws(()=>appendConstitution(initial,'w',13,{kind:'bind',tick:13,ruleId:q.id,roundId},wrong));
 let rounds=appendOrganisationEvent(b,'w',13,{kind:'open',tick:13,agreement:next,edges:[[C,D]],goal,parent:null}),book=appendConstitution(initial,'w',13,{kind:'bind',tick:13,ruleId:q.id,roundId},rounds);
 const add=(tick,kind,fields)=>rounds=appendOrganisationEvent(rounds,'w',tick,{kind,tick,roundId,...fields});
 const measure=(tick,phase,value)=>add(tick,'measure',{phase,event:organisationMeasurementEvent({observer:C,roundId,subject:'target',tick,metric:'mass',unit:'g',value,sigma:1})});
 measure(13,'before',20);
 let i=null;for(const [actor,k,tick] of [[C,0,14],[D,1,15]]){add(tick,'review',{reviews:[{invitationId:roundId,observer:actor,tick,status:'compatible',reason:null}]});const sequence='round-'+k;i=updateImitation(i,C,[event(C,actor,sequence,tick,k)],tick);add(tick,'completion',{actor,witness:organisationWitness(i,sequence,tick)});}
 measure(16,'after',23);book=appendConstitution(book,'w',16,null,rounds);assert.equal(constitutionReport(book,rounds)[0].rounds[0].outcome.status,'uncertain');
 const h={observer:C,rows:[presence(C,D,17),explorationAffordanceEvent({id:'available',observer:C,tick:17,subject:'target',operation:'op-0',parameter:'rate',unit:'Hz',min:1,nominal:2,max:3})]},revision=ruleProposal(a,h,17,id,assignments,[['op-1','op-0']],phys,policy,{parent:q.id,revisionReason:'observed-outcome'});
 book=appendConstitution(book,'w',17,{kind:'propose',tick:17,proposal:revision,acquisition:a.rows[0],outcomeRound:roundId},rounds);assert.equal(constitutionReport(book,rounds)[1].status,'proposed');
});
test('CONSTITUTIO 64 independent proposed and ratified rules survive history replay without office',()=>{
 const {q,a,b}=ruleFixture();let book=null;
 for(let k=0;k<64;k++){const tick=10+k*3,proposal={...q,id:'constitution:3:'+tick,tick,expiresTick:tick+16};book=appendConstitution(book,'w',tick,{kind:'propose',tick,proposal,acquisition:a.rows[0],outcomeRound:null},b);for(const observer of [C,D])book=appendConstitution(book,'w',tick+1,{kind:'decision',tick:tick+1,ruleId:proposal.id,decision:decision(proposal,observer)},b);}
 assert.equal(constitutionReport(JSON.parse(JSON.stringify(book)),b).length,64);assert.ok(constitutionReport(book,b).every(r=>!r.executionAuthorized));
});

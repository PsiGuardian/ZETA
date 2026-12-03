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
import {localDisagreement,counterCandidates,appendConcordia,concordiaReport,compareConcordia} from '../src/concordia.mjs';
function peerMemory(){const {b,i,roundId}=fixture(),offer=organisationPatternOffer(b,roundId,i,{observer:A,rows:[presence(A,D,8)]},8,D,phys,policy),events=institutionOfferEvents(offer),id=events[0].id.replace(/:offer$/,'');return {id,a:acquireInstitution(null,{observer:D,rows:[...events,presence(D,A,9)]},9,id,phys,policy).memory};}
function received(q,tick=11,max=3){return {observer:D,rows:[...ruleEvents(q,D),presence(D,C,11),explorationAffordanceEvent({id:'available-11',observer:D,tick:11,subject:'target',operation:'op-1',parameter:'rate',unit:'Hz',min:0,nominal:Math.min(1,max),max}),...(tick===11?[]:[explorationAffordanceEvent({id:'available-'+tick,observer:D,tick,subject:'target',operation:'op-1',parameter:'rate',unit:'Hz',min:0,nominal:Math.min(1,max),max})])]};}
test('CONCORDIA local incompatibility and preference require exact received packet',()=>{
 const {q}=ruleFixture(),h=received(q,11,1.5),x=localDisagreement(q,h,11,{dependencies:[['op-1','op-0']]});assert.equal(x.reason,'observed-parameter-incompatibility');assert.deepEqual(x.accessibleInterval,[0,1.5]);assert.equal(x.executionAuthorized,false);
 assert.equal(localDisagreement(q,{...h,rows:h.rows.slice(1)},11),null);assert.throws(()=>localDisagreement(q,h,11,{dependencies:[['op-1','op-0'],['op-0','op-1']]}));
 assert.equal(localDisagreement(q,received(q),11,{dependencies:[['op-1','op-0']]}).reason,'dependency-preference');
});
test('CONCORDIA counter and compromise candidates are locally feasible, new consent independent',()=>{
 const {book:base,b,q}=adopted(),{id,a}=peerMemory(),x=localDisagreement(q,received(q),11,{dependencies:[['op-1','op-0']]});
 let book=appendConcordia(null,base,b,11,{kind:'response',tick:11,response:x});
 const h={observer:D,rows:[presence(D,C,12),explorationAffordanceEvent({id:'current',observer:D,tick:12,subject:'target',operation:'op-1',parameter:'rate',unit:'Hz',min:0,nominal:1,max:1.5})]};
 const candidates=counterCandidates(q,x,a,h,12,id,phys,policy);assert.ok(candidates.length>=2);assert.ok(candidates.every(c=>c.ownValue===1.5&&!c.executionAuthorized));assert.ok(candidates.some(c=>c.proposal.dependencies.length===0));assert.equal(counterCandidates(q,x,a,h,12,id,phys,{...policy,willingness:0}).length,0);
 const candidate=candidates.find(c=>c.satisfiesPreference),p=candidate.proposal;let constitution=appendConstitution(base,'w',12,{kind:'propose',tick:12,proposal:p,acquisition:a.rows[0],outcomeRound:null},b);
 book=appendConcordia(book,constitution,b,12,{kind:'counter',tick:12,sourceRule:q.id,ruleId:p.id,observer:D,objectionTick:11,inputs:{memory:a,history:h,acquisition:id,physiology:phys,policy},candidate});
 let report=concordiaReport(book,constitution,b);assert.equal(report[1].ratification,'proposed');assert.equal(report[1].parent.sourceRule,q.id);
 const tampered=structuredClone(book);tampered.events[1].candidate.ownValue=3;assert.throws(()=>concordiaReport(tampered,constitution,b));
 for(const observer of [C,D])constitution=appendConstitution(constitution,'w',13,{kind:'decision',tick:13,ruleId:p.id,decision:decision(p,observer)},b);
 book=appendConcordia(book,constitution,b,13);report=concordiaReport(JSON.parse(JSON.stringify(book)),constitution,b);assert.equal(report[0].ratification,'adopted');assert.equal(report[1].ratification,'adopted');assert.equal(compareConcordia(book,constitution,b,[q.id,p.id])[1].measured.length,0);
});
test('CONCORDIA voluntary exit is terminal for that negotiation, not a coerced vote',()=>{
 const {book:constitution,b,q}=adopted(),x=localDisagreement(q,received(q),11,{action:'leave'});let book=appendConcordia(null,constitution,b,11,{kind:'response',tick:11,response:x});
 assert.deepEqual(concordiaReport(book,constitution,b)[0].left,[D]);assert.equal(concordiaReport(book,constitution,b)[0].ratification,'adopted');
 const again=localDisagreement(q,received(q,12),12);assert.throws(()=>appendConcordia(book,constitution,b,12,{kind:'response',tick:12,response:again}));
});

test('CONCORDIA session refusal, counteroffer after restore, fresh ratification and voluntary exit',()=>{
 const {b,i,roundId}=fixture(),offers=new Map(),packets=new Map();
 for(const recipient of [C,D]){const offer=organisationPatternOffer(b,roundId,i,{observer:A,rows:[presence(A,recipient,8)]},8,recipient,phys,policy);offers.set(recipient,institutionOfferEvents(offer));}
 const sensor=({observer,tick})=>{
  if(![C,D].includes(observer))return [];
  const own=observer===C?'op-0':'op-1',other=observer===C?D:C,max=observer===D&&tick>=11?1.5:3;
  const rows=[presence(observer,other,tick),explorationAffordanceEvent({id:'available-'+tick,observer,tick,subject:'target',operation:own,parameter:'rate',unit:'Hz',min:0,nominal:1,max})];
  if(tick===9)rows.push(...offers.get(observer),{...presence(observer,A,tick),id:'source-present'});
  if(packets.has(tick))rows.push(...packets.get(tick).get(observer));
  return rows;
 };
 let s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);
 const step=()=>{s.step();s.capture();};s.capture();for(let k=0;k<9;k++)step();const acquisition='institution:1:8';
 for(const observer of [C,D])assert.ok(s.acquireInstitution(observer,acquisition,policy));step();
 let constitution=s.constitutionAdvance(null,b,{kind:'propose',observer:C,acquisition,assignments:[{actor:C,operation:'op-0'},{actor:D,operation:'op-1'}],dependencies:[['op-0','op-1']],policy});
 const original=constitutionReport(constitution,b)[0].id,transport=(sender,id,tick)=>packets.set(tick,new Map([C,D].map(recipient=>[recipient,s.constitutionOffer(sender,constitution,b,id,recipient)])));
 transport(C,original,11);step();
 for(const observer of [C,D])constitution=s.constitutionAdvance(constitution,b,{kind:'decision',observer,ruleId:original,policy});
 assert.equal(constitutionReport(constitution,b)[0].status,'declined');
 let book=s.concordiaRespond(null,constitution,b,D,original,{dependencies:[['op-1','op-0']]});assert.equal(concordiaReport(book,constitution,b)[0].responses[0].reason,'observed-parameter-incompatibility');
 s=PerceptioSession.restore(s.checkpoint(),x=>ZetaGameBridge.restore(x),sensor);book=JSON.parse(JSON.stringify(book));step();
 const candidates=s.concordiaCandidates(book,constitution,b,D,original,11,acquisition,policy),selected=candidates.findIndex(c=>c.satisfiesPreference);assert.ok(selected>=0);
 const next=s.concordiaCounter(book,constitution,b,D,original,11,acquisition,policy,selected);book=next.concordia;constitution=next.constitution;
 const counter=constitutionReport(constitution,b)[1].id;assert.equal(constitutionReport(constitution,b)[1].status,'proposed');transport(D,counter,13);step();
 for(const observer of [C,D])constitution=s.constitutionAdvance(constitution,b,{kind:'decision',observer,ruleId:counter,policy});
 book=appendConcordia(book,constitution,b,13);assert.equal(concordiaReport(book,constitution,b)[1].ratification,'adopted');step();
 book=s.concordiaRespond(book,constitution,b,C,counter,{action:'leave'});assert.deepEqual(concordiaReport(book,constitution,b)[1].left,[C]);assert.equal(concordiaReport(book,constitution,b)[1].ratification,'adopted');
 constitution=s.constitutionAdvance(constitution,b,{kind:'withdraw',observer:C,ruleId:counter});assert.equal(concordiaReport(book,constitution,b)[1].ratification,'withdrawn');assert.deepEqual(s.institutionMemory(B),[]);
});

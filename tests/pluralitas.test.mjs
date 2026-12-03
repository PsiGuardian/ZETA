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
import {pluralityReport,divergenceReport,affiliationExpression,appendPlurality,interinstitutionalReport} from '../src/pluralitas.mjs';
function alternatives(){
 const {book:base,b,q}=adopted(),{id,a}=peerMemory(),x=localDisagreement(q,received(q),11,{dependencies:[['op-1','op-0']]});
 let dialogue=appendConcordia(null,base,b,11,{kind:'response',tick:11,response:x});
 const h={observer:D,rows:[presence(D,C,12),explorationAffordanceEvent({id:'current',observer:D,tick:12,subject:'target',operation:'op-1',parameter:'rate',unit:'Hz',min:0,nominal:1,max:3})]};
 const candidate=counterCandidates(q,x,a,h,12,id,phys,policy).find(c=>c.satisfiesPreference),p=candidate.proposal;
 let c=appendConstitution(base,'w',12,{kind:'propose',tick:12,proposal:p,acquisition:a.rows[0],outcomeRound:null},b);
 dialogue=appendConcordia(dialogue,c,b,12,{kind:'counter',tick:12,sourceRule:q.id,ruleId:p.id,observer:D,objectionTick:11,inputs:{memory:a,history:h,acquisition:id,physiology:phys,policy},candidate});
 for(const observer of [C,D])c=appendConstitution(c,'w',13,{kind:'decision',tick:13,ruleId:p.id,decision:decision(p,observer)},b);
 dialogue=appendConcordia(dialogue,c,b,13);return {b,c,q,p,dialogue};
}
test('PLURALITAS derives overlapping voluntary affiliations and persistent divergence, no authority',()=>{
 const {b,c,q,p,dialogue}=alternatives(),r=pluralityReport(c,b,16,{live:[C,D]});
 assert.equal(r.institutions.filter(x=>x.available).length,2);assert.ok(r.affiliations.every(x=>x.simultaneous&&x.ruleIds.length===2));
 const d=divergenceReport(c,b,dialogue,16,[q.id,p.id]);assert.deepEqual(d.intervals,[{start:13,end:16}]);assert.equal(d.persistent,true);assert.equal(d.directCounteroffer,true);assert.equal(d.executionAuthorized,false);
 const withdrawn=appendConstitution(c,'w',17,{kind:'challenge',tick:17,ruleId:q.id,observer:C,action:'withdraw'},b);
 assert.equal(pluralityReport(withdrawn,b,17,{live:[C,D]}).affiliations[0].ruleIds.length,1);assert.equal(divergenceReport(withdrawn,b,dialogue,17,[q.id,p.id]).coexistingNow,false);
 const absent=pluralityReport(c,b,16,{live:[C]});assert.ok(absent.institutions.every(x=>x.available===false));assert.equal(absent.affiliations.length,1);
});
function expression(q,observer,tick,roundId){const h={observer,rows:[...ruleEvents(q,observer),presence(observer,q.proposer,q.tick+1),explorationAffordanceEvent({id:'aff',observer,tick:q.tick+1,subject:'target',operation:q.members.find(m=>m.actor===observer).operation,parameter:'rate',unit:'Hz',min:0,nominal:2,max:3})]};return affiliationExpression(q,h,tick,roundId,phys,policy);}
test('PLURALITAS cross-rule fresh round, affiliation claims are replayed and do not reserve resources',()=>{
 const {b,c,q,p}=alternatives(),a=agreement(14,[C,D]),roundId=a.proposal.id,rounds=appendOrganisationEvent(b,'w',15,{kind:'open',tick:15,agreement:a,edges:[],goal,parent:null});
 const expressions=[expression(q,C,15,roundId),expression(p,D,15,roundId)],link={tick:15,roundId,expressions};
 let book=appendPlurality(null,c,rounds,15,link),r=interinstitutionalReport(JSON.parse(JSON.stringify(book)),c,rounds)[0];assert.equal(r.resourceReservation,null);assert.equal(r.outcome,null);assert.equal(r.executionAuthorized,false);
 assert.throws(()=>appendPlurality(null,c,rounds,15,{...link,expressions:[expressions[0],expression(q,D,15,roundId)]}));
 const bad=structuredClone(book);bad.links[0].expressions[1].event.signals[0].name='rule:'+q.id;assert.throws(()=>interinstitutionalReport(bad,c,rounds));
 const withdrawn=appendConstitution(c,'w',16,{kind:'challenge',tick:16,ruleId:q.id,observer:C,action:'withdraw'},rounds);book=appendPlurality(book,withdrawn,rounds,16);assert.equal(interinstitutionalReport(book,withdrawn,rounds)[0].status,'active');
});
test('PLURALITAS sparse historical duration and expiry; no simultaneous membership inferred from expired rules',()=>{
 const {b,c,q,p,dialogue}=alternatives(),r=divergenceReport(c,b,dialogue,1000,[q.id,p.id]);assert.deepEqual(r.intervals,[{start:13,end:26}]);assert.equal(r.longestTicks,14);assert.equal(r.coexistingNow,false);assert.deepEqual(pluralityReport(c,b,1000).affiliations,[]);
});

test('PLURALITAS session independently ratifies alternatives and opens measured cross-rule activity after restore',()=>{
 const {b,i,roundId:sourceId}=fixture(),offers=new Map(),packets=new Map(),affiliations=new Map();
 for(const recipient of [C,D])offers.set(recipient,institutionOfferEvents(organisationPatternOffer(b,sourceId,i,{observer:A,rows:[presence(A,recipient,8)]},8,recipient,phys,policy)));
 const agreement2=agreement(14,[C,D]),roundId=agreement2.proposal.id;
 const sensor=({observer,tick})=>{
  if(![C,D].includes(observer))return [];
  const own=agreement2.proposal.contributions.find(c=>c.actor===observer),other=observer===C?D:C;
  const rows=[presence(observer,other,tick),explorationAffordanceEvent({id:'available-'+tick,observer,tick,subject:'target',operation:own.operation,parameter:'rate',unit:'Hz',min:0,nominal:2,max:3})];
  if(tick===9)rows.push(...offers.get(observer),{...presence(observer,A,tick),id:'source-present'});
  if(packets.has(tick))rows.push(...packets.get(tick).get(observer));
  if(tick===14)rows.push(contributionExpressionEvent(own,observer));
  if(tick===15){rows.push(participationInviteEvent(agreement2.proposal,observer,tick));if(affiliations.has(observer))rows.push(affiliations.get(observer));}
  if(observer===C&&tick===15)rows.push(organisationMeasurementEvent({observer,roundId,subject:'target',tick,metric:'mass',unit:'g',value:20,sigma:1}));
  if(observer===C&&tick===16)rows.push(event(C,C,'inter-c',tick,0));
  if(observer===C&&tick===17)rows.push(event(C,D,'inter-d',tick,1));
  if(observer===C&&tick===18)rows.push(organisationMeasurementEvent({observer,roundId,subject:'target',tick,metric:'mass',unit:'g',value:29,sigma:1}));
  return rows;
 };
 let s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);
 const step=()=>{s.step();s.capture();};s.capture();for(let k=0;k<9;k++)step();
 const acquisition='institution:1:8',assignments=[{actor:C,operation:'op-0'},{actor:D,operation:'op-1'}];
 for(const observer of [C,D])assert.ok(s.acquireInstitution(observer,acquisition,policy));
 step();
 let c=s.constitutionAdvance(null,b,{kind:'propose',observer:C,acquisition,assignments,dependencies:[['op-0','op-1']],policy});
 const q=constitutionReport(c,b)[0].proposal,transport=(sender,id,tick)=>packets.set(tick,new Map([C,D].map(recipient=>[recipient,s.constitutionOffer(sender,c,b,id,recipient)])));
 transport(C,q.id,11);step();for(const observer of [C,D])c=s.constitutionAdvance(c,b,{kind:'decision',observer,ruleId:q.id,policy});
 step();c=s.constitutionAdvance(c,b,{kind:'propose',observer:D,acquisition,assignments,dependencies:[['op-1','op-0']],policy});
 const p=constitutionReport(c,b)[1].proposal;transport(D,p.id,13);step();for(const observer of [C,D])c=s.constitutionAdvance(c,b,{kind:'decision',observer,ruleId:p.id,policy});
 assert.ok(s.pluralityReport(c,b).affiliations.filter(x=>[C,D].includes(x.actor)).every(x=>x.simultaneous));
 s=PerceptioSession.restore(s.checkpoint(),x=>ZetaGameBridge.restore(x),sensor);step();
 for(const [observer,rule] of [[C,q],[D,p]])affiliations.set(observer,expression(rule,observer,15,roundId).event);
 step();
 const request={kind:'open',agreement:agreement2,edges:[],goal,consentPolicies:[C,D].map(observer=>({observer,options:policy}))},expressions=[{observer:C,ruleId:q.id,policy},{observer:D,ruleId:p.id,policy}];
 assert.throws(()=>s.pluralityOpen(null,c,b,request,[expressions[0],{...expressions[1],ruleId:q.id}]));
 assert.throws(()=>s.pluralityOpen(null,c,b,request,[expressions[0],{...expressions[1],policy:{...policy,willingness:0}}]));
 const opened=s.pluralityOpen(null,c,b,request,expressions);let rounds=opened.organisations,book=opened.plurality;
 const measure=phase=>s.organisationAdvance(rounds,{kind:'measure',roundId,observer:C,phase,eventId:'organisation:'+roundId+':'+s.publicView().tick});
 rounds=measure('before');
 for(const [actor,sequence] of [[C,'inter-c'],[D,'inter-d']]){step();rounds=s.organisationAdvance(rounds,{kind:'review',roundId,participants:[{observer:actor,options:policy}]});rounds=s.organisationAdvance(rounds,{kind:'completion',roundId,actor,observer:C,sequence});}
 step();rounds=measure('after');book=appendPlurality(book,c,rounds,18);
 const r=interinstitutionalReport(JSON.parse(JSON.stringify(book)),c,rounds)[0];assert.equal(r.outcome.status,'effective');assert.deepEqual(r.outcome.interval,[7,11]);assert.equal(r.resourceReservation,null);assert.equal(r.collectiveAuthority,null);
 c=s.constitutionAdvance(c,rounds,{kind:'withdraw',observer:C,ruleId:q.id});assert.deepEqual(s.pluralityReport(c,rounds).affiliations.find(x=>x.actor===C).ruleIds,[p.id]);assert.equal(interinstitutionalReport(book,c,rounds)[0].outcome.status,'effective');
});

test('PLURALITAS distinct participant sets overlap without exclusivity or delegated consent',()=>{
 const E='w:human:5',{book:base,b,q}=adopted(),{id,a}=peerMemory();
 const h={observer:D,rows:[presence(D,E,12),explorationAffordanceEvent({id:'available',observer:D,tick:12,subject:'target',operation:'op-1',parameter:'rate',unit:'Hz',min:0,nominal:2,max:3})]};
 const p=ruleProposal(a,h,12,id,[{actor:E,operation:'op-0'},{actor:D,operation:'op-1'}],[['op-1','op-0']],phys,policy);assert.ok(p);
 let c=appendConstitution(base,'w',12,{kind:'propose',tick:12,proposal:p,acquisition:a.rows[0],outcomeRound:null},b);
 for(const observer of [D,E])c=appendConstitution(c,'w',13,{kind:'decision',tick:13,ruleId:p.id,decision:decision(p,observer)},b);
 const r=pluralityReport(c,b,15,{live:[C,D,E]});
 assert.deepEqual(r.affiliations.map(x=>[x.actor,x.ruleIds]),[[C,[q.id]],[D,[q.id,p.id]],[E,[p.id]]]);
 assert.equal(divergenceReport(c,b,null,15,[q.id,p.id]).persistent,true);
 const next=agreement(14,[C,E]),roundId=next.proposal.id,rounds=appendOrganisationEvent(b,'w',15,{kind:'open',tick:15,agreement:next,edges:[],goal,parent:null});
 const expressions=[expression(q,C,15,roundId),expression(p,E,15,roundId)];
 const link={tick:15,roundId,expressions},book=appendPlurality(null,c,rounds,15,link);
 assert.equal(interinstitutionalReport(book,c,rounds)[0].affiliations.length,2);
 assert.throws(()=>expression(p,C,15,roundId));
 c=appendConstitution(c,'w',16,{kind:'challenge',tick:16,ruleId:q.id,observer:D,action:'withdraw'},rounds);
 assert.deepEqual(pluralityReport(c,rounds,16,{live:[C,D,E]}).affiliations.map(x=>[x.actor,x.ruleIds]),[[D,[p.id]],[E,[p.id]]]);
 assert.equal(interinstitutionalReport(appendPlurality(book,c,rounds,16),c,rounds)[0].resourceReservation,null);
});

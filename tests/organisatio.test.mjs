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
test('ORGANISATIO durable local evidence, chronological consent, measured collective result, no causal credit',()=>{
 const {b,i,roundId}=fixture(),r=organisationReport(JSON.parse(JSON.stringify(b)))[0];assert.equal(r.status,'observed-result');assert.deepEqual(r.outcome.interval,[6,10]);assert.equal(r.outcome.status,'effective');assert.ok(r.contributions.every(c=>c.observation&&c.individualMaterialEffect===null));
 const tampered=structuredClone(b);tampered.events=tampered.events.filter(e=>!(e.kind==='review'&&e.tick===6));assert.throws(()=>assertOrganisationHistory(tampered));
 const h={observer:A,rows:[{observer:A,tick:8,subject:C,kind:'social-presence',signals:[{name:'performer-id',unit:'native-id',value:3,sigma:0}]}]};
 const offer=organisationPatternOffer(b,roundId,i,h,8,C,phys,policy);assert.deepEqual(offer.dependencies,[['op-0','op-1']]);assert.ok(offer.activities.every(x=>!('actor' in x)));assert.equal(offer.executionAuthorized,false);assert.equal(organisationPatternOffer(b,roundId,i,h,8,C,phys,{...policy,willingness:0}),null);
});
test('ORGANISATIO interrupted and reorganised with entirely new participants, no inherited completion or consent',()=>{
 const {b,roundId}=fixture(),a=agreement(8,[B,C]),id=a.proposal.id;
 let book=appendOrganisationEvent(b,'w',9,{kind:'open',tick:9,agreement:a,edges:[[B,C]],goal,parent:roundId});
 book=appendOrganisationEvent(book,'w',10,{kind:'unavailable',tick:10,roundId:id,actor:B});
 const next=agreement(11,[C,D]);book=appendOrganisationEvent(book,'w',12,{kind:'open',tick:12,agreement:next,edges:[[C,D]],goal,parent:id});
 const rows=organisationReport(book);assert.equal(rows.length,3);assert.equal(rows[1].status,'interrupted');assert.equal(rows[2].status,'active');assert.ok(rows[2].contributions.every(x=>x.observation===null));assert.equal(rows[2].outcome,null);assert.equal(rows[0].outcome.status,'effective');
 const bad=structuredClone(book);bad.events.at(-1).agreement.responses.pop();assert.throws(()=>assertOrganisationHistory(bad));assert.ok(assertOrganisationHistory(JSON.parse(JSON.stringify(book))));
});
test('ORGANISATIO native session checks local invitations, independent responses, completion and measurement after restore',()=>{
 const a=agreement(0),id=a.proposal.id,make=()=>new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}});
 const sensor=({observer,tick})=>{
  if(![A,B].includes(observer))return [];
  const c=a.proposal.contributions.find(x=>x.actor===observer),other=observer===A?B:A,rows=[];
  rows.push(explorationAffordanceEvent({id:'af-'+tick,observer,tick,subject:'target',operation:c.operation,parameter:'rate',unit:'Hz',min:1,nominal:2,max:3}));
  rows.push({id:'presence-'+tick,observer,tick,subject:other,kind:'social-presence',signals:[{name:'performer-id',unit:'native-id',value:Number(other.split(':').at(-1)),sigma:0}]});
  if(tick===0)rows.push(contributionExpressionEvent(c,observer));
  if(tick===1)rows.push(participationInviteEvent(a.proposal,observer,tick));
  if(observer===A&&tick===1)rows.push(organisationMeasurementEvent({observer,roundId:id,subject:'target',tick,metric:'mass',unit:'g',value:10,sigma:1}));
  if(observer===A&&tick===2)rows.push(event(A,A,'native-a',tick,0));
  if(observer===A&&tick===3)rows.push(event(A,B,'native-b',tick,1));
  if(observer===A&&tick===4)rows.push(organisationMeasurementEvent({observer,roundId:id,subject:'target',tick,metric:'mass',unit:'g',value:18,sigma:1}));
  return rows;
 };
 let s=new PerceptioSession(make(),sensor);s.capture();s.step();s.capture();
 const open={kind:'open',agreement:a,edges:[[A,B]],goal,consentPolicies:[A,B].map(observer=>({observer,options:policy}))};
 assert.throws(()=>s.organisationAdvance(null,{...open,consentPolicies:[{observer:A,options:policy},{observer:B,options:{...policy,willingness:0}}]}));
 const altered=structuredClone(a);altered.proposal.contributions[0].value=3;
 assert.throws(()=>s.organisationAdvance(null,{...open,agreement:altered}));
 let book=s.organisationAdvance(null,open);
 assert.throws(()=>s.organisationAdvance(book,{kind:'measure',roundId:id,observer:B,eventId:'missing',phase:'before'}));
 book=s.organisationAdvance(book,{kind:'measure',roundId:id,observer:A,eventId:'organisation:'+id+':1',phase:'before'});
 s=PerceptioSession.restore(s.checkpoint(),x=>ZetaGameBridge.restore(x),sensor);s.step();s.capture();book=s.organisationAdvance(JSON.parse(JSON.stringify(book)));
 assert.throws(()=>s.organisationAdvance(book,{kind:'unavailable',roundId:id,actor:A}));
 assert.throws(()=>s.organisationAdvance(book,{kind:'completion',roundId:id,actor:A,observer:A,sequence:'native-a'}));
 book=s.organisationAdvance(book,{kind:'review',roundId:id,participants:[{observer:A,options:policy}]});
 book=s.organisationAdvance(book,{kind:'completion',roundId:id,actor:A,observer:A,sequence:'native-a'});
 s.step();s.capture();book=s.organisationAdvance(book,{kind:'review',roundId:id,participants:[{observer:B,options:policy}]});
 book=s.organisationAdvance(book,{kind:'completion',roundId:id,actor:B,observer:A,sequence:'native-b'});
 s.step();s.capture();book=s.organisationAdvance(book,{kind:'measure',roundId:id,observer:A,eventId:'organisation:'+id+':4',phase:'after'});
 assert.equal(organisationReport(book)[0].outcome.status,'effective');assert.deepEqual(organisationReport(book)[0].outcome.interval,[6,10]);
});
test('ORGANISATIO closes unmeasured complete round without inventing success',()=>{
 const {b,roundId}=fixture(),partial=structuredClone(b);partial.events.pop();partial.tick=6;
 const closed=appendOrganisationEvent(partial,'w',10,{kind:'close-unmeasured',tick:10,roundId});
 assert.equal(organisationReport(closed)[0].status,'interrupted');assert.equal(organisationReport(closed)[0].outcome,null);assert.equal(organisationReport(closed)[0].interruption.reason,'measurement-window-closed');
});
test('ORGANISATIO multi-round endurance, independent fresh agreements and historical survival',()=>{
 let b=null,parent=null;
 for(let k=0;k<64;k++){const tick=k*8,a=agreement(tick,k%2?[C,D]:[A,B]);b=appendOrganisationEvent(b,'w',tick+1,{kind:'open',tick:tick+1,agreement:a,edges:[],goal,parent});parent=a.proposal.id;b=appendOrganisationEvent(b,'w',tick+2,{kind:'unavailable',tick:tick+2,roundId:parent,actor:a.proposal.proposer});}
 const rows=organisationReport(JSON.parse(JSON.stringify(b)));assert.equal(rows.length,64);assert.ok(rows.every(r=>r.status==='interrupted'&&r.outcome===null&&r.contributions.every(c=>!c.observation)));assert.equal(rows.at(-1).parent,rows.at(-2).id);
});

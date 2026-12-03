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
test('INSTITUTIO private complete delivery, refusal and current adaptation, graph cycle refused',()=>{
 const {offer}=offerFixture(),rows=institutionOfferEvents(offer),id=rows[0].id.replace(/:offer$/,''),h={observer:C,rows:[...rows,presence(C,A,9)]};
 assert.equal(acquireInstitution(null,h,9,id,phys,{...policy,willingness:0}).acquisition,null);
 assert.throws(()=>acquireInstitution(null,{...h,rows:h.rows.slice(1)},9,id,phys,policy));
 const out=acquireInstitution(null,h,9,id,phys,policy);assert.ok(out.acquisition);assert.ok(assertInstitutionMemory(JSON.parse(JSON.stringify(out.memory)),C,9));
 const now={observer:C,rows:[explorationAffordanceEvent({id:'new',observer:C,tick:10,subject:'target',operation:'op-0',parameter:'rate',unit:'Hz',min:0,nominal:1,max:1.5})]};
 const q=reconstructInstitution(out.memory,now,10,id,'op-0',phys,policy,{dependencies:[['op-1','op-0']]});assert.equal(q.contribution.value,1.5);const expression=institutionContribution(out.memory,now,10,id,'op-0',{earliest:12,latest:14},phys,policy);assert.equal(expression.expression.actor,C);assert.equal(expression.expression.value,1.5);assert.equal(expression.executionAuthorized,false);assert.equal(q.modified,true);assert.equal(q.executionAuthorized,false);assert.deepEqual(q.layers,[['op-1'],['op-0']]);assert.throws(()=>reconstructInstitution(out.memory,now,10,id,'op-0',phys,policy,{dependencies:[['op-1','op-0'],['op-0','op-1']]}));
 assert.equal(reconstructInstitution(out.memory,{observer:C,rows:[]},10,id,'op-0',phys,policy),null);
});
test('INSTITUTIO native session acquires only recipient packet, persists without inheriting skills',()=>{
 const {offer}=offerFixture(),rows=institutionOfferEvents(offer),id=rows[0].id.replace(/:offer$/,'');
 const sensor=({observer,tick})=>observer===C&&tick===9?[...rows,presence(C,A,9)]:observer===C&&tick===10?[explorationAffordanceEvent({id:'new',observer:C,tick,subject:'target',operation:'op-0',parameter:'rate',unit:'Hz',min:1,nominal:2,max:3})]:[];
 let s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);
 for(let k=0;k<9;k++){s.step();s.capture();}assert.equal(s.acquireInstitution(C,id,{...policy,willingness:0}),null);assert.ok(s.acquireInstitution(C,id,policy));assert.deepEqual(s.institutionMemory(B),[]);s=PerceptioSession.restore(s.checkpoint(),x=>ZetaGameBridge.restore(x),sensor);s.step();s.capture();assert.equal(s.institutionMemory(C).length,1);assert.ok(s.reconstructInstitution(C,id,'op-0',policy));assert.equal(s.reconstructInstitution(C,id,'op-1',policy),null);assert.deepEqual(s.institutionMemory(B),[]);
});
test('INSTITUTIO historical link survives replacement, alternative graph and no inherited results',()=>{
 const {b,offer,roundId}=offerFixture(),events=institutionOfferEvents(offer),id=events[0].id.replace(/:offer$/,''),a=acquireInstitution(null,{observer:C,rows:[...events,presence(C,A,9)]},9,id,phys,policy).acquisition;
 const next=agreement(10,[C,D]),book=appendOrganisationEvent(b,'w',11,{kind:'open',tick:11,agreement:next,edges:[[D,C]],goal,parent:null});
 const hist=institutionHistory(null,book,11,[{roundId:next.proposal.id,acquisition:a}]),report=institutionReport(JSON.parse(JSON.stringify(hist)),book);
 assert.equal(report.rounds[1].source,roundId);assert.equal(report.rounds[1].changed,true);assert.equal(report.rounds[1].depth,1);assert.equal(report.rounds[1].outcome,null);assert.throws(()=>institutionHistory(hist,book,11,[{roundId:next.proposal.id,acquisition:a}]));
});
test('INSTITUTIO matching physical receipt only, conservation and absence of causal attribution',()=>{
 const {b,roundId}=fixture(),x={contract:'FABRICATIO-physical-observation-v1',id:'native',observer:A,scope:'w',transactionTick:6,provenance:'a'.repeat(64),sourceProvenance:null,baseRevision:0,finalRevision:1,status:'committed',workUJ:10,reason:null,operations:['materialize-solid-stock'],resources:[{slotId:'stock',massG:8}],changes:[{slotId:'target',beforeMassG:10,afterMassG:18},{slotId:'stock',beforeMassG:8,afterMassG:0}]};
 const a=learnPhysicalFabrication(null,A,x,7),r=institutionMaterialEvidence(b,roundId,a,7,'native');assert.equal(r.afterMassG,18);assert.equal(r.collectiveCausality,null);assert.equal(institutionMaterialEvidence(b,roundId,a,7,'unknown'),null);
 const other=learnPhysicalFabrication(null,A,{...x,changes:[{slotId:'target',beforeMassG:10,afterMassG:14},{slotId:'stock',beforeMassG:8,afterMassG:4}]},7);assert.equal(institutionMaterialEvidence(b,roundId,other,7,'native'),null);
});

test('INSTITUTIO actual session offer transport, local reconstruction and fresh agreement with revised dependencies',()=>{
 const first=agreement(0),firstId=first.proposal.id,second=agreement(7,[C,D]),secondId=second.proposal.id;
 const active=[A,B,C,D],offers=new Map();
 const sensor=({observer,tick})=>{
  if(!active.includes(observer))return [];
  const rows=[],round=tick<=4?first:second,actors=round.proposal.contributions.map(x=>x.actor),own=round.proposal.contributions.find(x=>x.actor===observer);
  if(own){rows.push(explorationAffordanceEvent({id:'af-'+tick,observer,tick,subject:'target',operation:own.operation,parameter:'rate',unit:'Hz',min:1,nominal:2,max:3}));rows.push(presence(observer,actors.find(a=>a!==observer),tick));}
  if(tick===0&&own)rows.push(contributionExpressionEvent(own,observer));
  if(tick===1&&own)rows.push(participationInviteEvent(first.proposal,observer,tick));
  if(observer===A&&tick===1)rows.push(organisationMeasurementEvent({observer,roundId:firstId,subject:'target',tick,metric:'mass',unit:'g',value:10,sigma:1}));
  if(observer===A&&tick===2)rows.push(event(A,A,'first-a',tick,0));
  if(observer===A&&tick===3)rows.push(event(A,B,'first-b',tick,1));
  if(observer===A&&tick===4)rows.push(organisationMeasurementEvent({observer,roundId:firstId,subject:'target',tick,metric:'mass',unit:'g',value:18,sigma:1}));
  if(observer===A&&tick===5)rows.push({...presence(A,C,tick),id:'presence-c-'+tick},{...presence(A,D,tick),id:'presence-d-'+tick});
  if(tick===6&&offers.has(observer))rows.push(...offers.get(observer).events,{...presence(observer,A,tick),id:'presence-sender-'+tick});
  if(tick===7&&own)rows.push(contributionExpressionEvent(own,observer));
  if(tick===8&&own)rows.push(participationInviteEvent(second.proposal,observer,tick));
  if(observer===C&&tick===8)rows.push(organisationMeasurementEvent({observer,roundId:secondId,subject:'target',tick,metric:'mass',unit:'g',value:20,sigma:1}));
  if(observer===C&&tick===9)rows.push(event(C,D,'second-d',tick,1));
  if(observer===C&&tick===10)rows.push(event(C,C,'second-c',tick,0));
  if(observer===C&&tick===11)rows.push(organisationMeasurementEvent({observer,roundId:secondId,subject:'target',tick,metric:'mass',unit:'g',value:29,sigma:1}));
  return rows;
 };
 let s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);
 const step=()=>{s.step();s.capture();},open=(agreement,edges)=>({kind:'open',agreement,edges,goal,consentPolicies:agreement.proposal.contributions.map(c=>({observer:c.actor,options:policy}))});
 const measure=(book,roundId,observer,phase)=>s.organisationAdvance(book,{kind:'measure',roundId,observer,phase,eventId:'organisation:'+roundId+':'+s.publicView().tick});
 const perform=(book,roundId,actor,observer,sequence)=>{book=s.organisationAdvance(book,{kind:'review',roundId,participants:[{observer:actor,options:policy}]});return s.organisationAdvance(book,{kind:'completion',roundId,actor,observer,sequence});};
 s.capture();step();let book=s.organisationAdvance(null,open(first,[[A,B]]));book=measure(book,firstId,A,'before');
 step();book=perform(book,firstId,A,A,'first-a');step();book=perform(book,firstId,B,A,'first-b');step();book=measure(book,firstId,A,'after');
 step();for(const recipient of [C,D]){const p=s.institutionOffer(A,book,firstId,recipient,policy);assert.ok(p);offers.set(recipient,p);}
 step();const id='institution:1:5';for(const observer of [C,D])assert.ok(s.acquireInstitution(observer,id,policy));assert.deepEqual(s.institutionMemory(B),[]);
 s=PerceptioSession.restore(s.checkpoint(),x=>ZetaGameBridge.restore(x),sensor);step();
 for(const observer of [C,D]){const c=second.proposal.contributions.find(x=>x.actor===observer),q=s.institutionContribution(observer,id,c.operation,{earliest:c.earliest,latest:c.latest},policy,{dependencies:[['op-1','op-0']]});assert.ok(q);assert.deepEqual(q.expression,c);assert.equal(q.hypothesis.modified,true);}
 step();book=s.organisationAdvance(book,open(second,[[D,C]]));book=measure(book,secondId,C,'before');
 let history=s.institutionHistory(null,book,[{roundId:secondId,observer:C,id}]);assert.equal(institutionReport(history,book).rounds[1].changed,true);
 step();book=perform(book,secondId,D,C,'second-d');step();book=perform(book,secondId,C,C,'second-c');step();book=measure(book,secondId,C,'after');history=s.institutionHistory(history,book);
 const report=institutionReport(history,book);assert.equal(report.rounds[1].outcome,'effective');assert.equal(report.rounds[1].depth,1);assert.equal(report.rounds[1].changed,true);assert.ok(assertOrganisationHistory(book));
});

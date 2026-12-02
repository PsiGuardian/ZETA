import test from 'node:test';
import assert from 'node:assert/strict';
import {creationContribution,contributionExpressionEvent,proposeParticipation,participationInviteEvent,respondParticipation,participationAgreement,participationState,reviewParticipation,reviseParticipation} from '../src/participatio.mjs';
import {explorationAffordanceEvent} from '../src/exploratio.mjs';
import {PerceptioSession} from '../src/perceptio-session.mjs';
import {ZetaGameBridge} from '../src/game-bridge.js';
const A='w:human:1',B='w:human:2',C='w:human:3',D='w:human:4',phys={energy:90,hydration:90,rest:90,satiety:90},yes={willingness:1,draw:0};
const expr=(actor,operation,earliest=9,latest=12)=>({actor,tick:5,subject:'place',modality:operation==='tone'?'sound':'movement',operation,parameter:'rate',unit:'Hz',value:2,earliest,latest});
const xs=[expr(A,'gesture'),expr(B,'tone',10,14),expr(C,'step',11,13)];
const present=(observer,actor,tick)=>({id:'p:'+actor+':'+tick,observer,subject:actor,kind:'social-presence',tick,signals:[{name:'performer-id',unit:'native-id',value:Number(actor.split(':').at(-1)),sigma:0}]});
const aff=(observer,operation,tick,max=3)=>explorationAffordanceEvent({id:'af:'+operation+':'+tick,observer,subject:'place',tick,operation,parameter:'rate',unit:'Hz',min:1,nominal:1.5,max});
const h=(observer,rows)=>({observer,rows});
const ph=()=>h(A,[...xs.map(x=>contributionExpressionEvent(x,A)),present(A,B,5),present(A,C,5),aff(A,'gesture',5)]);
const proposal=()=>proposeParticipation(ph(),5,phys,yes);
function response(p,x,{willingness=1,max=3,controlled=false}={}){
 const a=x.actor;
 return respondParticipation(h(a,[contributionExpressionEvent(x,a),participationInviteEvent(p,a,6),present(a,A,6),aff(a,x.operation,6,max)]),6,phys,{willingness,draw:0,controlled})[0];
}
test('PARTICIPATIO expresses one selected creation step only with own current affordance and willingness',()=>{
 const x=xs[0],archive={version:1,observer:A,rows:[{id:'creation:4',tick:4,proposal:{subject:x.subject,steps:[{modality:x.modality,operation:x.operation,parameter:x.parameter,unit:x.unit,value:x.value}]}}]};
 const history=h(A,[aff(A,'gesture',5)]);
 assert.deepEqual(creationContribution(archive,history,5,'creation:4',0,{earliest:9,latest:12},phys,yes),x);
 assert.equal(creationContribution(archive,history,5,'creation:4',0,{earliest:9,latest:12},phys,{willingness:0,draw:0}),null);
 assert.equal(creationContribution(archive,h(A,[]),5,'creation:4',0,{earliest:9,latest:12},phys,yes),null);
 assert.throws(()=>creationContribution(archive,h(B,[]),5,'creation:4',0,{earliest:9,latest:12},phys,yes));
});
test('PARTICIPATIO compatible local windows and distinct contributions, never group assignment',()=>{
 const p=proposal();assert.equal(p.earliest,11);assert.equal(p.latest,12);assert.equal(p.contributions.length,3);assert.equal(p.executionAuthorized,false);
 const rows=[...ph().rows,contributionExpressionEvent(expr(D,'tone',9,12),A),present(A,D,5)];
 assert.equal(proposeParticipation(h(A,rows),5,phys,yes).contributions.length,3);
 assert.equal(proposeParticipation(h(A,ph().rows.filter(r=>r.kind!=='social-presence')),5,phys,yes),null);
 assert.equal(proposeParticipation(ph(),5,phys,{...yes,busy:true}),null);
});
test('PARTICIPATIO each recipient and proposer independently reaffirm; refusal and silence not consent',()=>{
 const p=proposal(),a=response(p,xs[0]),b=response(p,xs[1]),c=response(p,xs[2],{willingness:0});
 assert.equal(a.status,'accepted');assert.equal(b.status,'accepted');assert.equal(c.reason,'not-willing');
 assert.equal(response(p,xs[1],{max:1.5}).reason,'affordance-unavailable');
 const r=participationAgreement(p,[b,a]);assert.equal(participationState(r,6).status,'compatible-intentions');assert.equal(participationState(r,6).contributions[2].status,'unanswered');
 assert.equal(participationState(participationAgreement(p,[a,c]),6).status,'insufficient-consent');
 assert.throws(()=>participationAgreement(p,[a,a]));assert.throws(()=>participationAgreement(p,[{...a,earliest:10}]));
});
test('PARTICIPATIO withdrawal does not dissolve remaining compatible intentions; suspension and expiry explicit',()=>{
 const p=proposal(),r=participationAgreement(p,xs.map(x=>response(p,x)));
 const withdraw=reviewParticipation(h(C,[]),p,7,phys,{withdraw:true});
 let n=reviseParticipation(r,[withdraw],7);assert.equal(participationState(n,7).status,'compatible-intentions');assert.equal(participationState(n,7).contributions[2].status,'withdrawn');
 const suspend=reviewParticipation(h(B,[]),p,8,phys);
 n=reviseParticipation(n,[suspend],8);assert.equal(participationState(n,8).status,'insufficient-consent');
 const recover=reviewParticipation(h(B,[aff(B,'tone',9)]),p,9,phys);
 n=reviseParticipation(n,[recover],9);assert.equal(participationState(n,9).status,'compatible-intentions');
 assert.deepEqual(participationState(structuredClone(n),9),participationState(n,9));
 assert.equal(participationState(n,13).status,'window-closed');
 assert.throws(()=>reviseParticipation(n,[{...withdraw,tick:10,status:'compatible',reason:null}],10));
});
test('PARTICIPATIO native session local proposal and restore preserve observer boundary',()=>{
 const sensor=({observer,tick})=>observer===A&&tick===5?ph().rows:[];
 const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);
 for(let t=1;t<=5;t++){s.step();s.capture();}
 const cp=s.checkpoint(),v=s.publicView(),p=s.participationProposal(A,yes);
 assert.equal(s.participationProposal(B,yes),null);
 const restored=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),sensor);
 assert.deepEqual(restored.participationProposal(A,yes),p);assert.deepEqual(restored.checkpoint(),cp);assert.deepEqual(s.publicView(),v);
});

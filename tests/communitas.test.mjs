import test from 'node:test';
import assert from 'node:assert/strict';
import {proposeCommunityCooperation,updateCommunityHistory,communityTransitions,assertCommunityHistory} from '../src/communitas.mjs';
import {respondCooperation} from '../src/societas.mjs';
import {commitmentDecisionEvent,commitmentOutcomeEvent,updateFides} from '../src/fides.mjs';
import {PerceptioSession} from '../src/perceptio-session.mjs';
import {ZetaGameBridge} from '../src/game-bridge.js';
const A='w:human:1',B='w:human:2',C='w:human:3',D='w:human:4',tick=20,phys={energy:90,hydration:90,rest:90,satiety:90};
const present=(observer,n,t=tick)=>({id:'p'+n,observer,subject:'w:human:'+n,kind:'social-presence',tick:t,signals:[{name:'performer-id',unit:'native-id',sigma:0,value:n}]});
const affordance=op=>({id:'af'+op,observer:A,subject:'soil',kind:'affordance:'+op,tick,signals:[{name:'available-amount',unit:'g',value:40,sigma:0}]});
const skill=(teacher,operation,mode='witness')=>[0,1].map(i=>({outcomeId:teacher+operation+i,tick:1,mode,teacher,result:'positive',action:{operation}}));
const rows=[...skill(B,'move'),...skill(C,'shape')];
const history={observer:A,rows:[present(A,2),present(A,3),affordance('move'),affordance('shape')]};
const frame={objective:{metric:'mass',unit:'g'},context:{operations:['move','shape'],sites:[{id:'soil',destination:false,reachable:true,value:100,sigma:0},{id:'cache',destination:true,reachable:true,value:0,sigma:0,capacity:100}]}};
test('COMMUNITAS distinct local complements and one destination; no execution authorization',()=>{
 const p=proposeCommunityCooperation(history,rows,[frame],tick,phys).proposal;
 assert.equal(p.destination,'cache');assert.equal(p.executionAuthorized,false);
 assert.deepEqual(p.requests.map(r=>[r.recipient,r.operation]),[[B,'move'],[C,'shape']]);
 assert.equal(proposeCommunityCooperation(history,skill(B,'move'),[frame],tick,phys).proposal,null);
 assert.equal(proposeCommunityCooperation(history,[...skill(B,'move'),...skill(B,'shape')],[frame],tick,phys).proposal,null);
 assert.equal(proposeCommunityCooperation(history,rows,[frame],tick,phys,{controlled:true}).proposal,null);
 assert.equal(proposeCommunityCooperation({...history,rows:history.rows.filter(r=>r.subject!==C)},rows,[frame],tick,phys).proposal,null);
 assert.equal(proposeCommunityCooperation(history,rows,[{...frame,context:{...frame.context,sites:[...frame.context.sites,{...frame.context.sites[1],id:'cache2'}]}}],tick,phys).proposal,null);
});
test('COMMUNITAS each candidate retains independent SOCIETAS consent',()=>{
 const p=proposeCommunityCooperation(history,rows,[frame],tick,phys).proposal;
 const respond=(r,controlled)=>respondCooperation({observer:r.recipient,rows:[present(r.recipient,1,tick+1),{id:'r',observer:r.recipient,subject:r.id,kind:'cooperation-request:'+r.operation,tick:tick+1,signals:[{name:'performer-id',unit:'native-id',sigma:0,value:1}]}]},skill(r.recipient,r.operation,'self'),tick+1,phys,{controlled});
 assert.equal(respond(p.requests[0],false)[0].status,'accepted');assert.equal(respond(p.requests[1],true)[0].status,'declined');
});
function archive(a,peers){
 let p=null,t=1;
 for(const b of peers)for(let i=0;i<2;i++,t+=4){
  const q={id:'societas:'+t+':'+a.split(':').at(-1)+':'+b.split(':').at(-1)+':move',requester:a,recipient:b,tick:t,operation:'move'};
  p=updateFides(p,a,[commitmentDecisionEvent(q,a,t+1,{context:'soil',deadline:t+3,requesterConsent:true,recipientConsent:true})],t+1);
  p=updateFides(p,a,[commitmentOutcomeEvent(q,a,t+3,{context:'soil',outcome:'fulfilled',evidenceId:'e'+t})],t+3);
 }
 return p??{version:1,observer:a,rows:[]};
}
test('COMMUNITAS temporal diagnostics distinguish coverage loss from observed group loss and replay exactly',()=>{
 const archives=[archive(A,[B]),archive(B,[A]),archive(C,[D]),archive(D,[C])];
 let h=updateCommunityHistory(null,archives,20);
 h=updateCommunityHistory(h,archives.slice().reverse(),21);
 h=updateCommunityHistory(h,archives.slice(1),22);
 h=updateCommunityHistory(h,archives.slice(1),100);
 const t=communityTransitions(h);assert.deepEqual(t[0].previous.map(x=>x.status),['unchanged','unchanged']);
 assert.deepEqual(t[1].missingObservers,[A]);assert.equal(t[1].previous[0].status,'coverage-lost');
 assert.equal(t[2].previous[0].status,'no-group-observed');
 assert.deepEqual(communityTransitions(structuredClone(h)),t);
 assert.throws(()=>updateCommunityHistory(h,archives,100));const bad=structuredClone(h);bad.snapshots[0].components[0].push(A);assert.throws(()=>assertCommunityHistory(bad));
});
test('COMMUNITAS merge and fragmentation are many-to-many observations, not imposed memberships',()=>{
 const h={version:1,snapshots:[{tick:1,components:[[A,B],[C,D]]},{tick:2,components:[[A,B,C,D]]},{tick:3,components:[[A,B],[C,D]]}]};
 const t=communityTransitions(h);assert.equal(t[0].current[0].status,'merged');assert.equal(t[1].previous[0].status,'fragmented');
 assert.equal(t[0].current[0].predecessors.length,2);
});
test('COMMUNITAS native host query includes isolated observers and does not change public projection',()=>{
 const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),()=>[]);
 s.capture();const before=s.checkpoint(),v=s.publicView(),h=s.communityHistory();
 assert.equal(h.snapshots[0].components.length,v.individuals.length);
 assert.ok(h.snapshots[0].components.every(g=>g.length===1));
 assert.equal(s.communityCooperationProposal(A,[]).proposal,null);
 assert.deepEqual(s.checkpoint(),before);assert.deepEqual(s.publicView(),v);
});

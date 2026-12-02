import test from 'node:test';
import assert from 'node:assert/strict';
import {commitmentDecisionEvent,commitmentOutcomeEvent,updateFides} from '../src/fides.mjs';
import {nexusRelations,nexusPriority,nexusCommunities} from '../src/nexus.mjs';
import {proposeCooperation} from '../src/societas.mjs';
const A='w:human:1',B='w:human:2',C='w:human:3',D='w:human:4';
function history(a,b,context='soil',outcomes=['fulfilled','fulfilled']){
 let archive=null;
 for(const [i,outcome] of outcomes.entries()){
  const tick=i*4+1,q={id:'societas:'+tick+':'+a.split(':').at(-1)+':'+b.split(':').at(-1)+':move',requester:a,recipient:b,tick,operation:'move'};
  archive=updateFides(archive,a,[commitmentDecisionEvent(q,a,tick+1,{context,deadline:tick+3,requesterConsent:true,recipientConsent:true})],tick+1);
  archive=updateFides(archive,a,[commitmentOutcomeEvent(q,a,tick+3,{context,outcome,evidenceId:'e'+i})],tick+3);
 }
 return archive;
}
test('NEXUS contextual priority decays without deleting private evidence; one observation is neutral',()=>{
 const a=history(A,B),r=nexusRelations(a,A,8);
 assert.equal(r[0].priority,1);assert.equal(nexusRelations(a,A,72)[0].priority,.5);
 assert.equal(nexusPriority(r,B,'move',['soil']),1);assert.equal(nexusPriority(r,B,'move',['forest']),0);
 assert.equal(nexusPriority(r,B,'move',['soil','forest']),0);
 assert.equal(nexusRelations(history(A,B,'soil',['fulfilled']),A,8)[0].priority,0);
 assert.throws(()=>nexusRelations(a,C,8));assert.deepEqual(nexusRelations(null,A,8),[]);
 assert.deepEqual(nexusRelations(structuredClone(a),A,72),nexusRelations(a,A,72));
});
test('NEXUS can reconstruct priority through new observations without erasing failures',()=>{
 const a=history(A,B,'soil',['nonfulfilled-observed','nonfulfilled-observed',...Array(8).fill('fulfilled')]);
 assert.equal(nexusRelations(a,A,40)[0].priority,1);assert.equal(a.rows.length,20);
});
test('NEXUS optional SOCIETAS ranking uses exact local context and retains native eligibility',()=>{
 const tick=8,phys={energy:90,hydration:90,rest:90,satiety:90};
 const present=n=>({id:'p'+n,observer:A,subject:'w:human:'+n,kind:'social-presence',tick,signals:[{name:'performer-id',unit:'native-id',sigma:0,value:n}]});
 const affordance={id:'af',observer:A,subject:'soil',kind:'affordance:move',tick,signals:[{name:'available-amount',unit:'g',value:40,sigma:0}]};
 const h={observer:A,rows:[present(2),present(3),affordance]};
 const rows=[B,C].flatMap((teacher,i)=>[0,1].map(j=>({outcomeId:'e'+i+j,tick:1,mode:'witness',teacher,result:'positive',action:{operation:'move'}})));
 const frame={objective:{metric:'mass',unit:'g'},context:{operations:['move'],sites:[{id:'soil',destination:false,reachable:true,value:100,sigma:0},{id:'cache',destination:true,reachable:true,value:0,sigma:0,capacity:100}]}};
 const opts={relationalLearning:true,fidesArchive:history(A,C)};
 assert.equal(proposeCooperation(h,rows,[frame],tick,phys).request.recipient,B);
 assert.equal(proposeCooperation(h,rows,[frame],tick,phys,opts).request.recipient,C);
 assert.equal(proposeCooperation({...h,rows:[present(2),affordance]},rows,[frame],tick,phys,opts).request.recipient,B);
 assert.equal(proposeCooperation(h,rows,[frame],tick,phys,{...opts,fidesArchive:history(A,C,'forest')}).request.recipient,B);
 assert.equal(proposeCooperation(h,rows,[frame],tick,phys,{...opts,controlled:true}).request,null);
});
test('NEXUS host diagnostic only links reciprocal recent positive histories in shared context',()=>{
 const a=[history(A,B),history(B,A),history(C,D),history(D,C,'forest')];
 const g=nexusCommunities(a,8);assert.deepEqual(g.components,[[A,B],[C],[D]]);assert.equal(g.edges.length,1);
 assert.deepEqual(nexusCommunities(a.slice().reverse(),8),g);
 assert.deepEqual(nexusCommunities(a,73).components,[[A],[B],[C],[D]]);
 assert.throws(()=>nexusCommunities([a[0],a[0]],8));
});

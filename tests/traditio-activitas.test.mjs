import test from 'node:test';import assert from 'node:assert/strict';
import {imitationStepEvent,updateImitation} from '../src/imitatio.mjs';
import {explorationAffordanceEvent} from '../src/exploratio.mjs';
import {updateTraditionHistory,assertTraditionHistory,traditionReport,demonstrationProposal,traditionReconstruction} from '../src/traditio-activitas.mjs';
const A='w:human:1',B='w:human:2',C='w:human:3',phys={energy:90,hydration:90,rest:90,satiety:90},yes={willingness:1,draw:0};
const e=(observer,performerId,sequence,tick,value=2)=>imitationStepEvent({observer,performerId,sequence,tick,subject:'place',index:0,length:1,modality:'sound',operation:'tone',parameter:'rate',unit:'Hz',value,sigma:.1});
const archive=(observer,events)=>events.reduce((a,r)=>updateImitation(a,observer,[r],r.tick),null);
const A1=archive(A,[e(A,1,'a',1)]),B1=archive(B,[e(B,1,'a',1),e(B,2,'b',3,2.5)]),C1=archive(C,[e(C,2,'b',3,2.5),e(C,3,'c',5,2.5)]);
const aff=(observer,tick)=>explorationAffordanceEvent({id:'af',observer,subject:'place',tick,operation:'tone',parameter:'rate',unit:'Hz',min:1,nominal:2,max:2.2});
test('TRADITIO survives absence of inventor and preserves three successive observed performers',()=>{
 let h=updateTraditionHistory(null,[A1],1);h=updateTraditionHistory(h,[B1],3,[{learner:B,model:'a',realization:'b'}]);h=updateTraditionHistory(h,[C1],5,[{learner:C,model:'b',realization:'c'}]);
 assert.equal(h.performances.length,3);assert.equal(h.associations[0].variantObserved,true);assert.equal(traditionReport(h).maxAssociationDepth,2);
 assert.deepEqual(updateTraditionHistory(structuredClone(h),[],100),updateTraditionHistory(h,[],100));
 const bad=structuredClone(h);bad.associations[0].source='other';assert.throws(()=>assertTraditionHistory(bad));
});
test('TRADITIO does not infer a link from matching activity or admit incompatible witness',()=>{
 const h=updateTraditionHistory(null,[A1],1);
 const bad=archive(B,[e(B,1,'a',1,9),e(B,2,'b',3)]);
 assert.throws(()=>updateTraditionHistory(h,[bad],3,[{learner:B,model:'a',realization:'b'}]));
 assert.equal(updateTraditionHistory(h,[B1],3).associations.length,0);
 const late=archive(C,[e(C,3,'new',80)]);
 assert.equal(traditionReport(updateTraditionHistory(h,[late],80)).returns[0].gapTicks,79);
});
test('TRADITIO local voluntary demonstration and reconstruction require present own affordances',()=>{
 const h={observer:B,rows:[aff(B,4)]};
 assert.equal(demonstrationProposal(B1,h,4,'b','place',phys,yes).steps[0].value,2.2);
 assert.equal(demonstrationProposal(B1,h,4,'a','place',phys,yes),null);
 assert.equal(traditionReconstruction(B1,h,4,'a',phys,yes).executionAuthorized,false);
 assert.equal(traditionReconstruction(B1,h,4,'a',phys,{...yes,willingness:0}),null);
 assert.equal(traditionReconstruction(B1,{observer:B,rows:[]},4,'a',phys,yes),null);
});

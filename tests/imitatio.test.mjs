import test from 'node:test';
import assert from 'node:assert/strict';
import {imitationStepEvent,updateImitation,assertImitation,imitationModels,imitationCandidates,chooseImitation,compareImitation} from '../src/imitatio.mjs';
import {explorationAffordanceEvent} from '../src/exploratio.mjs';
import {PerceptioSession} from '../src/perceptio-session.mjs';
import {ZetaGameBridge} from '../src/game-bridge.js';
const A='w:human:1',B='w:human:2',phys={energy:90,hydration:90,rest:90,satiety:90};
const step=(sequence,index,tick,performerId=2,value=3)=>imitationStepEvent({observer:A,sequence,subject:performerId===1?'target':'model',tick,performerId,index,length:3,modality:['movement','sound','object'][index],operation:'op-'+index,parameter:'rate',unit:'Hz',value,sigma:.1});
const aff=(index,tick=5)=>explorationAffordanceEvent({id:'af-'+index+'-'+tick,observer:A,subject:'target',tick,operation:'op-'+index,parameter:'rate',unit:'Hz',min:1,nominal:2,max:2.5});
const history=rows=>({observer:A,rows});
function fixture(){let a=null;for(let i=0;i<3;i++)a=updateImitation(a,A,[step('model-a',i,i+1)],i+1);return a;}
test('IMITATIO incomplete models are not reconstructed and private complete models persist',()=>{
 let a=updateImitation(null,A,[step('model-a',0,1)],1);assert.deepEqual(imitationModels(a,1),[]);
 assert.throws(()=>updateImitation(a,A,[step('model-a',0,2)],2));
 assert.throws(()=>updateImitation(a,A,[step('model-a',1,2,3)],2));
 a=fixture();assert.equal(imitationModels(a,100)[0].steps.length,3);assert.throws(()=>assertImitation(a,B,100));
 assert.deepEqual(imitationModels(structuredClone(a),100),imitationModels(a,100));
});
test('IMITATIO adapts each operation to own current parameter range and preserves consent',()=>{
 const a=fixture(),h=history([aff(0),aff(1),aff(2)]),c=imitationCandidates(a,h,5);
 assert.equal(c.length,1);assert.ok(c[0].steps.every(s=>s.value===2.5&&s.adapted));assert.equal(c[0].executionAuthorized,false);
 assert.equal(imitationCandidates(a,history([aff(0),aff(1),aff(2,4)]),5).length,0);
 assert.equal(imitationCandidates(a,history([...h.rows,{...aff(0),id:'conflict'}]),5).length,0);
 assert.equal(chooseImitation(a,h,5,phys,{willingness:0,draw:0}),null);
 assert.equal(chooseImitation(a,h,5,phys,{willingness:1,draw:0,controlled:true}),null);
 assert.deepEqual(chooseImitation(a,h,5,phys,{willingness:1,draw:0}),c[0]);
});
test('IMITATIO personal comparison distinguishes measurable variation from overlapping uncertainty',()=>{
 let a=fixture();for(let i=0;i<3;i++)a=updateImitation(a,A,[step('own-a',i,i+5,1,i===0?2.5:3)],i+5);
 const c=compareImitation(a,7,'model-a','own-a');assert.equal(c.variantObserved,true);assert.equal(c.steps[0].delta,-.5);assert.deepEqual(c.steps[0].interval,[-.7,-.3]);assert.equal(c.steps[1].distinguishable,false);
 assert.throws(()=>compareImitation(a,7,'own-a','model-a'));
});
test('IMITATIO native session persists sequence observations beyond short memory and restores exactly',()=>{
 const events=[step('model-a',0,1),step('model-a',1,2),step('model-a',2,3),aff(0),aff(1),aff(2)];
 const sensor=({observer,tick})=>observer===A?events.filter(r=>r.tick===tick):[];
 const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor,{limit:3});
 for(let t=1;t<=5;t++){s.step();s.capture();}
 assert.equal(s.privateHistory(A).rows.some(r=>r.kind==='imitation-step'),false);
 assert.equal(s.imitationCandidates(A).length,1);assert.deepEqual(s.imitationCandidates(B),[]);
 const cp=s.checkpoint(),v=s.publicView(),restored=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),sensor);
 assert.deepEqual(restored.imitationCandidates(A),s.imitationCandidates(A));assert.deepEqual(restored.checkpoint(),cp);assert.deepEqual(s.publicView(),v);
});

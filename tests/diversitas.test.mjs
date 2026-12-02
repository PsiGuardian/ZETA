import test from 'node:test';import assert from 'node:assert/strict';
import {imitationStepEvent,updateImitation} from '../src/imitatio.mjs';
import {updateTraditionHistory} from '../src/traditio-activitas.mjs';
import {practiceDistance,diversityReport} from '../src/diversitas.mjs';
const A='w:human:1',B='w:human:2',C='w:human:3';
const event=(observer,performerId,sequence,tick,value)=>imitationStepEvent({observer,performerId,sequence,tick,subject:'place',index:0,length:1,modality:'sound',operation:'tone',parameter:'rate',unit:'Hz',value,sigma:.1});
const archive=(observer,events)=>events.reduce((a,r)=>updateImitation(a,observer,[r],r.tick),null);
test('DIVERSITAS distances symmetric and bounded with order and value variation',()=>{const a=[['sound','x','rate','Hz',2]],b=[['sound','x','rate','Hz',4]];assert.equal(practiceDistance(a,a),0);assert.equal(practiceDistance(a,b),.5);assert.equal(practiceDistance(b,a),.5);assert.equal(practiceDistance(a,[...a,...a]),.5);});
test('DIVERSITAS clusters local distributions and preserves lineage and missing coverage',()=>{
 const a=archive(A,[event(A,1,'a',1,2)]),b=archive(B,[event(B,1,'a',1,2),event(B,2,'b',3,2.1)]),c=archive(C,[event(C,3,'c',5,9)]);
 let h=updateTraditionHistory(null,[a],1);h=updateTraditionHistory(h,[b],3,[{learner:B,model:'a',realization:'b'}]);h=updateTraditionHistory(h,[c],5);
 const pops=h.performances.map((p,i)=>({performanceId:p.id,population:i===2?'east':'west'})),d=diversityReport(h,{populations:pops});
 assert.equal(d.variants.length,2);assert.equal(d.distribution[1].performances,2);assert.equal(d.divergence[0].jensenShannonBits,1);assert.equal(d.lineage.length,1);assert.equal(diversityReport(h).unassigned,3);assert.deepEqual(diversityReport(structuredClone(h),{populations:pops}),d);
 assert.equal(diversityReport(h,{fromTick:4,populations:pops}).variants.length,1);assert.throws(()=>diversityReport(h,{populations:[...pops,pops[0]]}));
});

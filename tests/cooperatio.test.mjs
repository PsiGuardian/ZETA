import test from 'node:test';
import assert from 'node:assert/strict';
import {cooperationAssessmentEvent,cooperationReport} from '../src/cooperatio.mjs';
import {proposeCooperation,respondCooperation} from '../src/societas.mjs';
import {EventMemory} from '../src/perceptio-events.mjs';
const A='w:human:1',B='w:human:2',C='w:human:3',phys={energy:90,hydration:90,rest:90,satiety:90};
const tick=20,request=(t)=>({id:'societas:'+t+':1:2:move',tick:t,requester:A,recipient:B,operation:'move'});
const assess=(t,observer,debit,credit)=>cooperationAssessmentEvent(request(t),observer,t+2,{receiptId:'r'+t,debitedUJ:debit,creditedUJ:credit,bilateralConsent:true});
const h=(observer,rows)=>({observer,rows});
const signal=value=>({name:'performer-id',unit:'native-id',sigma:0,value});
const present=(observer,n)=>({id:'present:'+n,observer,subject:'w:human:'+n,kind:'social-presence',tick,signals:[signal(n)]});
const aff={id:'aff',observer:A,subject:'soil',kind:'affordance:move',tick,signals:[{name:'available-amount',unit:'g',value:40,sigma:0}]};
const skill=(id,mode,teacher)=>({outcomeId:id,tick:1,mode,teacher,result:'positive',action:{operation:'move'}});
const witnesses=[skill('a','witness',B),skill('b','witness',B),skill('c','witness',C),skill('d','witness',C)];
const own=[skill('a','self'),skill('b','self')];
const frame={objective:{metric:'mass',unit:'g'},context:{operations:['move'],sites:[{id:'soil',destination:false,reachable:true,value:100,sigma:0},{id:'cache',destination:true,reachable:true,value:0,sigma:0,capacity:100}]}};
test('COOPERATIO independent personal net-energy assessments, latest four and reversible preference',()=>{
 const bad=[assess(1,A,20,5),assess(2,A,20,5)];
 assert.equal(cooperationReport(h(A,bad),tick)[0].preference,'avoid');
 assert.deepEqual(cooperationReport(h(B,bad),tick),[]);
 const good=[assess(3,A,5,20),assess(4,A,5,20),assess(5,A,5,20)];
 const report=cooperationReport(h(A,[...bad,...good]),tick)[0];
 assert.equal(report.episodes.length,4);assert.equal(report.preference,'prefer');assert.equal(report.unfavorable,1);
 assert.equal(cooperationReport(h(B,[assess(1,B,20,5),assess(2,B,20,5)]),tick)[0].role,'recipient');
});
test('COOPERATIO optional SOCIETAS proposal changes peer only from own experience',()=>{
 const rows=[...Array.from({length:2},(_,i)=>assess(i+1,A,20,5)),present(A,2),present(A,3),aff],history=h(A,rows);
 assert.equal(proposeCooperation(history,witnesses,[frame],tick,phys).request.recipient,B);
 assert.equal(proposeCooperation(history,witnesses,[frame],tick,phys,{cooperativeLearning:true}).request.recipient,C);
 assert.equal(proposeCooperation(history,witnesses,[frame],tick,phys,{cooperativeLearning:true,controlled:true}).request,null);
});
test('COOPERATIO recipient can independently decline after adverse assessments',()=>{
 const req={id:'incoming',observer:B,subject:request(tick-1).id,kind:'cooperation-request:move',tick,signals:[signal(1)]};
 const history=h(B,[assess(1,B,20,5),assess(2,B,20,5),present(B,1),req]);
 assert.equal(respondCooperation(history,own,tick,phys)[0].status,'accepted');
 assert.equal(respondCooperation(history,own,tick,phys,{cooperativeLearning:true})[0].reason,'adverse-experience');
 assert.equal(respondCooperation(history,own,tick,phys,{cooperativeLearning:true,busy:true})[0].reason,'busy');
});
test('COOPERATIO strict chronology, bilateral attestation, duplicate settlement and private memory replay',()=>{
 const a=assess(1,A,20,5),m=new EventMemory(A,()=>true);
 m.ingest(a);m.ingest(assess(2,A,20,5));
 assert.deepEqual(cooperationReport(m.snapshot(),tick),cooperationReport(EventMemory.restore(m.snapshot(),()=>true).snapshot(),tick));
 assert.throws(()=>cooperationReport(h(A,[a,a]),tick));
 const b=assess(2,A,20,5);b.signals[1]=a.signals[1];assert.throws(()=>cooperationReport(h(A,[a,b]),tick));
 assert.throws(()=>cooperationAssessmentEvent(request(1),A,2,{receiptId:'r',debitedUJ:1,creditedUJ:1,bilateralConsent:true}));
 assert.throws(()=>cooperationAssessmentEvent(request(1),A,3,{receiptId:'r',debitedUJ:1,creditedUJ:1,bilateralConsent:false}));
 assert.deepEqual(cooperationReport(h(A,[a]),2),[]);
});

import test from 'node:test';import assert from 'node:assert/strict';import {advanceHereditas,assertHereditas} from '../src/hereditas.mjs';
const teacher='w:human:1',child='w:human:2',peer='w:human:3',ref={id:'water',revision:1},lineage=[{id:1,born:0,parents:[],death:null},{id:2,born:1,parents:[1],death:null},{id:3,born:0,parents:[],death:null}],ctx={worldId:'w',lineage};
function frame(tick,{bad=false}={}){
 const ids=[teacher,child,peer],source={bodyId:'spring',constituent:ref,phase:'liquid',availableG:100,position:{x:4,z:0}};
 return {scope:'w',tick,revision:tick+1,receiptIds:[],intakes:[],observations:ids.map(organismId=>({organismId,motorPassive:false})),regulation:{tracks:[]},sustentatio:{tracks:ids.map((organismId,i)=>({organismId,actorId:'a'+i,frames:[{position:{x:i,z:0},sightings:[source]}]})),plans:ids.map(organismId=>({organismId,responses:organismId===teacher?[{bodyId:'spring',constituent:ref,improved:2,worsened:bad?1:0}]:[],candidates:[{deficitG:20,source:{bodyId:'other',constituent:ref,availableG:50,observedPreference:0}}]}))}};
}
const encounter=(m,a,b)=>({version:1,scope:m.scope,tick:m.tick,revision:m.revision,a,b});
const step=(p,c,rows)=>Object.assign(c,advanceHereditas(p,c,rows,ctx));
test('postnatal parent-to-child offer then consent; no inheritance, exact replay and provenance validation',()=>{
 const birth=frame(1);assert.throws(()=>step(null,birth,[encounter(birth,teacher,child)]));const initial=step(null,birth,[]);assert.ok(initial.vitalTradition.learners.every(l=>!l.practices.length));
 const a=frame(2);step(initial,a,[encounter(a,teacher,child)]);assert.equal(a.hereditas.offers.length,1);assert.equal(a.vitalTradition.learners[1].practices.length,0);
 const b=frame(3);step(a,b,[encounter(b,teacher,child)]);assert.equal(b.vitalTradition.learners[1].practices.length,1);assert.equal(b.hereditas.provenance[0].relationship,'parent-to-child');assert.deepEqual(b.vitalTradition.learners[1].practices[0].outcomes,[]);
 const c=frame(3);assert.deepEqual(b,step(structuredClone(a),c,[encounter(c,teacher,child)]));const bad=structuredClone(b.hereditas);bad.provenance[0].relationship='non-parental';assert.throws(()=>assertHereditas(bad,b,ctx));
});
test('non-parental exchange; absent encounter or adverse teacher evidence cancels acceptance',()=>{
 const a=frame(2);step(null,a,[encounter(a,teacher,peer)]);
 const b=frame(3);step(a,b,[]);assert.equal(b.hereditas.provenance.length,0);
 const c=frame(3,{bad:true});step(a,c,[encounter(c,teacher,peer)]);assert.equal(c.hereditas.provenance.length,0);
 const d=frame(3);step(a,d,[encounter(d,teacher,peer)]);assert.equal(d.hereditas.provenance[0].relationship,'non-parental');
});

test('teacher proposal does not consult learner private need; learner may decline independently',()=>{
 const a=frame(2);a.sustentatio.plans[1].candidates=[];step(null,a,[encounter(a,teacher,child)]);assert.equal(a.hereditas.offers.length,1);
 const b=frame(3);b.sustentatio.plans[1].candidates=[];step(a,b,[encounter(b,teacher,child)]);assert.equal(b.hereditas.provenance.length,0);assert.equal(b.vitalTradition.learners[1].practices.length,0);
});

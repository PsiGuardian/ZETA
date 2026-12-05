import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EventMemory} from '../src/perceptio-events.mjs';
import {patternObservationEvent} from '../src/perceptio-patterns.mjs';
import {patternAssociationEvent,recognizePattern} from '../src/recognitio.mjs';
const observer='local:1',policy={tolerances:[{name:'a',unit:'ratio',tolerance:.1},{name:'b',unit:'Hz',tolerance:20}],maxAgeTicks:100};
function memory(){return new EventMemory(observer,()=>true,24);}
function sample(m,id,tick,{a=.4,b=200,sigma=0,modality='auditory'}={}){m.ingest(patternObservationEvent({id,observer,subject:id,tick,modality,features:[{name:'a',unit:'ratio',value:a,sigma},{name:'b',unit:'Hz',value:b,sigma:0}]}));}
function link(m,id,tick,label,episode){m.ingest(patternAssociationEvent({id:'link:'+id+':'+episode+':'+label,observer,subject:id,tick,modality:'visual',label,episode}));}
const recognize=(m,id,tick,opts=policy)=>recognizePattern(m.snapshot(),tick,id,opts);
test('no automatic identity, no future or current visual label leakage; requires distinct encounters',()=>{const m=memory();sample(m,'s1',1);link(m,'s1',1,'friend','e1');sample(m,'s2',2);link(m,'s2',2,'friend','e1');sample(m,'s3',3);assert.equal(recognize(m,'s3',3).status,'recurring');link(m,'s3',3,'friend','e2');assert.equal(recognize(m,'s3',3).candidate,null);sample(m,'s4',4);assert.equal(recognize(m,'s4',4).candidate,'friend');assert.deepEqual(recognize(m,'s4',4).matchingEvidence,['s1','s2','s3']);});
test('ambiguous and contradictory labels do not resolve identity',()=>{const m=memory();sample(m,'s1',1);link(m,'s1',1,'a','e1');sample(m,'s2',2);link(m,'s2',2,'b','e2');sample(m,'s3',3);assert.equal(recognize(m,'s3',3).status,'ambiguous');assert.equal(recognize(m,'s3',3).candidate,null);});
test('unknown pattern, stale evidence, other modality, incompatible units and uncertain measurement',()=>{const m=memory();sample(m,'s1',1);sample(m,'s2',2,{a:.9});sample(m,'s3',3,{sigma:.2});sample(m,'s4',4,{modality:'visual'});sample(m,'q',5,{a:.4});assert.deepEqual(recognize(m,'q',5).matchingEvidence,['s1']);assert.equal(recognize(m,'q',5).status,'unknown');assert.deepEqual(recognize(m,'q',5,{...policy,maxAgeTicks:2}).matchingEvidence,[]);assert.equal(recognize(m,'q',5,{...policy,tolerances:[{name:'a',unit:'other',tolerance:1},policy.tolerances[1]]}),null);});
test('native memory round-trip, bounded retention, no mutation or extra state',()=>{const m=memory();for(let i=0;i<30;i++)sample(m,'s'+i,i);const before=m.snapshot(),r=recognize(m,'s29',29);assert.equal(r.matchingEvidence.length,23);assert.deepEqual(m.snapshot(),before);assert.deepEqual(recognize(EventMemory.restore(before,()=>true),'s29',29),r);assert.throws(()=>recognize(m,'s29',29,{...policy,minEvidence:1}));});

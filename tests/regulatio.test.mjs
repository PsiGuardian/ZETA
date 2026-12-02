import test from 'node:test';import assert from 'node:assert/strict';import {updateRegulatio,assertRegulatio,regulationReport,regulatoryBias} from '../src/regulatio.mjs';
const id='w:human:1',ref={id:'water',revision:1};
function frame(tick,{liquidG=10,remainingUJ=5,damage=0,noFlow=false,time=tick,passive=false,intakes=[],missing=false,actorId='a',minG=20,unmet=tick,seek=true,receiptIds=[]}={}){
 const regions=[{networkId:'n',bodyId:'b',constituent:ref,liquidG,minG}];
 const homeostasis={regions:[{networkId:'n',bodyId:'b',remainingUJ,targetWorkUJ:10,unmetVitalUJ:unmet,deliveryStatus:remainingUJ>=10?'adequate':'delivery-deficit',repair:{damage}}],cycles:[{networkId:'n',phase:tick%2?'contraction':'relaxation',flowStatus:noFlow?'no-flow-cycle':'observing'}]};
 return {scope:'w',tick,revision:tick+1,observations:missing?[]:[{scope:'w',tick,revision:tick+1,organismId:id,actorId,physicalTimeS:time,motorPassive:passive,workRemainingUJ:remainingUJ,regions,homeostasis}],intentions:seek&&!missing?[{organismId:id,kind:'seek-liquid',networkId:'n'},{organismId:id,kind:'seek-energy'}]:[],intakes,receiptIds};
}
const step=(previous,current)=>{const a=updateRegulatio(previous,current);assert.equal(assertRegulatio(a,current),true);return a;};
test('persistent sampled deficits and native no-flow signal; independent units and bounded bias',()=>{
 let m=null;for(let i=0;i<3;i++)m=step(m,frame(i,{noFlow:i===2,damage:i,liquidG:10-i,remainingUJ:5-i}));
 const r=regulationReport(m,id);assert.equal(r.sampleCount,3);assert.equal(r.regions[0].liquid.deficit,12);assert.equal(r.regions[0].liquid.persistent,true);assert.equal(r.regions[0].energy.deficit,7);assert.equal(r.regions[0].liquid.changePerS,1);assert.equal(r.regions[0].damageChange,1);assert.deepEqual(r.noFlow,['n']);assert.equal(regulatoryBias(r).rest,.1);assert.equal(regulatoryBias({...r,motorPassive:true}).rest,0);assert.equal(regulationReport(m,'foreign'),null);
});
test('missing observations, changed thresholds, actor or counter reset interrupt continuity; equal time is not evidence of elapsed persistence',()=>{
 let m=null;for(let i=0;i<3;i++)m=step(m,frame(i,{time:0}));assert.equal(regulationReport(m,id).persistent,false);
 m=step(m,frame(3,{missing:true}));assert.equal(regulationReport(m,id),null);m=step(m,frame(4));assert.equal(regulationReport(m,id).sampleCount,1);
 m=step(m,frame(5,{minG:21}));assert.equal(regulationReport(m,id).sampleCount,1);
 m=step(m,frame(6,{minG:21,actorId:'new'}));assert.equal(regulationReport(m,id).sampleCount,1);
 m=step(m,frame(7,{minG:21,actorId:'new',unmet:0}));assert.equal(regulationReport(m,id).sampleCount,1);
});
test('intake and subsequent deficit changes are associations only; keep negative outcomes and unique receipt evidence',()=>{
 const a=frame(0),m=step(null,a),r={organismId:id,nativeReceiptId:'in',revision:2,constituent:ref,grams:5,workCreditedUJ:3};
 const b=frame(1,{liquidG:15,remainingUJ:2,intakes:[r],receiptIds:['in']}),n=step(m,b),report=regulationReport(n,id);
 assert.deepEqual(report.associations.map(x=>[x.kind,x.outcome]),[['liquid-intake','improved'],['energy-intake','worsened']]);assert.equal(report.associations[0].unit,'g');
 assert.deepEqual(step(structuredClone(m),b),n);const bad=structuredClone(n);bad.tracks[0].samples[1].regions[0].liquidG++;assert.throws(()=>assertRegulatio(bad,b));
 assert.throws(()=>assertRegulatio(n,{...b,receiptIds:[]}));assert.throws(()=>step(n,frame(2,{intakes:[{...r,revision:3}],receiptIds:['in']})));
});
test('1024 synthetic observation barriers, exact replay and bounded history; no age limit or physical mutation',()=>{
 let m=null,replay=null;for(let tick=0;tick<1024;tick++){
  const f=frame(tick,{liquidG:tick%4?25:10,remainingUJ:tick%5?15:5,damage:0,unmet:0,seek:false}),before=structuredClone(f);
  m=step(m,f);replay=step(replay===null?null:structuredClone(replay),f);assert.deepEqual(m,replay);assert.deepEqual(f,before);assert.ok(m.tracks[0].samples.length<=16);
 }
 assert.equal(regulationReport(m,id).sampleCount,16);assert.equal(m.tick,1023);
});

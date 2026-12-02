import test from 'node:test';
import assert from 'node:assert/strict';
import {patternObservationEvent,readPatternObservation} from '../src/perceptio-patterns.mjs';
import {crossModalAnalogies} from '../src/abstractio.mjs';
import {activityHypotheses,chooseActivityHypothesis} from '../src/inventio.mjs';
import {EventMemory} from '../src/perceptio-events.mjs';
import {PerceptioSession} from '../src/perceptio-session.mjs';
import {ZetaGameBridge} from '../src/game-bridge.js';
const A='w:human:1',B='w:human:2';
const features=[{name:'repetition',unit:'ratio',value:1,sigma:0},{name:'symmetry',unit:'ratio',value:.5,sigma:.1}];
const pattern=(id,modality,tick,subject,operation=null,extra={})=>patternObservationEvent({id,observer:A,modality,tick,subject,features,operation,performerId:operation?2:null,...extra});
const aff=(op,tick=5)=>({id:'aff:'+op,observer:A,subject:'target',kind:'affordance:'+op,tick,signals:[{name:'available',unit:'boolean',value:1,sigma:0}]});
const earlier=[pattern('s','sound',1,'voice','op-x'),pattern('m','movement',2,'gesture','op-y')];
const target=pattern('t','form',5,'target');
const h=rows=>({observer:A,rows});
test('open multimodal descriptors are canonical and reject incompatible units and disjoint intervals',()=>{
 assert.equal(readPatternObservation(target).modality,'form');
 const analogies=crossModalAnalogies(h([...earlier,target]),5);
 assert.equal(analogies.length,2);assert.ok(analogies.every(x=>x.status==='hypothesis-only'&&x.matched.length===2));
 const wrong=pattern('wrong','form',5,'target',null,{features:[{...features[0],unit:'Hz'},features[1]]});
 assert.equal(crossModalAnalogies(h([...earlier,wrong]),5).length,0);
 const far=pattern('far','form',5,'target',null,{features:[{...features[0],value:9},features[1]]});
 assert.equal(crossModalAnalogies(h([...earlier,far]),5).length,0);
 assert.equal(crossModalAnalogies(h([{...earlier[0],observer:B},target]),5).length,0);
 const memory=new EventMemory(A,()=>true);memory.ingest(target);assert.deepEqual(memory.snapshot().rows,[target]);
 assert.throws(()=>readPatternObservation({...target,signals:target.signals.slice().reverse()}));
});
test('INVENTIO proposes arbitrary observed operations and novel compositions only with local affordances',()=>{
 const rows=[...earlier,target,aff('op-x'),aff('op-y')],p=activityHypotheses(h(rows),5);
 assert.equal(p.length,4);assert.ok(p.every(x=>x.executionAuthorized===false));
 assert.ok(p.some(x=>x.origin==='novel-composition'&&x.operations.join(',')==='op-x,op-y'));
 assert.equal(activityHypotheses(h([...earlier,target,aff('op-x')]),5).length,1);
 assert.equal(activityHypotheses(h([...earlier,target,aff('op-x',4)]),5).length,0);
 assert.equal(chooseActivityHypothesis(h(rows),5,{curiosity:0,draw:0}),null);
 assert.equal(chooseActivityHypothesis(h(rows),5,{curiosity:1,draw:.5}).origin,'novel-composition');
 assert.deepEqual(activityHypotheses(structuredClone(h(rows)),5),p);
});
test('PERCEPTIO native session derives private activities without world mutation',()=>{
 const sensor=({observer,tick})=>observer===A?[...earlier,target,aff('op-x'),aff('op-y')].filter(r=>r.tick===tick):[];
 const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);
 for(let t=1;t<=5;t++){s.step();s.capture();}
 const cp=s.checkpoint(),v=s.publicView(),p=s.activityHypotheses(A);
 assert.equal(p.length,4);assert.deepEqual(s.activityHypotheses(B),[]);
 const restored=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),sensor);
 assert.deepEqual(restored.activityHypotheses(A),p);assert.deepEqual(s.checkpoint(),cp);assert.deepEqual(s.publicView(),v);
});

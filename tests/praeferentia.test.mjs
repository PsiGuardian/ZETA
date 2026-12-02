import test from 'node:test';
import assert from 'node:assert/strict';
import {patternObservationEvent} from '../src/perceptio-patterns.mjs';
import {explorationAffordanceEvent,explorationOutcomeEvent,behavioralAppraisalEvent,updateExploration,explorationCandidates,registerExplorationCandidate,assertExploration} from '../src/exploratio.mjs';
import {behavioralPreferences,preferenceCandidates,choosePreferredActivity,openPreferredActivity} from '../src/praeferentia.mjs';
import {PerceptioSession} from '../src/perceptio-session.mjs';
import {ZetaGameBridge} from '../src/game-bridge.js';
const A='w:human:1',B='w:human:2',phys={energy:90,hydration:90,rest:90,satiety:90};
const features=[{name:'periodicity',unit:'ratio',value:1,sigma:0},{name:'symmetry',unit:'ratio',value:.5,sigma:.1}];
const pattern=(observer,tick,source=false)=>patternObservationEvent({id:'p'+tick,observer,subject:source?'model':'target',tick,modality:source?'sound':'movement',features,operation:source?'op-x':null,performerId:source?3:null});
function context(observer,tick){return {observer,rows:[explorationAffordanceEvent({id:'af'+tick,observer,subject:'target',tick,operation:'op-x',parameter:'rate',unit:'Hz',min:1,nominal:2,max:3})]};}
function start(observer){return updateExploration(null,observer,[pattern(observer,1,true)],1);}
function ready(a,t){return updateExploration(a,a.observer,[pattern(a.observer,t)],t);}
function experience(a,t,choice,contextName='discretionary'){
 a=ready(a,t);const h=context(a.observer,t),p=explorationCandidates(a,h,t).find(c=>c.steps[0].value===2);
 a=registerExplorationCandidate(a,h,t,p).archive;
 a=updateExploration(a,a.observer,[explorationOutcomeEvent({observer:a.observer,trialId:'exploration:'+t,tick:t+1,evidenceId:'e'+t,metric:'frequency',unit:'Hz',before:3,after:2})],t+1);
 return updateExploration(a,a.observer,[behavioralAppraisalEvent({observer:a.observer,trialId:'exploration:'+t,tick:t+2,context:contextName,choice})],t+2);
}
test('PRAEFERENTIA same measured negative delta permits different individual preferences; vital choices excluded',()=>{
 let a=experience(experience(start(A),3,'renew'),6,'renew'),b=experience(experience(start(B),3,'avoid'),6,'avoid');
 a=experience(a,9,'avoid','vital');
 const x=behavioralPreferences(a,11)[0],y=behavioralPreferences(b,11)[0];
 assert.equal(x.disposition,'prefer');assert.equal(x.score,1);assert.equal(x.vitalChoices,1);
 assert.equal(y.disposition,'avoid');assert.equal(y.score,-1);
 assert.equal(behavioralPreferences(start(A),11).length,0);
});
test('PRAEFERENTIA repeats liked variants, novelty is not inherited preference, and native availability gates selection',()=>{
 const a=ready(experience(experience(start(A),3,'renew'),6,'renew'),9),h=context(A,9);
 const c=preferenceCandidates(a,h,9);assert.equal(c.find(x=>x.disposition==='prefer').priority,1/3);
 assert.ok(c.filter(x=>x.novel).every(x=>x.relatedToPreference&&x.disposition==='undetermined'));
 assert.equal(choosePreferredActivity(a,h,9,phys,{curiosity:0,draw:0}).proposal.steps[0].value,2);
 assert.equal(choosePreferredActivity(a,h,9,phys,{curiosity:1,draw:0}).motivation,'novelty');
 assert.equal(choosePreferredActivity(a,h,9,phys,{curiosity:0,draw:0,busy:true}),null);
 const n=openPreferredActivity(a,h,9,phys,{curiosity:0,draw:0});assert.equal(n.trial.proposal.steps[0].value,2);assert.equal(n.motivation,'acquired-preference');
 assert.equal(openPreferredActivity(n.archive,h,9,phys,{curiosity:0,draw:0}).trial,null);
 assert.deepEqual(openPreferredActivity(structuredClone(a),h,9,phys,{curiosity:0,draw:0}),n);
});
test('PRAEFERENTIA history is retained, habituation expires and newer contrary choices can reverse a preference',()=>{
 let a=experience(experience(start(A),3,'renew'),6,'renew');
 a=ready(a,30);assert.equal(preferenceCandidates(a,context(A,30),30).find(x=>x.disposition==='prefer').priority,1);
 for(let t=33;t<57;t+=3)a=experience(a,t,'avoid');
 const p=behavioralPreferences(a,56)[0];assert.equal(p.disposition,'avoid');assert.equal(p.sampleSize,8);assert.equal(a.trials.length,10);
 a=ready(a,58);assert.equal(choosePreferredActivity(a,context(A,58),58,phys,{curiosity:0,draw:0}),null);
});
test('PRAEFERENTIA rejects unobserved, duplicate and foreign appraisals and malformed restore',()=>{
 const a=experience(start(A),3,'renew');
 const event=behavioralAppraisalEvent({observer:A,trialId:'exploration:3',tick:6,context:'discretionary',choice:'avoid'});
 assert.throws(()=>updateExploration(a,A,[event],6));assert.throws(()=>updateExploration(start(A),A,[event],6));
 assert.throws(()=>updateExploration(a,A,[{...event,observer:B}],6));
 const bad=structuredClone(a);bad.trials[0].appraisal.tick=4;assert.throws(()=>assertExploration(bad,A,6));
});
test('PRAEFERENTIA native session private candidate queries restore and do not manufacture preference',()=>{
 const sensor=({observer,tick})=>observer===A?(tick===1?[pattern(A,1,true)]:tick===5?[pattern(A,5),...context(A,5).rows]:[]):[];
 const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);
 for(let t=1;t<=5;t++){s.step();s.capture();}
 assert.deepEqual(s.behavioralPreferences(A),[]);assert.deepEqual(s.preferenceCandidates(B),[]);
 const c=s.preferenceCandidates(A);assert.equal(c.length,3);assert.ok(c.every(x=>x.novel&&x.score===null));
 const cp=s.checkpoint(),v=s.publicView(),restored=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),sensor);
 assert.deepEqual(restored.preferenceCandidates(A),c);assert.deepEqual(restored.checkpoint(),cp);assert.deepEqual(s.publicView(),v);
});

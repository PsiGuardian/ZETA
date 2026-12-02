import test from 'node:test';
import assert from 'node:assert/strict';
import {imitationStepEvent,updateImitation} from '../src/imitatio.mjs';
import {explorationAffordanceEvent} from '../src/exploratio.mjs';
import {motifTree,creationCandidates,openCreation,assertCreations} from '../src/creatio.mjs';
import {PerceptioSession} from '../src/perceptio-session.mjs';
import {ZetaGameBridge} from '../src/game-bridge.js';
const A='w:human:1',B='w:human:2',phys={energy:90,hydration:90,rest:90,satiety:90};
const step=(sequence,index,tick,op,modality,performerId=2)=>imitationStepEvent({observer:A,sequence,subject:'model',tick,performerId,index,length:2,modality,operation:op,parameter:'rate',unit:'Hz',value:3,sigma:.1});
const events=[step('x',0,1,'gesture','movement'),step('x',1,2,'gesture','movement'),step('y',0,3,'tone','sound',1),step('y',1,4,'stone','object',1)];
const aff=(op,tick=5)=>explorationAffordanceEvent({id:'af:'+op+':'+tick,observer:A,subject:'target',tick,operation:op,parameter:'rate',unit:'Hz',min:1,nominal:2,max:2.5});
const history=(tick=5)=>({observer:A,rows:['gesture','tone','stone'].map(op=>aff(op,tick))});
function fixture(){let a=null;for(const r of events)a=updateImitation(a,A,[r],r.tick);return a;}
test('CREATIO exact hierarchical motifs and novel multimodal compositions',()=>{
 const a=fixture(),c=creationCandidates(a,history(),5);
 assert.ok(c.some(x=>x.origin==='interleave'&&x.steps.map(s=>s.operation).join(',')==='gesture,tone,gesture,stone'));
 assert.ok(c.some(x=>x.origin==='concatenate'&&new Set(x.steps.map(s=>s.modality)).size===3));
 const repeat=c.find(x=>x.origin==='repeat'&&x.parts[0]==='x');assert.equal(repeat.tree.kind,'repeat');assert.equal(repeat.tree.count,4);
 assert.deepEqual(motifTree(repeat.steps),repeat.tree);
 assert.ok(c.every(x=>x.steps.length<=16&&x.steps.every(s=>s.value===2.5)&&!x.executionAuthorized));
});
test('CREATIO current own affordances required, ambiguous and foreign excluded',()=>{
 const a=fixture(),h=history();
 assert.ok(creationCandidates(a,{observer:A,rows:[aff('gesture')]},5).every(x=>x.parts.every(p=>p==='x')));
 assert.deepEqual(creationCandidates(a,history(4),5),[]);
 assert.deepEqual(creationCandidates(a,{observer:A,rows:[aff('gesture'),{...aff('gesture'),id:'conflict'}]},5),[]);
 assert.throws(()=>creationCandidates(a,{...h,observer:B},5));
});
test('CREATIO voluntary private archive, no duplicate proposals, exact restore and historical validation',()=>{
 const a=fixture(),h=history(),opts={curiosity:1,draw:0};
 assert.equal(openCreation(a,null,null,h,5,phys,{...opts,controlled:true}).creation,null);
 assert.equal(openCreation(a,null,null,h,5,phys,{curiosity:0,draw:0}).creation,null);
 const n=openCreation(a,null,null,h,5,phys,opts);assert.ok(n.creation);assert.equal(openCreation(a,null,n.archive,h,5,phys,opts).creation,null);
 const later=openCreation(a,null,n.archive,history(6),6,phys,opts);assert.ok(later.creation);assert.notDeepEqual(later.creation.proposal.steps,n.creation.proposal.steps);
 assert.deepEqual(openCreation(a,null,structuredClone(n.archive),history(6),6,phys,opts),later);
 const bad=structuredClone(later.archive);bad.rows[0].proposal.steps[0].value=100;assert.throws(()=>assertCreations(bad,a,6));
});
test('CREATIO native session private candidates survive memory eviction and checkpoint restore',()=>{
 const sensor=({observer,tick})=>observer===A?[...events,...history().rows].filter(r=>r.tick===tick):[];
 const s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor,{limit:3});
 for(let t=1;t<=5;t++){s.step();s.capture();}
 const c=s.creationCandidates(A);assert.ok(c.length>0);assert.deepEqual(s.creationCandidates(B),[]);
 const selected=s.openCreation(A,{curiosity:1,draw:0});
 // Native vital/control policy may refuse; an accepted proposal is never execution.
 if(selected)assert.equal(s.privateCreations(A).length,1);
 const cp=s.checkpoint(),v=s.publicView(),restored=PerceptioSession.restore(cp,x=>ZetaGameBridge.restore(x),sensor);
 assert.deepEqual(restored.creationCandidates(A),c);assert.deepEqual(restored.privateCreations(A),s.privateCreations(A));assert.deepEqual(restored.checkpoint(),cp);assert.deepEqual(s.publicView(),v);
});

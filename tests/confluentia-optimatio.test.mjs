import test from 'node:test';import assert from 'node:assert/strict';
import {imitationStepEvent,updateImitation} from '../src/imitatio.mjs';
import {explorationAffordanceEvent} from '../src/exploratio.mjs';
import {confluenceCandidates,chooseConfluence} from '../src/confluentia.mjs';
import {optimizeMethods} from '../src/optimatio.mjs';
import {learnFabricationExperience} from '../src/fab-c23-learning.mjs';
const A='w:human:1',phys={energy:90,hydration:90,rest:90,satiety:90};
test('CONFLUENTIA combines only separately witnessed peer motifs under present affordances',()=>{
 const event=(id,t,performerId,operation,modality)=>imitationStepEvent({observer:A,sequence:id,subject:'place',tick:t,performerId,index:0,length:1,modality,operation,parameter:'rate',unit:'Hz',value:3});
 let a=null;for(const e of [event('a',1,2,'gesture','movement'),event('b',2,3,'tone','sound'),event('c',3,2,'step','movement')])a=updateImitation(a,A,[e],e.tick);
 const h={observer:A,rows:['gesture','tone','step'].map(operation=>explorationAffordanceEvent({id:'af-'+operation,observer:A,subject:'place',tick:4,operation,parameter:'rate',unit:'Hz',min:1,nominal:2,max:2.5}))};
 const c=confluenceCandidates(a,h,4);assert.ok(c.length>0);assert.ok(c.every(x=>new Set(x.origins.map(o=>o.performerId)).size===2&&x.steps.every(s=>s.value===2.5)&&!x.executionAuthorized));
 assert.equal(chooseConfluence(a,h,4,phys,{curiosity:1,draw:0,controlled:true}),null);assert.deepEqual(confluenceCandidates(a,{...h,rows:[]},4),[]);
});
const ref={id:'matrix',revision:1},c={targets:[{ref,sizeMm:[5,5,10]},{ref,sizeMm:[5,10,10]}],stock:[{kind:'piece',parts:[{ref,massG:100,shape:{kind:'cuboid',sizeMm:[10,10,10]},waste:false}]}],energyUJ:1000,capabilities:['cut','assemble'],materialDigest:'a'.repeat(64),policyDigest:'b'.repeat(64)};
test('OPTIMATIO target order, exact-context costs, cross-budget evidence stays separate',()=>{
 const d=optimizeMethods(null,c,1);assert.ok(d.candidates.length>0);assert.ok(d.candidates.every(x=>x.remainingMassG==='25'&&!x.executionAuthorized));assert.ok(d.visited<=4096);
 const m=d.candidates[0].method,row={contract:'FAB-C23-observation-v1',id:'r',observer:A,tick:1,provenance:'1'.repeat(64),context:c,method:m,status:'native-inventory-realized-in-sandbox',committed:m.length,workSpentUJ:'100',refusal:null,missing:[]};
 const a=learnFabricationExperience(null,A,row,1);assert.equal(optimizeMethods(a,c,1).candidates[0].minimumObservedWorkUJ,'100');
 const other=optimizeMethods(a,{...c,energyUJ:999},1);assert.ok(other.candidates.every(x=>x.minimumObservedWorkUJ===null));assert.equal(other.budgetEvidence.length,1);assert.deepEqual(optimizeMethods(a,c,1),optimizeMethods(a,c,1));
});

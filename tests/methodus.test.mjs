import test from 'node:test';import assert from 'node:assert/strict';
import {discoverFabricationMethods,methodusReport} from '../src/methodus.mjs';
import {learnFabricationExperience} from '../src/fab-c23-learning.mjs';
const ref={id:'matrix',revision:1},c={targets:[{ref,sizeMm:[5,5,10]},{ref,sizeMm:[5,5,10]}],stock:[{kind:'piece',parts:[{ref,massG:100,shape:{kind:'cuboid',sizeMm:[10,10,10]},waste:false}]}],energyUJ:1000,capabilities:['cut','assemble'],materialDigest:'a'.repeat(64),policyDigest:'b'.repeat(64)};
test('METHODUS discovers alternative cuts and reuse of offcuts with exact integer mass',()=>{
 const d=discoverFabricationMethods(c);assert.ok(d.candidates.length>=2);assert.ok(d.candidates.every(x=>x.method.at(-1).kind==='assemble'&&x.remainingPieces.reduce((s,p)=>s+p.mass,0)===50&&!x.executionAuthorized));assert.ok(d.candidates.some(x=>x.method[0].axis===0));assert.ok(d.candidates.some(x=>x.method[0].axis===1));
 assert.equal(discoverFabricationMethods({...c,capabilities:['assemble']}).candidates.length,0);assert.equal(discoverFabricationMethods({...c,stock:[{...c.stock[0],parts:[{...c.stock[0].parts[0],massG:99}]}]}).candidates.length,0);assert.equal(discoverFabricationMethods(c,{budget:1}).truncated,true);assert.deepEqual(discoverFabricationMethods(c),d);
});
test('METHODUS observed costs and refusals retained without generalizing across changed contexts',()=>{
 const m=discoverFabricationMethods(c).candidates[0].method,A='w:human:1';
 const row={contract:'FAB-C23-observation-v1',id:'r',observer:A,tick:1,provenance:'1'.repeat(64),context:c,method:m,status:'native-inventory-realized-in-sandbox',committed:m.length,workSpentUJ:'100',refusal:null,missing:[]};
 const a=learnFabricationExperience(null,A,row,1),d=methodusReport(a,c,1);assert.deepEqual(d.candidates[0].method,m);assert.equal(d.candidates[0].minimumObservedWorkUJ,'100');
 assert.ok(methodusReport(a,{...c,energyUJ:999},1).candidates.every(x=>x.minimumObservedWorkUJ===null));
});

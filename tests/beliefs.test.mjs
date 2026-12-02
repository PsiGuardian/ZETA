import test from 'node:test';import assert from 'node:assert/strict';import {fuseIndependent} from '../src/perceptio-beliefs.mjs';
test('equal uncertainties give average and reduced uncertainty',()=>{const r=fuseIndependent([{id:'a',value:2,sigma:1},{id:'b',value:4,sigma:1}]);assert.equal(r.mean,3);assert.ok(Math.abs(r.sigma-Math.SQRT1_2)<1e-12);});
test('precision weighting and extreme scale remain finite',()=>{const r=fuseIndependent([{id:'a',value:2,sigma:1e-100},{id:'b',value:4,sigma:1e100}]);assert.equal(r.mean,2);assert.equal(r.sigma,1e-100);});
test('duplicate and invalid evidence rejected',()=>{const a={id:'a',value:2,sigma:1};assert.throws(()=>fuseIndependent([a,a]));assert.throws(()=>fuseIndependent([{...a,sigma:0}]));assert.throws(()=>fuseIndependent([]));});

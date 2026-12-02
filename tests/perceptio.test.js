import test from 'node:test';
import assert from 'node:assert/strict';
import {Perceptio} from '../src/perceptio.js';
const row = (id='a', observedTick=1) => ({id, observer:'human:1', subject:'object:1', property:'length', unit:'m', value:2, uncertainty:.1, observedTick});
test('observation strips hidden metadata and isolates copies', () => {
  const p = new Perceptio('human:1');
  p.observe({...row(), psiSource:'hidden'});
  const r = p.latest('object:1','length','m');
  assert.deepEqual(r,row()); r.value=99;
  assert.equal(p.observations()[0].value,2);
  assert.equal(p.latest('object:1','length','cm'),null);
});
test('bounded memory, duplicate and stale handling', () => {
  const p = new Perceptio('human:1',2);
  assert.equal(p.observe(row()),true); assert.equal(p.observe(row()),false);
  p.observe(row('b',2)); p.observe(row('c',3));
  assert.deepEqual(p.observations().map(r=>r.id),['b','c']);
  assert.throws(()=>p.observe(row('d',2)),/stale/);
});
test('reject invalid measurements and foreign observers', () => {
  const p = new Perceptio('human:1');
  for(const patch of [{observer:'human:2'},{value:NaN},{uncertainty:-1},{observedTick:1.5}]) assert.throws(()=>p.observe({...row(),...patch}));
  assert.deepEqual(p.observations(),[]);
});

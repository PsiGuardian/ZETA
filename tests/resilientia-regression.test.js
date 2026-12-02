import test from 'node:test';
import assert from 'node:assert/strict';
import {newResilience, assertResilience, rememberResilienceAction, observeResilience, resilienceBias} from '../src/resilientia.js';

test('RESILIENTIA consumes a pending observation only once', () => {
  const r = newResilience();
  rememberResilienceAction(r, 2, true);
  observeResilience(r, 0.75, 0.25);
  const snapshot = structuredClone(r);
  observeResilience(r, 0, 1);
  assert.deepEqual(r, snapshot);
  assert.equal(r.counts[2], 1);
});

test('RESILIENTIA remains bounded after saturation and reversal', () => {
  const r = newResilience();
  for (let i=0;i<128;i++) {
    rememberResilienceAction(r, 0, true);
    observeResilience(r, 1, 0);
  }
  assert.equal(r.counts[0], 64);
  assert.equal(r.means[0], 1);
  for (let i=0;i<512;i++) {
    rememberResilienceAction(r, 0, true);
    observeResilience(r, 0, 1);
  }
  assert.equal(r.counts[0], 64);
  assert.ok(r.means[0] < -0.99);
  assert.equal(resilienceBias(r, 0), 0);
  assertResilience(r);
});

test('RESILIENTIA rejects invalid feedback without changing memory', () => {
  const r = newResilience();
  rememberResilienceAction(r, 1, true);
  const snapshot = structuredClone(r);
  for (const x of [NaN, Infinity, -0.1, 1.1]) {
    assert.throws(() => observeResilience(r, x, 0));
    assert.deepEqual(r, snapshot);
  }
});

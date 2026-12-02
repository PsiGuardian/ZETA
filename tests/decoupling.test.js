import {RELEASE_VERSION as EXPECTED_HYDROS} from '../../HYDROS/release.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ZetaEngine,DiscoveryEngine,MatterEngine,getPhysicsPort,HYDROS_VERSION,MODES} from '../src/index.js';
test('single injected provider and compatibility facade',()=>{assert.equal(DiscoveryEngine,MatterEngine);assert.equal(HYDROS_VERSION,getPhysicsPort().implementationVersion);assert.equal(HYDROS_VERSION,EXPECTED_HYDROS);});
test('ZETA legacy cells view cannot change physical stock',()=>{const e=new ZetaEngine();e.enableMatter();const s=e.snapshot();e._matter.cells[0].stockG[0]=99999;assert.deepEqual(e.snapshot(),s);});
test('0.6.0 schema restores both ledgers and continues deterministically',()=>{for(const mode of MODES){const e=new ZetaEngine({mode});e.enableEntropy();e.enableMatter();e.step(64);const s=e.snapshot();s.version='0.6.0';const r=ZetaEngine.restore(s);e.step(32);r.step(32);assert.deepEqual(r.snapshot(),e.snapshot());}});

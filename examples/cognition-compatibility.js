import {ZetaEngine,MODES} from '../src/index.js';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const dir=process.argv[2];if(!dir)throw Error('Usage: cognition-compatibility.js path-to-0.6.1');const {ZetaEngine:Old}=await import(pathToFileURL(resolve(dir,'src/index.js')));let states=0,resumes=0;
for(const mode of MODES)for(const policy of ['random','adaptive']){const a=new Old({mode,seed:27}),b=new ZetaEngine({mode,seed:27});for(const e of [a,b]){e.enableMatter({policy});e.enableEntropy();}for(let i=0;i<3;i++){a.step(24);b.step(24);const x=a.snapshot(),y=b.snapshot();assert.deepEqual({...x,version:y.version},y);states++;const r=ZetaEngine.restore(x);assert.deepEqual(r.snapshot(),y);resumes++;}}
console.log(JSON.stringify({reference:'0.6.1',modes:MODES.length,policies:2,states,resumes},null,2));

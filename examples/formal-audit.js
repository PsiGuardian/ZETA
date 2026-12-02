import {mkdirSync,writeFileSync} from 'node:fs';
import {thetaWindow} from '../src/theta.js';
import {auditThetaWindow} from '../src/formal-audit.js';
import {grhWitness,grhOffset,verifyGrhWitness} from '../src/grh.js';
import assert from 'node:assert/strict';
const windows=[];let witnesses=0,offsets=0;
for(const kind of ['schoenfeld','leeNosal'])for(const epoch of [0,1,7,31,127,511,2047,4999,9999])for(const period of [2,16,64]){
  const w=thetaWindow(epoch,period,kind);const a=auditThetaWindow(w,256);assert.ok(a.certified,JSON.stringify(a));windows.push({kind,epoch,...a});
}
function primeIndependent(n){const p=BigInt(n);if(p<2n)return false;if(p%2n===0n)return p===2n;for(let d=3n;d*d<=p;d+=2n)if(p%d===0n)return false;return true;}
for(const n of [144,145,256,257,511,1024,4096,8191,16384,32768,65536,80255,100000])for(let a=1;a<=6;a++){
  const w=grhWitness(n,a);assert.ok(verifyGrhWitness(w)&&primeIndependent(w.prime));assert.ok(w.prime>n*n&&w.prime<w.upper&&w.prime%7===a);witnesses++;
  for(let period=2;period<=64;period++){const k=grhOffset(w,period);assert.ok(k>=0&&k<period);offsets++;}
}
const summary={windows:windows.length,gridPoints:windows.reduce((n,w)=>n+w.period+1,0),rankComparisons:windows.reduce((n,w)=>n+(w.period+1)*w.n,0),witnesses,offsets,certifiedWindows:windows.filter(w=>w.certified).length,leanCompiled:false};
mkdirSync('results/formal',{recursive:true});writeFileSync('results/formal/audit.json',JSON.stringify({summary,windows},null,2)+'\n');console.log(summary);

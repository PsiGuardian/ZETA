// Bounded observational action learning. No access to wave provenance or physical solver.
const N=6, LIMIT=64;
const ok=(b)=>{if(!b)throw Error('Invalid RESILIENTIA memory');};
export const newResilience=()=>({version:1,pending:null,counts:Array(N).fill(0),means:Array(N).fill(0)});
export function assertResilience(r){ok(r?.version===1&&(r.pending===null||Number.isInteger(r.pending)&&r.pending>=0&&r.pending<N)&&Array.isArray(r.counts)&&r.counts.length===N&&r.counts.every(n=>Number.isInteger(n)&&n>=0&&n<=LIMIT)&&Array.isArray(r.means)&&r.means.length===N&&r.means.every((n,i)=>Number.isFinite(n)&&Math.abs(n)<=1&&(r.counts[i]>0||n===0)));return true;}
export function rememberResilienceAction(r,i,eligible){assertResilience(r);r.pending=eligible&&Number.isInteger(i)&&i>=0&&i<N?i:null;}
export function observeResilience(r,before,after){assertResilience(r);ok([before,after].every(x=>Number.isFinite(x)&&x>=0&&x<=1));if(r.pending===null)return;const i=r.pending,n=Math.min(LIMIT,r.counts[i]+1);r.means[i]+=(before-after-r.means[i])/n;r.counts[i]=n;r.pending=null;assertResilience(r);}
// Require comparative experience: no privileged default action; small signed bias.
export function resilienceBias(r,i){assertResilience(r);if(r.counts[i]<3)return 0;const others=r.means.filter((_,j)=>j!==i&&r.counts[j]>=3);if(!others.length)return 0;return .25*(r.means[i]-others.reduce((a,b)=>a+b,0)/others.length);}

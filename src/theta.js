/** RH-based explicit envelopes, numerical implementation (not interval arithmetic). */
export const THETA_MAX=2**21;
export const THETA_TOLERANCE=.25;
export const THETA_MODES=Object.freeze(['theta-control','theta-schoenfeld','theta']);
export const THETA_CONTRACTS=Object.freeze({schoenfeld:'ZETA-THETA-001',leeNosal:'ZETA-THETA-002'});
let prefix;
function table(){
  if(prefix)return prefix;
  const composite=new Uint8Array(THETA_MAX+1),values=new Float64Array(THETA_MAX+1);
  let sum=0,c=0;
  for(let i=2;i<=THETA_MAX;i++){
    if(!composite[i]){if(i*i<=THETA_MAX)for(let j=i*i;j<=THETA_MAX;j+=i)composite[j]=1;
      const y=Math.log(i)-c,t=sum+y;c=(t-sum)-y;sum=t;}
    values[i]=sum;
  }
  prefix=values;return prefix;
}
export function chebyshevTheta(x){if(!Number.isSafeInteger(x)||x<0||x>THETA_MAX)throw new RangeError('theta integer domain');return table()[x];}
export function thetaBound(x,kind='leeNosal'){
  const min=kind==='schoenfeld'?599:kind==='leeNosal'?2657:Infinity;
  if(!Number.isFinite(x)||x<min||x>THETA_MAX)throw new RangeError('theta bound domain');
  const l=Math.log(x);return Math.sqrt(x)*l*(kind==='schoenfeld'?l:l-Math.log(l))/(8*Math.PI);
}
const cache=new Map();
/** Dyadic expansion until the RH envelope implies Kolmogorov distance <= tolerance. */
export function thetaWindow(epoch,period,kind='leeNosal'){
  if(!Number.isInteger(epoch)||epoch<0||epoch>9999||!Number.isInteger(period)||period<2||period>64||!Object.hasOwn(THETA_CONTRACTS,kind))throw new RangeError('theta coordinates');
  const key=`${epoch}:${period}:${kind}`;if(cache.has(key))return cache.get(key);
  const a=4096+64*epoch;let stride=128,b,L,E,delta;
  do{L=stride*period;b=a+L;E=thetaBound(b,kind);delta=L>2*E?2*E/(L-2*E):Infinity;if(delta>THETA_TOLERANCE)stride*=2;}while(delta>THETA_TOLERANCE);
  const base=chebyshevTheta(a),mass=chebyshevTheta(b)-base;
  if(!(mass>0))throw new Error('Empty theta window');
  const cdf=Array.from({length:period+1},(_,j)=>(chebyshevTheta(a+j*stride)-base)/mass);
  const observed=Math.max(...cdf.map((v,j)=>Math.abs(v-j/period)));
  if(observed>delta+1e-10)throw new Error('THETA numerical contract violation');
  const result=Object.freeze({contract:THETA_CONTRACTS[kind],kind,a,b,stride,period,mass,delta,observed,cdf:Object.freeze(cdf)});
  if(cache.size>=16384)cache.clear();cache.set(key,result);return result;
}
/** Stratified midpoint quantiles. The returned event is in the first CDF bin
 * whose right endpoint >= u. For N ranks the CDF discrepancy is <= 1/(2N). */
export function thetaOffset(window,rank,n){
  if(!Number.isInteger(n)||n<1||!Number.isInteger(rank)||rank<0||rank>=n)throw new RangeError('theta rank');
  const u=(rank+.5)/n;
  for(let j=1;j<=window.period;j++)if(u<=window.cdf[j])return j-1;
  throw new Error('theta CDF did not reach one');
}
export function thetaDiagnostics(window,n){
  if(!Number.isInteger(n)||n<1)throw new RangeError('theta population of cells');
  const counts=Array(window.period).fill(0);for(let r=0;r<n;r++)counts[thetaOffset(window,r,n)]++;
  let cumulative=0;const actual=counts.map((v,j)=>{cumulative+=v;return cumulative-n*(j+1)/window.period;});
  const prefixError=Math.max(...actual.map(Math.abs));
  return {counts,prefixError,prefixBound:n*window.delta+.5,intervalBound:2*n*window.delta+1};
}

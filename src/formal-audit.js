/** Independent exact-integer audit. No dependency on floating-point log/sqrt.
 * Fixed point intervals: [lo/S,hi/S]. Not a Lean refinement certificate. */
export const SCALE=10n**24n;
const ceil=(a,b)=>(a+b-1n)/b;
const terms=24;
function logRatio(a,b){ // ln(a/b), 1 <= a/b <= 2
  if(a<b||a>2n*b||b<=0n)throw RangeError('log ratio');
  const u=a-b,v=a+b,u2=u*u,v2=v*v;
  let num=u,den=v,lo=0n,hi=0n;
  for(let k=0;k<terms;k++){
    const d=den*BigInt(2*k+1),n=2n*SCALE*num;
    lo+=n/d;hi+=ceil(n,d);num*=u2;den*=v2;
  }
  hi+=ceil(2n*SCALE*num*v2,den*BigInt(2*terms+1)*(v2-u2));
  return [lo,hi];
}
const log2=logRatio(2n,1n);
export function logInterval(n){if(!Number.isSafeInteger(n)||n<1)throw RangeError('positive safe integer');const a=BigInt(n),k=BigInt(a.toString(2).length-1),b=1n<<k;const [lo,hi]=logRatio(a,b);return [lo+k*log2[0],hi+k*log2[1]];}
let primes;
function primeTable(){if(primes)return primes;const max=2**21,s=new Uint8Array(max+1);primes=[];for(let i=2;i<=max;i++){if(s[i])continue;primes.push(i);if(i*i<=max)for(let j=i*i;j<=max;j+=i)s[j]=1;}return primes;}
/** Certifies the finite window CDF at grid points, every emitted quantile,
 * and the 1/4 discrepancy contract without invoking RH or Float64 logs. */
export function auditThetaWindow(w,n){
  if(!Number.isSafeInteger(w.a)||!Number.isSafeInteger(w.b)||w.a<1||w.b>2**21||!Number.isSafeInteger(w.period)||w.period<2||w.period>64||!Number.isSafeInteger(w.stride)||w.stride<1||w.b!==w.a+w.period*w.stride||!Number.isSafeInteger(n)||n<1||n>256)throw RangeError('audit domain');
  const cdf=[[0n,0n]];let lo=0n,hi=0n,j=1;
  for(const p of primeTable()){if(p<=w.a)continue;if(p>w.b)break;while(p>w.a+j*w.stride){cdf.push([lo,hi]);j++;}const [l,h]=logInterval(p);lo+=l;hi+=h;}
  while(cdf.length<=w.period)cdf.push([lo,hi]);if(lo===0n)throw Error('empty window');
  const P=BigInt(w.period),N=BigInt(n);let gridCertified=true,quantilesCertified=true,match=true;const counts=[];
  for(let j=0;j<=w.period;j++){
    const J=BigInt(j),[l,h]=cdf[j];
    // lower l/hi, upper h/lo; exact endpoint CDF=1.
    const [cl,ch,dl,dh]=j===w.period?[1n,1n,1n,1n]:[l,h,hi,lo];
    if(4n*P*cl< (4n*J-P)*dl||4n*P*ch>(4n*J+P)*dh)gridCertified=false;
    let count=0;
    for(let r=0;r<n;r++){const q=BigInt(2*r+1),d=2n*N;
      if(d*cl>=q*dl)count++;else if(d*ch>=q*dh){quantilesCertified=false;}
    }
    counts.push(count);
    if(w.cdf){let runtimeCount=0;for(let r=0;r<n;r++)if((r+.5)/n<=w.cdf[j])runtimeCount++;if(count!==runtimeCount)match=false;}
  }
  // Prefix count bound N/4 + 1/2, by cross multiplication.
  const prefixCertified=counts.every((c,j)=>{const x=BigInt(c)*P-N*BigInt(j);return 4n*(x<0n?-x:x)<=P*(N+2n);});
  return {a:w.a,b:w.b,period:w.period,n,gridCertified,quantilesCertified,match,prefixCertified,counts,certified:gridCertified&&quantilesCertified&&match&&prefixCertified};
}
/** Exact s=2 finite Euler excess for rational capabilities c_i=m_i/d. */
export function eulerExcessExact(m,d=100n){if(typeof d!=='bigint'||d<=0n||!Array.isArray(m)||m.length!==6||m.some(x=>typeof x!=='bigint'||x<0n||x>d))throw RangeError('Euler domain');let a=1n,b=1n;for(let i=0;i<6;i++){const p=[2n,3n,5n,7n,11n,13n][i];a*=d*p*p;b*=d*p*p-m[i];}return {numerator:a-b,denominator:b};}

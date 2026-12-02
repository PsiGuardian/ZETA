/** ZETA-GRH-001: Dudek–Grenié–Molteni (2019), Cor. 1.4; q=7.
 * GRH premise: Alpöge (2026-11-20), external Lean verification.
 * All witness arithmetic below is exact within the declared integer domain.
 */
export const GRH_CONTRACT = Object.freeze({id:'ZETA-GRH-001',modulus:7,phi:6,minN:144,maxN:100000,reference:'Dudek–Grenié–Molteni, Cor. 1.4, doi:10.1142/S1793042119500441',premise:'GRH for Dirichlet L-functions, Alpöge 2026-11-20; external verification, not locally compiled'});
// bitLength(t) > ln(t) for positive integers, because ln(t)<log2(t)+1.
export function bitLength(t){if(!Number.isSafeInteger(t)||t<1)throw new RangeError('bitLength domain');return t.toString(2).length;}
export function grhWindow(n){
  if(!Number.isSafeInteger(n)||n<144||n>100000)throw new RangeError('GRH n outside [144,100000]');
  // 144 > 48 ln(7). Replace ln(7n) with integer upper bound bitLength(7n).
  const lower=n*n, upper=(n+6*(12+2*bitLength(7*n)))**2;
  return {n,lower,upper,modulus:7};
}
const LIMIT=101000;
const sieve=new Uint8Array(LIMIT+1), factors=[];
for(let i=2;i<=LIMIT;i++)if(!sieve[i]){factors.push(i);if(i*i<=LIMIT)for(let j=i*i;j<=LIMIT;j+=i)sieve[j]=1;}
export function isPrimeExact(p){
  if(!Number.isSafeInteger(p)||p<2||p>LIMIT*LIMIT)return false;
  for(const d of factors){if(d*d>p)return true;if(p%d===0)return p===d;}return true;
}
const cache=new Map();
export function grhWitness(n,a){
  if(!Number.isInteger(a)||a<1||a>6)throw new RangeError('GRH residue must be 1..6');
  const w=grhWindow(n), key=n*7+a;
  if(cache.has(key))return cache.get(key);
  let p=w.lower+1; p+=(a-p%7+7)%7;
  for(;p<w.upper;p+=7)if(isPrimeExact(p)){
    const result=Object.freeze({...w,residue:a,prime:p,gap:p-w.lower,contract:GRH_CONTRACT.id});
    if(cache.size>=65536)cache.clear();cache.set(key,result);return result;
  }
  throw new Error('ZETA-GRH-001: witness not found; no fallback allowed');
}
export function verifyGrhWitness(w){try{
  const expected=grhWindow(w.n);
  return w.contract===GRH_CONTRACT.id&&w.modulus===7&&w.lower===expected.lower&&w.upper===expected.upper&&Number.isInteger(w.residue)&&w.residue>=1&&w.residue<=6&&Number.isSafeInteger(w.prime)&&w.prime>w.lower&&w.prime<w.upper&&w.prime%7===w.residue&&w.gap===w.prime-w.lower&&isPrimeExact(w.prime);
}catch{return false;}}
/** Dyadic compression (a design choice, not a theorem about biology). */
export function grhOffset(w,period){if(!verifyGrhWitness(w)||!Number.isInteger(period)||period<2||period>64)throw new RangeError('Invalid witness or period');return Math.floor(period*(bitLength(w.gap)-1)/bitLength(w.upper-w.lower));}

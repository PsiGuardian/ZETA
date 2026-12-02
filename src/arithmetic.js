import {THETA_MODES,thetaWindow,thetaOffset} from './theta.js';
import {grhWitness,grhOffset} from './grh.js';
/** Deterministic keyed random variates; non-cryptographic, 32-bit. */
export function uniform(seed, ...keys) {
  let h = seed >>> 0;
  for (const k of keys) {
    h ^= (k >>> 0) + 0x9e3779b9; h = Math.imul(h ^ h >>> 16, 0x21f0aaad); h = Math.imul(h ^ h >>> 15, 0x735a2d97); h ^= h >>> 15;
  }
  return (h >>> 0) / 4294967296;
}
export const MODES=Object.freeze(['random','prime','zeta','spectral-control','grh-control','grh',...THETA_MODES]);
export const CATEGORIES = Object.freeze(['explore','experiment','communicate','cooperate','rest','reproduce']);
// Imaginary parts of the first 16 positive nontrivial zeros, rounded.
export const ZEROS = Object.freeze([14.134725,21.022040,25.010858,30.424876,32.935062,37.586178,40.918719,43.327073,48.005151,49.773832,52.970321,56.446248,59.347044,60.831779,65.112544,67.079811]);
const weights = ZEROS.map(g=>1/Math.hypot(.5,g));
export function zetaField(u, modes=16, surrogate=false) {
  if (!Number.isFinite(u) || !Number.isInteger(modes) || modes<1 || modes>16) throw new RangeError('Invalid spectral parameters');
  let s=0,w=0; for(let i=0;i<modes;i++){s+=weights[i]*Math.cos((ZEROS[i]+(surrogate?(i%2===0?1.31:-1.31):0))*u);w+=weights[i];} return s/w;
}
const primes=[2,3,5]; let next=11;
export function primeAt(i) {
  if (!Number.isSafeInteger(i)||i<0||i>2_000_000) throw new RangeError('Prime index out of bounds');
  while(primes.length<=i){let p=next;next+=2;let ok=true;for(const q of primes){if(q*q>p)break;if(p%q===0){ok=false;break;}}if(ok&&p%7!==0)primes.push(p);}
  return primes[i];
}
const rankCache=new Map();
function thetaRank(seed,epoch,n,cell){
  const key=`${seed}:${epoch}:${n}`;
  if(!rankCache.has(key)){
    const order=Array.from({length:n},(_,i)=>i).sort((a,b)=>uniform(seed,26,epoch,a)-uniform(seed,26,epoch,b)||a-b);
    const ranks=Array(n);order.forEach((v,i)=>ranks[v]=i);
    if(rankCache.size>=4096)rankCache.clear();rankCache.set(key,ranks);
  }
  return rankCache.get(key)[cell];
}
export function opportunity(config, epoch, cell) {
  const {seed,mode,width,height,period,modes,beta}=config;
  const n=width*height, start=epoch*period;
  const draw=uniform(seed,21,epoch,cell), offsetSeed=Math.floor(uniform(seed,22)*1024);
  if(mode==='grh'||mode==='grh-control'||THETA_MODES.includes(mode)){
    // Permutation per cell and six-epoch block. Both modes share exactly the categories.
    const block=Math.floor(epoch/6), order=[1,2,3,4,5,6].sort((a,b)=>uniform(seed,25,block,cell,a)-uniform(seed,25,block,cell,b)||a-b);
    const residue=order[epoch%6];
    if(THETA_MODES.includes(mode)){
      const rank=thetaRank(seed,epoch,n,cell);
      if(mode==='theta-control')return {cell,epoch,tick:start+Math.ceil(period*(rank+.5)/n)-1,category:CATEGORIES[residue-1],prime:null};
      const window=thetaWindow(epoch,period,mode==='theta'?'leeNosal':'schoenfeld');
      const offset=thetaOffset(window,rank,n);
      return {cell,epoch,tick:start+offset,category:CATEGORIES[residue-1],prime:null,theta:{contract:window.contract,a:window.a,b:window.b,delta:window.delta,observed:window.observed,rank,n}};
    }
    if(mode==='grh-control')return {cell,epoch,tick:start+Math.floor(draw*period),category:CATEGORIES[residue-1],prime:null};
    const arithmeticN=256+epoch*8+(cell%8),witness=grhWitness(arithmeticN,residue);
    return {cell,epoch,tick:start+grhOffset(witness,period),category:CATEGORIES[residue-1],prime:witness.prime,witness};
  }
  const prime=mode==='random'?null:primeAt(offsetSeed+epoch*n+cell);
  const category=prime===null?Math.floor(uniform(seed,23,epoch,cell)*6):prime%7-1;
  let offset=Math.floor(draw*period);
  if(mode==='zeta'||mode==='spectral-control'){
    const phase=uniform(seed,24,cell)*17;
    const w=Array.from({length:period},(_,j)=>Math.exp(beta*zetaField((start+j)/32+phase,modes,mode==='spectral-control')));
    let target=draw*w.reduce((a,b)=>a+b,0);offset=period-1;
    for(let j=0;j<period;j++){target-=w[j];if(target<0){offset=j;break;}}
  }
  return {cell,epoch,tick:start+offset,category:CATEGORIES[category],prime};
}

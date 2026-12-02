// Native, bounded predictive hypotheses over an experienced episode. No source truth.
export const INTERPRETATIO_KINDS=Object.freeze(['visual','auditory','recall']);
export const INTERPRETATIO_MODELS=Object.freeze(['local','recurrent','sporadic']);
const MAX=64;
export const canInterpret=r=>INTERPRETATIO_KINDS.includes(r.kind);
export function newInquiry(){return {counts:[0,0,0,0],lastTest:null,comparison:null};}
// counts: local positive, local negative, elsewhere positive, elsewhere negative.
export function probabilities(q){const likelihoods=[[.75,.25,.25,.75],[.5,.5,.5,.5],[.1,.9,.1,.9]];
 const logs=likelihoods.map(row=>row.reduce((sum,p,i)=>sum+q.counts[i]*Math.log(p),0));const max=Math.max(...logs),w=logs.map(x=>Math.exp(x-max)),z=w.reduce((a,b)=>a+b,0);return w.map(x=>x/z);}
export function preferred(q){const p=probabilities(q);return INTERPRETATIO_MODELS[p.indexOf(Math.max(...p))];}
// Select before perception and action resolution; no same-tick hindsight.
export function inquiryTarget(records){return records.filter(r=>r.inquiry&&r.inquiry.counts.reduce((a,b)=>a+b,0)<MAX).sort((a,b)=>a.heardTick-b.heardTick||a.key.localeCompare(b.key,'en'))[0]??null;}
export function observeTrial(r,t,cell,positive){const q=r.inquiry;if(!q||q.counts.reduce((a,b)=>a+b,0)>=MAX)return;const local=cell===r.cell;q.counts[(local?0:2)+(positive?0:1)]++;q.lastTest={tick:t,cell,positive};}
// Comparison is testimony about a model, not an independent trial or a posterior update.
export function compareInquiry(r,other,peer,t){if(!r.inquiry||!other.inquiry)return;r.inquiry.comparison={peer,tick:t,model:preferred(other.inquiry),counts:[...other.inquiry.counts]};}
export function assertInquiry(r,a,s,c){const q=r.inquiry;if(!canInterpret(r)){if(q!==undefined)throw Error('Unexpected INTERPRETATIO');return;}const counts=x=>Array.isArray(x)&&x.length===4&&x.every(n=>Number.isSafeInteger(n)&&n>=0)&&x.reduce((a,b)=>a+b,0)<=MAX;
 if(!q||Object.keys(q).sort().join(',')!=='comparison,counts,lastTest'||!counts(q.counts))throw Error('Invalid INTERPRETATIO inquiry');const n=q.counts.reduce((a,b)=>a+b,0),v=q.lastTest;
 if(n===0?v!==null:(!v||!Number.isSafeInteger(v.tick)||v.tick<=r.heardTick||v.tick>=s.tick||!Number.isInteger(v.cell)||v.cell<0||v.cell>=c.width*c.height||typeof v.positive!=='boolean'||q.counts[(v.cell===r.cell?0:2)+(v.positive?0:1)]===0))throw Error('Invalid INTERPRETATIO trial');
 const m=q.comparison;if(m!==null&&(!m||!Number.isSafeInteger(m.peer)||m.peer<=0||m.peer>=s.nextId||m.peer===a.id||!Number.isSafeInteger(m.tick)||m.tick<=r.heardTick||m.tick>=s.tick||!counts(m.counts)||m.model!==preferred(m)))throw Error('Invalid INTERPRETATIO comparison');}

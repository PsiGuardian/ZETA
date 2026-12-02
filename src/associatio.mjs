// ASSOCIATIO: derive personal, tentative action/outcome associations from admitted PERCEPTIO events.
// No physical executor, global knowledge, hidden provenance or causal assertion.
const check=b=>{if(!b)throw new RangeError('ASSOCIATIO invalid evidence');};
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const probability=x=>Number.isFinite(x)&&x>=0&&x<=1;
const parse=k=>typeof k==='string'?/^(witness|self)-(action|outcome):([A-Za-z0-9][A-Za-z0-9_.-]{0,63})$/.exec(k):null;
// Each observable episode has a local subject ID, two matching events and a bounded latency.
// The observer's objective defines metric, unit and signed improvement; no reward oracle.
export function associations(history,{metric,unit,direction=1,minimum=0,maxLag=32}={}){
 check(history?.version===1&&typeof history.observer==='string'&&Array.isArray(history.rows)&&history.rows.length<=4096&&token(metric)&&token(unit)&&[1,-1].includes(direction)&&Number.isFinite(minimum)&&minimum>=0&&nat(maxLag)&&maxLag>0);
 const episodes=new Map(),ids=new Set();let last=-1;
 for(const r of history.rows){
  check(r&&r.observer===history.observer&&token(r.id)&&!ids.has(r.id)&&token(r.subject)&&nat(r.tick)&&r.tick>=last&&Array.isArray(r.signals));
  ids.add(r.id);last=r.tick;const p=parse(r.kind);if(!p)continue;
  const [,mode,phase,operation]=p,key=JSON.stringify([r.subject,mode,operation]);
  const e=episodes.get(key)??{mode,operation,subject:r.subject};check(!e[phase]);e[phase]=r;episodes.set(key,e);
 }
 const groups=new Map();
 for(const e of episodes.values()){
  if(!e.action||!e.outcome||e.outcome.tick<=e.action.tick||e.outcome.tick-e.action.tick>maxLag)continue;
  const measurement=r=>r.signals.find(s=>s?.name===metric&&s.unit===unit);
  const a=measurement(e.action),b=measurement(e.outcome);if(!a||!b)continue;
  check([a,b].every(s=>Number.isFinite(s.value)&&Number.isFinite(s.sigma)&&s.sigma>=0));
  const delta=direction*(b.value-a.value),margin=a.sigma+b.sigma;
  check(Number.isFinite(delta)&&Number.isFinite(margin));
  // Conservative interval classification; sigma is a declared uncertainty scale, not a confidence guarantee.
  const result=delta-margin>minimum?'positive':delta+margin<=minimum?'negative':'ambiguous';
  const g=groups.get(e.operation)??{operation:e.operation,witness:{positive:0,negative:0,ambiguous:0},self:{positive:0,negative:0,ambiguous:0},episodes:[]};
  g[e.mode][result]++;g.episodes.push({subject:e.subject,mode:e.mode,actionId:e.action.id,outcomeId:e.outcome.id,actionTick:e.action.tick,outcomeTick:e.outcome.tick,result,delta,margin});groups.set(e.operation,g);
 }
 return [...groups.values()].sort((a,b)=>a.operation<b.operation?-1:a.operation>b.operation?1:0).map(g=>({...g,trialEstimate:(1+g.self.positive)/(2+g.self.positive+g.self.negative),status:g.self.positive+g.self.negative?'experienced':'hypothesis'}));
}
// A proposal is not an executed action. Eligibility and needs come from the native decision owner.
export function proposeTrial(rows,{eligible,curiosity,draw,maxFailures=3}={}){
 check(Array.isArray(rows)&&Array.isArray(eligible)&&eligible.every(token)&&probability(curiosity)&&probability(draw)&&nat(maxFailures)&&maxFailures>0);
 if(draw>=curiosity)return null;
 const candidates=rows.filter(r=>eligible.includes(r.operation)&&r.self.negative<maxFailures&&r.witness.positive+r.self.positive>0);
 candidates.sort((a,b)=>b.trialEstimate-a.trialEstimate||a.self.positive+a.self.negative-b.self.positive-b.self.negative||(a.operation<b.operation?-1:a.operation>b.operation?1:0));
 const r=candidates[0];return r?{operation:r.operation,kind:'voluntary-trial',estimate:r.trialEstimate,evidence:r.episodes.map(e=>e.outcomeId)}:null;
}

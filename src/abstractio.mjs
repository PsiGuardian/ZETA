import {nativeExperimentalGoal} from './experimentum.mjs';
// ABSTRACTIO: individual empirical concepts, no object ontology or causal oracle.
import {associations} from './associatio.mjs';
import {EventMemory} from './perceptio-events.mjs';
const check=b=>{if(!b)throw RangeError('ABSTRACTIO invalid evidence');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const cmp=(a,b)=>a<b?-1:a>b?1:0;
function normalizeGoal(g){check(id(g?.metric)&&id(g.unit)&&[1,-1].includes(g.direction??1)&&Number.isFinite(g.minimum??0)&&(g.minimum??0)>=0);return {metric:g.metric,unit:g.unit,direction:g.direction??1,minimum:g.minimum??0};}
function features(rows){check(Array.isArray(rows)&&rows.length<=16);const a=Array.from(rows,s=>{check(id(s?.name)&&id(s.unit)&&Number.isFinite(s.value)&&Number.isFinite(s.sigma)&&s.sigma>=0&&Number.isFinite(s.value-s.sigma)&&Number.isFinite(s.value+s.sigma));return {name:s.name,unit:s.unit,min:s.value-s.sigma,max:s.value+s.sigma};}).sort((a,b)=>cmp(a.name,b.name)||cmp(a.unit,b.unit));check(new Set(a.map(s=>s.name)).size===a.length);return a;}
function normalizeEpisode(r){check(id(r?.id)&&id(r.operation)&&id(r.subject)&&nat(r.tick)&&['positive','negative','ambiguous'].includes(r.result)&&Array.isArray(r.context)&&r.context.length<=16);const context=Array.from(r.context,s=>{check(id(s?.name)&&id(s.unit)&&Number.isFinite(s.min)&&Number.isFinite(s.max)&&s.min<=s.max);return {name:s.name,unit:s.unit,min:s.min,max:s.max};}).sort((a,b)=>cmp(a.name,b.name)||cmp(a.unit,b.unit));check(new Set(context.map(s=>s.name)).size===context.length);return {id:r.id,operation:r.operation,subject:r.subject,tick:r.tick,result:r.result,context};}
const signature=r=>JSON.stringify([r.operation,r.context.map(s=>[s.name,s.unit])]);
function summarize(rows){
 const positive=rows.filter(r=>r.result==='positive'),negative=rows.filter(r=>r.result==='negative'),ambiguous=rows.length-positive.length-negative.length;
 const bounds=positive.length?positive[0].context.map((s,i)=>({name:s.name,unit:s.unit,min:Math.min(...positive.map(r=>r.context[i].min)),max:Math.max(...positive.map(r=>r.context[i].max))})):[];
 const inside=r=>bounds.every((b,i)=>r.context[i].min>=b.min&&r.context[i].max<=b.max);
 const counterexamples=positive.length?negative.filter(inside):[];
 const subjects=new Set(positive.map(r=>r.subject));
 return {operation:rows[0].operation,properties:bounds,support:positive.length,distinctSubjects:subjects.size,negative:negative.length,ambiguous,counterexamples:counterexamples.map(r=>r.id),status:positive.length>=2&&subjects.size>=2?(counterexamples.length?'contested':'tentative'):'insufficient',evidence:rows.map(r=>r.id)};
}
export class ConceptMemory{
 #observer;#goal;#limit;#rows=new Map();
 constructor(observer,goal,{limit=256}={}){check(typeof observer==='string'&&observer.length>0&&observer.length<=256&&nat(limit)&&limit>0&&limit<=4096);this.#observer=observer;this.#goal=normalizeGoal(goal);this.#limit=limit;}
 learn(history){
  check(history?.observer===this.#observer);const h=EventMemory.restore(history,()=>true).snapshot();
  const byId=new Map(h.rows.map(r=>[r.id,r])),staged=new Map(this.#rows);
  const rows=associations(h,this.#goal).flatMap(a=>a.episodes.filter(e=>e.mode==='self').map(e=>normalizeEpisode({id:e.outcomeId,operation:a.operation,subject:e.subject,tick:e.outcomeTick,result:e.result,context:features(byId.get(e.actionId).signals.filter(s=>s.name!==this.#goal.metric))}))).sort((a,b)=>a.tick-b.tick||cmp(a.id,b.id));
  let added=0;
  for(const r of rows){const old=staged.get(r.id);if(old){check(JSON.stringify(old)===JSON.stringify(r));continue;}if(staged.size&&r.tick<[...staged.values()].at(-1).tick)continue;staged.set(r.id,r);added++;if(staged.size>this.#limit)staged.delete(staged.keys().next().value);}
  this.#rows=staged;return added;
 }
 concepts(){const groups=new Map();for(const r of this.#rows.values()){const k=signature(r),a=groups.get(k)??[];a.push(r);groups.set(k,a);}return [...groups.entries()].sort((a,b)=>cmp(a[0],b[0])).map(([,r])=>summarize(r));}
 analogies(signals){const q=features(signals);return this.concepts().filter(c=>c.status==='tentative'&&c.properties.length>0&&c.properties.every(b=>q.some(s=>s.name===b.name&&s.unit===b.unit&&s.min>=b.min&&s.max<=b.max))).map(c=>({...c,transfer:'hypothesis-only'}));}
 snapshot(){return structuredClone({version:1,observer:this.#observer,goal:this.#goal,limit:this.#limit,rows:[...this.#rows.values()]});}
 static restore(s){check(s?.version===1&&Array.isArray(s.rows));const m=new ConceptMemory(s.observer,s.goal,{limit:s.limit});check(s.rows.length<=s.limit);let last=-1;for(const raw of s.rows){const r=normalizeEpisode(raw);check(r.tick>=last&&!m.#rows.has(r.id));last=r.tick;m.#rows.set(r.id,r);}return m;}
}

// The native policy uses only the currently admitted personal history, not a global ontology.
export function nativeConceptPreference(history,agent,{eligible}={}){
 check(Array.isArray(eligible)&&Array.from(eligible).every(id));
 const goal=nativeExperimentalGoal(agent);
 if(agent.energy<35||goal.deficit>65)return null;
 const fields={energy:agent.energy,hydration:agent.vita?.hydration,rest:agent.vita?.rest,satiety:agent.vita?.satiety};
 const signals=Object.keys(fields).filter(k=>k!==goal.metric&&Number.isFinite(fields[k])).map(name=>({name,unit:'native-vital-point',value:Math.round(fields[name]),sigma:.5}));
 const book=new ConceptMemory(history.observer,goal);book.learn(history);
 const candidates=book.analogies(signals).filter(c=>eligible.includes(c.operation)).sort((a,b)=>b.distinctSubjects-a.distinctSubjects||cmp(a.operation,b.operation));
 const best=candidates[0];return best?{operation:best.operation,goal,evidence:best.evidence,bias:.12,transfer:'hypothesis-only'}:null;
}

// Cross-modal analogy compares explicitly shared feature dimensions only.
// Interval overlap is compatibility, not identity, causality or a learned equivalence.
import {localPatternObservations} from './perceptio-patterns.mjs';
export function crossModalAnalogies(history,tick,{limit=32}={}){
 check(nat(limit)&&limit>0&&limit<=128);
 const rows=localPatternObservations(history,tick),past=rows.filter(r=>r.tick<tick).slice(-128),current=rows.filter(r=>r.tick===tick).slice(-32),out=[];
 for(const target of current)for(const source of past){
  if(source.modality===target.modality||source.subject===target.subject||source.features.length!==target.features.length)continue;
  const matched=[];
  for(const a of source.features){
   const b=target.features.find(s=>s.name===a.name&&s.unit===a.unit);
   if(!b||Math.max(a.value-a.sigma,b.value-b.sigma)>Math.min(a.value+a.sigma,b.value+b.sigma))break;
   matched.push({name:a.name,unit:a.unit});
  }
  if(matched.length!==source.features.length)continue;
  out.push({sourceId:source.id,targetId:target.id,sourceSubject:source.subject,targetSubject:target.subject,sourceModality:source.modality,targetModality:target.modality,operation:source.operation,performerId:source.performerId,matched,status:'hypothesis-only'});
  if(out.length>=limit)return out;
 }
 return out;
}

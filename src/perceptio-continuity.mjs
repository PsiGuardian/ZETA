const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const num=x=>typeof x==='number'&&Number.isFinite(x);
const check=(b)=>{if(!b)throw new RangeError('PERCEPTIO invalid record');};
// Native VITA projection: never allocate identities or copy cognitive state.
export function projectIndividual(worldId, agent, lineage){
 check(id(worldId)&&nat(agent?.id)&&agent.id>0&&lineage?.id===agent.id&&nat(lineage.born)&&nat(agent.age)&&['female','male'].includes(lineage.sex)&&Array.isArray(lineage.parents)&&lineage.parents.every(p=>nat(p)&&p>0&&p<agent.id));
 const ref=n=>`${worldId}:human:${n}`;
 return {id:ref(agent.id),born:lineage.born,age:agent.age,sex:lineage.sex,parents:lineage.parents.map(ref)};
}
function normalize(x,observer){
 check(x&&id(x.id)&&x.observer===observer&&id(x.subject)&&id(x.property)&&id(x.unit)&&nat(x.tick));
 check(Array.isArray(x.values)&&x.values.length>0&&x.values.length<=16&&Array.from(x.values).every(num)&&Array.isArray(x.uncertainties)&&x.uncertainties.length===x.values.length&&Array.from(x.uncertainties).every(v=>num(v)&&v>=0));
 return {id:x.id,observer,subject:x.subject,property:x.property,unit:x.unit,tick:x.tick,values:[...x.values],uncertainties:[...x.uncertainties]};
}
export class PerceptionHistory {
 #rows=[]; #observer; #limit;
 constructor(observer,limit=64){check(id(observer)&&nat(limit)&&limit>0&&limit<=4096);this.#observer=observer;this.#limit=limit;}
 observe(x){const r=normalize(x,this.#observer),old=this.#rows.find(v=>v.id===r.id);if(old){check(JSON.stringify(old)===JSON.stringify(r));return false;}check(!this.#rows.length||r.tick>=this.#rows.at(-1).tick);this.#rows.push(r);if(this.#rows.length>this.#limit)this.#rows.shift();return true;}
 // Descriptive empirical range, not a posterior or calibrated confidence.
 evidence(subject,property,unit){const rows=this.#rows.filter(r=>r.subject===subject&&r.property===property&&r.unit===unit);if(!rows.length)return null;const n=rows[0].values.length;check(rows.every(r=>r.values.length===n));return {count:rows.length,minimum:Array.from({length:n},(_,i)=>Math.min(...rows.map(r=>r.values[i]))),maximum:Array.from({length:n},(_,i)=>Math.max(...rows.map(r=>r.values[i]))),latest:structuredClone(rows.at(-1))};}
 snapshot(){return {version:1,observer:this.#observer,limit:this.#limit,rows:structuredClone(this.#rows)};}
 static restore(s){check(s?.version===1&&Array.isArray(s.rows));const h=new PerceptionHistory(s.observer,s.limit);check(s.rows.length<=s.limit);for(const r of s.rows)check(h.observe(r));return h;}
}

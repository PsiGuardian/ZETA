// Candidate sensor boundary: observations are admitted by a trusted host, not by the observer.
const token=x=>typeof x==='string'&&x.length>0&&x.length<=256;
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const check=b=>{if(!b)throw new RangeError('PERCEPTIO event');};
function event(x,observer){
 check(x&&token(x.id)&&x.observer===observer&&token(x.subject)&&token(x.kind)&&nat(x.tick));
 check(Array.isArray(x.signals)&&x.signals.length<=16);
 const signals=Array.from(x.signals,s=>{check(s&&token(s.name)&&token(s.unit)&&Number.isFinite(s.value)&&Number.isFinite(s.sigma)&&s.sigma>=0);return {name:s.name,unit:s.unit,value:s.value,sigma:s.sigma};});
 check(new Set(signals.map(s=>s.name)).size===signals.length);
 return {id:x.id,observer,subject:x.subject,kind:x.kind,tick:x.tick,signals};
}
export class EventMemory {
 #rows=[]; #observer; #limit; #admit;
 constructor(observer,admit,limit=64){check(token(observer)&&typeof admit==='function'&&nat(limit)&&limit>0&&limit<=4096);this.#observer=observer;this.#admit=admit;this.#limit=limit;}
 ingest(raw){const r=event(raw,this.#observer);if(this.#admit(structuredClone(r))!==true)return {status:'not-observable'};return {status:this.#append(r)?'recorded':'duplicate'};}
 #append(r){const old=this.#rows.find(x=>x.id===r.id);if(old){check(JSON.stringify(old)===JSON.stringify(r));return false;}check(!this.#rows.length||r.tick>=this.#rows.at(-1).tick);this.#rows.push(r);if(this.#rows.length>this.#limit)this.#rows.shift();return true;}
 snapshot(){return {version:1,observer:this.#observer,limit:this.#limit,rows:structuredClone(this.#rows)};}
 static restore(s,admit){check(s?.version===1&&Array.isArray(s.rows));const m=new EventMemory(s.observer,admit,s.limit);check(s.rows.length<=s.limit);for(const r of s.rows)check(m.#append(event(r,s.observer)));return m;}
}
// Read-only client projection of a native ZETA GameBridge observation. No cognition or audit fields.
export function publicIndividuals(view){
 check(typeof view?.worldId==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(view.worldId)&&nat(view.tick)&&Array.isArray(view.agents));
 if(!Array.isArray(view.biology?.lineage))return {worldId:view.worldId,tick:view.tick,status:'unavailable',individuals:[]};
 const lineage=new Map();for(const r of view.biology.lineage){check(nat(r?.id)&&r.id>0&&!lineage.has(r.id));lineage.set(r.id,r);}
 const seen=new Set(),ref=n=>`${view.worldId}:human:${n}`;
 const individuals=view.agents.map(a=>{const r=lineage.get(a.id);check(r&&r.death===null&&!seen.has(a.id)&&nat(a.age)&&nat(r.born)&&r.born<=view.tick&&['female','male'].includes(r.sex)&&Array.isArray(r.parents)&&r.parents.every(p=>nat(p)&&p>0&&p<a.id&&lineage.has(p)));seen.add(a.id);const physiology={};for(const k of ['health','hydration','rest','satiety','energy','growth'])if(Number.isFinite(a.vita?.[k]))physiology[k]=a.vita[k];return {id:ref(a.id),born:r.born,age:a.age,sex:r.sex,parents:r.parents.map(ref),physiology};});
 return {worldId:view.worldId,tick:view.tick,status:'available',individuals};
}

// Host-only cultural demographic audit: no inherited memories.
import {multiplexReport} from './traditio-multiplex.mjs';
import {traditionReport} from './traditio-activitas.mjs';
const check=b=>{if(!b)throw RangeError('TRADITIO VIVENS boundary');};
const cp=structuredClone,nat=x=>Number.isSafeInteger(x)&&x>=0,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function livingTraditions(history,multiplex,lifecycle){
 const g=multiplexReport(multiplex,history);
 check(lifecycle?.schema===1&&lifecycle.afterTick===-1&&lifecycle.capabilities?.humanLineage===true&&lifecycle.tick>=history.tick&&typeof lifecycle.worldId==='string'&&Array.isArray(lifecycle.events));
 const prefix=lifecycle.worldId+':human:',people=new Map(),deaths=new Map(),ids=new Set();
 for(const e of lifecycle.events.filter(e=>e.kind==='human')){
  check(typeof e.organismId==='string'&&e.organismId.startsWith(prefix)&&nat(e.tick)&&e.tick<=lifecycle.tick&&!ids.has(e.eventId));ids.add(e.eventId);
  if(e.type==='death'){check(!deaths.has(e.organismId)&&e.eventId===e.organismId+':death:'+e.tick);deaths.set(e.organismId,e.tick);}
  else{check(['founder','birth'].includes(e.type)&&e.eventId===e.organismId+':'+e.type+':'+e.tick&&!people.has(e.organismId)&&Array.isArray(e.parents)&&new Set(e.parents).size===e.parents.length&&(e.type==='founder'?e.parents.length===0:e.parents.length===2));people.set(e.organismId,cp(e));}
 }
 for(const [id,t] of deaths)check(people.has(id)&&t>=people.get(id).tick);
 const generation=new Map();
 for(const p of [...people.values()].sort((a,b)=>a.tick-b.tick)){
  check(p.parents.every(id=>generation.has(id)&&people.get(id).tick<p.tick));
  generation.set(p.organismId,p.parents.length?1+Math.max(...p.parents.map(id=>generation.get(id))):0);
 }
 const rows=new Map(history.performances.map(p=>[p.id,p]));
 const performances=g.nodes.map(n=>{
  const p=rows.get(n.id),person=people.get(p.actor),death=deaths.get(p.actor)??null;
  check(person&&p.firstTick>=person.tick&&(death===null||p.lastTick<death));
  return {...cp(n),actor:p.actor,birthKind:person.type,generation:generation.get(p.actor),firstTick:p.firstTick,lastTick:p.lastTick,ticksSinceRecordedEntry:p.firstTick-person.tick,deathTick:death,aliveAtAudit:death===null};
 });
 const byId=new Map(performances.map(p=>[p.id,p])),transmissions=[];
 for(const p of performances)for(const id of p.parents){
  const source=byId.get(id),learner=people.get(p.actor);check(source&&source.lastTick<p.firstTick&&learner.tick<=source.firstTick);
  const parent=learner.parents.includes(source.actor);
  transmissions.push({source:id,destination:p.id,relationship:parent?'parent-to-child':people.get(source.actor).parents.includes(p.actor)?'child-to-parent':'non-parental',sourceGeneration:source.generation,learnerGeneration:p.generation,acrossGenerations:source.generation!==p.generation,coexistedDuringModel:true});
 }
 return {tick:history.tick,lifecycleTick:lifecycle.tick,performances,transmissions,returns:traditionReport(history).returns,retainedAfterDeath:performances.filter(p=>!p.aliveAtAudit).length,interpretation:'native demographic correlation of locally corroborated practices; not inherited memory, causal proof or age of founders'};
}
// Adjacent biological stage samples are optional host diagnostics, not inferred age.
export function observedGrowth(bridge,previous){
 check(typeof bridge?.biologicalChanges==='function');return bridge.biologicalChanges(previous).events.filter(e=>e.kind==='human'&&('growth' in e.fields||'stage' in e.fields)).map(x=>cp(x));
}

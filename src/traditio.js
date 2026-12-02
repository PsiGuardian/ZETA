import {ageAvailable,validLifetime} from './lifetime.js';
// Cultural learning is personal, bounded and learned after birth. No global traditions,
// source-of-Psi oracle, movement override or inherited cultural evidence.
export const CULTURE_LIMIT=8;
export const CULTURE_TTL=180;
const actions=['forage','explore','rest'];
const idx={forage:0,explore:1,rest:5};
const live=a=>a.energy>0&&ageAvailable(a);
export function cultureRecords(a,t){return (a.culture??[]).filter(r=>t-r.last<=CULTURE_TTL);}
export function cultureProposal(a,t){const r=cultureRecords(a,t).filter(r=>r.trials<6&&r.failures<3).sort((a,b)=>(a.successes-a.failures)-(b.successes-b.failures)||a.last-b.last||a.key.localeCompare(b.key,'en')).at(-1);return r?{key:r.key,index:idx[r.action],bias:.32*(1-r.failures/3)*a.curiosity}:null;}
export function cultureBegin(s){return new Map(s.agents.map(a=>[a.id,{cell:a.cell,position:a.natura?.position?{...a.natura.position}:null,energy:a.energy,rest:a.vita?.rest??null,hydration:a.vita?.hydration??null,satiety:a.vita?.satiety??null,records:structuredClone(cultureRecords(a,s.tick))}]));}
function outcome(a,start,action,np){if(action==='explore')return np?np.distance(start.position,a.natura.position)>1e-8:a.cell!==start.cell;if(action==='rest')return start.rest!==null&&a.vita.rest>start.rest;if(action==='forage')return np?!!(a.natura.lastReceipt?.foodG||a.natura.lastReceipt?.drinkG||a.natura.activity==='eat-reserve'):a.energy>start.energy||(start.hydration!==null&&a.vita.hydration>start.hydration)||(start.satiety!==null&&a.vita.satiety>start.satiety);return false;}
export function cultureFinish(s,plans,before,performed,np,manual){const t=s.tick,eligible=new Map();for(const a of s.agents){if(a.culture)a.culture=cultureRecords(a,t+1);}
 for(const p of plans){const a=p.a,start=before.get(a.id);if(!start||!live(a)||!performed.has(a.id)||manual?.agentId===a.id||p.kinesis||!actions.includes(p.action))continue;const positive=outcome(a,start,p.action,np);const r=(a.culture??[]).find(r=>r.key===p.culturalTrial&&r.action===p.action);if(r&&r.trials<6&&r.failures<3){r.trials++;if(positive)r.successes++;else r.failures++;r.last=t;r.lastCell=a.cell;if(a.cell!==r.observedCell)r.varied=true;}
  // The result is only the learner's own outcome, not proof of the teacher's private state.
  // Eligibility uses public movement/action/receipt, never a teacher's private physiological gain.
  const visible=p.action==='rest'||p.action==='explore'&&positive||p.action==='forage'&&(!np||!!(a.natura.lastReceipt?.foodG||a.natura.lastReceipt?.drinkG||a.natura.activity==='eat-reserve'));
  if(visible)eligible.set(a.id,{a,p,start});
 }
 const near=(a,b)=>{const x=before.get(a.id),y=before.get(b.id);return x&&y&&x.cell===y.cell&&a.cell===b.cell&&(!np||(np.distance(x.position,y.position)<=3&&np.distance(a.natura.position,b.natura.position)<=3));};
 for(const a of s.agents){if(!live(a)||manual?.agentId===a.id||!performed.has(a.id))continue;const start=before.get(a.id);if(!start)continue;
  const known=new Set((a.culture??[]).map(r=>r.action));const teacher=[...eligible.values()].filter(x=>x.a.id!==a.id&&!known.has(x.p.action)&&near(a,x.a)).sort((x,y)=>x.a.id-y.a.id)[0];if(!teacher)continue;
  const {a:b,p,start:bs}=teacher;const prior=bs.records.find(r=>r.action===p.action&&r.successes>0&&r.failures<3);
  const origin=prior?.origin??b.id,originTick=prior?.originTick??t;const r={key:`${origin}:${originTick}:${p.action}`,origin,originTick,action:p.action,teacher:b.id,heard:t,observedCell:bs.cell,last:t,lastCell:null,trials:0,successes:0,failures:0,varied:false,vertical:!!a.vita?.parents?.includes(b.id)};
  const rows=a.culture??=[];rows.push(r);if(rows.length>CULTURE_LIMIT)rows.shift();
 }
}
export function assertCulture(s,c){for(const a of s.agents){const rows=a.culture;if(rows===undefined)continue;const fail=()=>{throw Error('Invalid TRADITIO record');};if(!c.echo||!Array.isArray(rows)||rows.length>CULTURE_LIMIT||new Set(rows.map(r=>r?.action)).size!==rows.length)fail();for(const r of rows){const id=n=>Number.isSafeInteger(n)&&n>0&&n<s.nextId;const tick=n=>Number.isSafeInteger(n)&&n>=0&&n<s.tick;const cell=n=>Number.isInteger(n)&&n>=0&&n<c.width*c.height;if(!r||Object.keys(r).sort().join(',')!=='action,failures,heard,key,last,lastCell,observedCell,origin,originTick,successes,teacher,trials,varied,vertical'||!actions.includes(r.action)||!id(r.origin)||!id(r.teacher)||r.teacher===a.id||!tick(r.originTick)||!tick(r.heard)||!tick(r.last)||r.originTick>r.heard||r.heard<a.born||r.last<r.heard||s.tick-r.last>CULTURE_TTL||r.key!==`${r.origin}:${r.originTick}:${r.action}`||!cell(r.observedCell)||![r.trials,r.successes,r.failures].every(n=>Number.isInteger(n)&&n>=0&&n<=6)||r.trials!==r.successes+r.failures||r.failures>3||typeof r.varied!=='boolean'||r.vertical!==!!a.vita?.parents?.includes(r.teacher)||(r.trials===0?(r.lastCell!==null||r.last!==r.heard||r.varied):(!cell(r.lastCell)||r.last<=r.heard)))fail();}}}

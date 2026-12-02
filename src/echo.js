import {ageAvailable,validLifetime} from './lifetime.js';
import {pinned,inquisitioFinish,assertInquisitio} from './inquisitio.js';
import {episodeContext,causaTrial,assertCausa} from './causa.js';
import {canInterpret,newInquiry,inquiryTarget,observeTrial,compareInquiry,assertInquiry,probabilities} from './interpretatio.js';
// ECHO v1: bounded episodic memory, local testimony and tentative explanations.
// No access to wave IDs, energy, source coordinates, or the sovereign journal.
export const ECHO_PROFILE='echo-v5';
export const ECHO_LIMIT=24;
const kinds=['visual','auditory','recall','motor-chicken','motor-mammoth','motor-reverse','motor-dance','motor-control'];
const actions=['forage','explore','experiment','communicate','cooperate','rest','reproduce'];
const copy=x=>structuredClone(x);
const strength=(r,t)=>Math.max(0,r.confidence-(t-r.heardTick)*.0125);
const round=x=>Math.round(x*1e6)/1e6;
export function echoRecords(a,t){return (a.echo??[]).filter(r=>strength(r,t)>.1||pinned(a,r,t));}
function store(a,r,t){if(canInterpret(r))r.inquiry=newInquiry();r.causa=r.mode==='self'&&r.inquiry?(r.causa??[]):[];const rows=echoRecords(a,t);if(rows.some(x=>x.key===r.key))return false;rows.push(r);rows.sort((x,y)=>x.heardTick-y.heardTick||x.key.localeCompare(y.key,'en'));while(rows.length>ECHO_LIMIT)rows.splice(rows.findIndex(x=>!pinned(a,x,t)),1);a.echo=rows;return true;}
function record(a,subject,kind,t,cell,action,mode,causa=[]){return store(a,{key:`${subject}:${t}:${kind}`,subject,kind,originTick:t,cell,action,mode,heardTick:t,confidence:mode==='self'?1:.8,via:null,hops:0,interpretation:'unexplained',checks:0,causa},t);}
export function echoBias(a,t){const rows=echoRecords(a,t);const r=rows.at(-1);if(!r)return [0,0,0,0,0,0,0];const w=strength(r,t),q=inquiryTarget(rows);const uncertainty=q?1-Math.max(...probabilities(q.inquiry)):0;return [0,r.mode!=='self'&&r.action==='explore'?.12*w:0,(.16*w+.18*uncertainty)*a.curiosity,.20*w*a.sociability,0,0,0];}
// Freeze available memories and geometry before the tick. No same-tick rumor cascades.
export function echoBegin(s){return new Map(s.agents.map(a=>[a.id,{cell:a.cell,position:a.natura?.position?{...a.natura.position}:null,records:copy(echoRecords(a,s.tick))}]));}
export function echoFinish(s,plans,before,performed,np,manual){const t=s.tick,live=new Map(s.agents.filter(a=>a.energy>0&&ageAvailable(a)).map(a=>[a.id,a]));
 const near=(a,b)=>{const x=before.get(a.id),y=before.get(b.id);return x&&y&&x.cell===y.cell&&(!np||(np.distance(x.position,y.position)<=3&&np.distance(a.natura.position,b.natura.position)<=3));};
 for(const a of live.values())if(a.echo){a.echo=echoRecords(a,t+1);if(a.inquisitio&&!a.echo.some(r=>r.key===a.inquisitio.key))delete a.inquisitio;}
 for(const p of plans){const a=live.get(p.a.id);if(!a||!performed.has(a.id))continue;const start=before.get(a.id),frame=a.phantasia;
  for(const stimulus of frame?.stimuli??[])record(a,a.id,stimulus.kind,t,start.cell,p.action,'self',episodeContext(start,np));
  if(frame?.recall)record(a,a.id,'recall',t,start.cell,p.action,'self',episodeContext(start,np));
  const motor=p.kinesis?'motor-'+p.kinesis.kind:manual?.agentId===a.id?'motor-control':null;
  if(motor){record(a,a.id,motor,t,start.cell,p.action,'self');if(p.kinesis)for(const b of live.values())if(b.id!==a.id&&near(a,b))record(b,a.id,motor,t,start.cell,p.action,'witness');}
  if(p.action==='communicate'&&manual?.agentId!==a.id){const b=live.get(p.peer?.id);if(b&&near(a,b)){const shared=start.records.filter(r=>r.inquiry).map(r=>[r,before.get(b.id).records.find(x=>x.key===r.key&&x.inquiry)]).find(([r,o])=>o);if(shared){const current=(a.echo??[]).find(x=>x.key===shared[0].key);if(current)compareInquiry(current,shared[1],b.id,t);}const known=new Set((a.echo??[]).map(r=>r.key));const r=before.get(b.id).records.filter(r=>!known.has(r.key)&&r.hops<4).at(-1);if(r){const confidence=round(strength(r,t)*.75);if(confidence>.1)store(a,{...r,mode:'testimony',via:b.id,hops:r.hops+1,heardTick:t,confidence,interpretation:'unexplained',checks:0},t);}}}
  // A preselected episode is tested only by a performed autonomous experiment.
  if(p.action==='experiment'&&manual?.agentId!==a.id&&!motor){const selected=p.causa?start.records.find(x=>x.key===p.causa.key):inquiryTarget(start.records),r=selected&&(a.echo??[]).find(x=>x.key===selected.key);if(r&&r.heardTick<t){const positive=r.kind==='recall'?!!frame?.recall:!!frame?.stimuli?.some(x=>x.kind===r.kind);observeTrial(r,t,start.cell,positive);}if(p.causa){const q=(a.echo??[]).find(x=>x.key===p.causa.key);if(q&&q.heardTick<t){const positive=q.kind==='recall'?!!frame?.recall:!!frame?.stimuli?.some(x=>x.kind===q.kind);causaTrial(q,p.causa,start.position,a.natura?.position,np,t,positive);}}}
  // An experiment at the remembered cell can register non-recurrence, never proof of cause.
  if(p.action==='experiment'&&manual?.agentId!==a.id&&!frame&&!motor){const r=(a.echo??[]).filter(r=>r.cell===start.cell&&r.originTick<t).at(-1);if(r){r.checks=Math.min(255,r.checks+1);r.interpretation='not-repeated';}}
  inquisitioFinish(a,p,start,np,t,manual?.agentId===a.id);
 }
}
export function assertEcho(s,c){for(const a of s.agents){assertInquisitio(a,s,c);const rows=a.echo;if(!c.echo){if(rows!==undefined)throw Error('Unexpected ECHO');continue;}if(rows===undefined)continue;if(!Array.isArray(rows)||rows.length>ECHO_LIMIT||new Set(rows.map(r=>r?.key)).size!==rows.length)throw Error('Invalid ECHO memory');for(const r of rows){const id=n=>Number.isSafeInteger(n)&&n>0&&n<s.nextId;const tick=n=>Number.isSafeInteger(n)&&n>=0&&n<s.tick;if(!r||!id(r.subject)||!kinds.includes(r.kind)||!tick(r.originTick)||!tick(r.heardTick)||r.heardTick<r.originTick||r.key!==`${r.subject}:${r.originTick}:${r.kind}`||!Number.isInteger(r.cell)||r.cell<0||r.cell>=c.width*c.height||!actions.includes(r.action)||!['self','witness','testimony'].includes(r.mode)||!Number.isFinite(r.confidence)||r.confidence<=.1||r.confidence>1||!Number.isInteger(r.hops)||r.hops<0||r.hops>4||!['unexplained','not-repeated'].includes(r.interpretation)||!Number.isInteger(r.checks)||r.checks<0||r.checks>255||(r.checks===0)!==(r.interpretation==='unexplained')||(r.mode==='testimony'?(!id(r.via)||r.via===a.id||r.hops===0):(r.via!==null||r.hops!==0||r.heardTick!==r.originTick))||(r.mode==='self'&&r.subject!==a.id)||(r.mode==='witness'&&(r.subject===a.id||!r.kind.startsWith('motor-')||r.kind==='motor-control')))throw Error('Invalid ECHO record');assertInquiry(r,a,s,c);assertCausa(r,s);}}}

import {KINESIS_CHANNELS} from './kinesis.js';
import {PHANTASIA_CHANNELS} from './phantasia.js';
import {SPECTRUM_CHANNELS} from './spectrum.js';
// Native fictional action-bias schedules. Integer hundredths for order-independent sums.
export const HARMONIA_LIMIT=16;
export const HARMONIA_ACTIONS=Object.freeze(['forage','explore','experiment','communicate','cooperate','rest']);
export const SCHEDULE_CHANNELS=Object.freeze([...HARMONIA_ACTIONS,...SPECTRUM_CHANNELS,...PHANTASIA_CHANNELS,...KINESIS_CHANNELS]);
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
export const SIGNALS=Object.freeze(['continuous','pulse','alternating']);
export const eventIdOK=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
export function validSchedule(x,tick,horizon){return x&&Object.keys(x).sort().join(',')==='action,eventId,id,period,signal,start,strength,until'&&eventIdOK(x.eventId)&&int(x.id,1,Number.MAX_SAFE_INTEGER)&&SCHEDULE_CHANNELS.includes(x.action)&&Number.isFinite(x.strength)&&Math.abs(x.strength)<=1&&x.strength!==0&&x.strength===Math.round(x.strength*100)/100&&int(x.start,0,horizon)&&int(x.until,tick+1,horizon)&&x.start<x.until&&x.until-x.start<=16&&x.start<=tick+16&&SIGNALS.includes(x.signal)&&int(x.period,1,16)&&(x.signal!=='continuous'||x.period===1)&&(!['memory-access','material-visibility'].includes(x.action)||x.strength<0&&x.signal!=='alternating')&&(x.action!=='neutrality'||x.strength>0&&x.signal!=='alternating')&&(![...PHANTASIA_CHANNELS,...KINESIS_CHANNELS].includes(x.action)||x.strength>0&&x.signal!=='alternating');}
export function scheduleRow(e,tick){return {id:e.agentId,eventId:e.eventId,action:e.action,strength:e.intensity,start:tick+e.delay,until:tick+e.delay+e.duration,signal:e.signal,period:e.period};}
export function phaseAt(x,tick){if(tick<x.start||tick>=x.until)return 0;const phase=Math.floor((tick-x.start)/x.period)%2;return x.signal==='continuous'?1:x.signal==='pulse'?1-phase:phase?-1:1;}
export function actionBiases(influences,tick){
 const out=new Map(),scheduled=new Set();
 for(const x of influences){let a=out.get(x.id);if(!a){a=new Map();out.set(x.id,a);}if(!Object.hasOwn(x,'eventId')){a.set(x.action,x.strength);continue;}scheduled.add(x.id);const n=Math.round(x.strength*100)*phaseAt(x,tick);a.set(x.action,(a.get(x.action)??0)+n);}
 for(const id of scheduled){const channels=out.get(id),neutral=Math.max(0,Math.min(100,channels.get('neutrality')??0));for(const [action,value] of channels){const bounded=Math.max(-100,Math.min(100,value));channels.set(action,(action==='neutrality'?bounded:Math.round(bounded*(100-neutral)/100))/100);}}
 return out;
}
export function validInfluenceBank(rows,ids,tick,horizon,actions){if(!Array.isArray(rows))return false;const slots=new Set(),counts=new Map(),legacy=new Set();for(const x of rows){if(!x||!ids.has(x.id)||!(Object.hasOwn(x,'eventId')?SCHEDULE_CHANNELS:actions).includes(x.action))return false;if(Object.hasOwn(x,'eventId')){if(!validSchedule(x,tick,horizon)||slots.has(x.eventId)||legacy.has(x.id))return false;slots.add(x.eventId);const n=(counts.get(x.id)??0)+1;if(n>HARMONIA_LIMIT)return false;counts.set(x.id,n);}else{if(legacy.has(x.id)||counts.has(x.id)||!Number.isFinite(x.strength)||Math.abs(x.strength)>1||!Number.isInteger(x.until)||x.until<=tick)return false;legacy.add(x.id);}}return true;}

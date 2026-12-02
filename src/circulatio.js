import {vitaView} from './vita.js';
import {recordDebit} from './vitalis.js';
import {newResilience,assertResilience,observeResilience,resilienceBias} from './resilientia.js';
import {SPECIES} from './fauna.js';
export const CIRCULATIO_PROFILE='circulatio-v4';
export function requireCirculation(port){const p=port?.circulation;if(p?.version!==4||!['anatomy','create','activate','step','assert','penalty'].every(k=>typeof p[k]==='function'))throw Error('RHYTHMOS requires anatomy and transport port v4');return p;}
const organisms=s=>[...s.agents,...s.fauna.animals];
const species=a=>a.species??'human';
function observation(a){if(a.species)return {id:a.id,growth:Math.min(1,.4+.6*a.age/SPECIES[a.species].adult),action:a.action,tick:a.age};return {id:a.id,vita:vitaView(a),action:a.action,activity:a.natura?.activity,tick:a.age};}
export function updateCirculation(s,p,vp){for(const a of organisms(s)){const g=p.anatomy(species(a),observation(a)),total=vp.micro(a.energy);a.circulatio=a.circulatio?p.step(g,a.circulatio,total):p.create(g,total);if(!a.species&&!a.resilientia)a.resilientia=newResilience();}}
export function assertCirculationState(s,p,vp){for(const a of organisms(s)){p.assert(p.anatomy(species(a),observation(a)),a.circulatio,vp.micro(a.energy));if(!a.species)assertResilience(a.resilientia);}}
export function circulationScores(a,scores){scores[5]+=.8*a.circulatio.stress;for(let i=0;i<6;i++)scores[i]+=resilienceBias(a.resilientia,i);}

export function activateCirculation(s,p,vp,flow){for(const a of organisms(s)){const g=p.anatomy(species(a),observation(a)),before=vp.micro(a.energy);const previous=a.circulatio.rhythm.desync;const relaxed=a.action==='rest' && (!a.natura || ['rest','rest-shade'].includes(a.natura.activity));a.circulatio=p.activate(g,a.circulatio,0,relaxed);if(!a.species)observeResilience(a.resilientia,previous,a.circulatio.rhythm.desync);const cost=a.circulatio.rhythm.cost;a.energy=(before-cost)/1e6;recordDebit(before,vp.micro(a.energy),flow,'physiology');}}

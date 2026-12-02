import {SIMULATION_VERSIONS} from './release.js';
// Ecological policy. The injected provider alone debits shared physical resources.
export const BIOSPHERE_PROFILE='biosphera-v1', BIOSPHERE_ENGINE_VERSION=SIMULATION_VERSIONS.biosphere;
export function requireBiosphere(port){const p=port?.biosphere;if(p?.version!==1||!['initialize','assert','take'].every(k=>typeof p[k]==='function'))throw Error('BIOSPHERA requires HYDROS biosphere port v1');return p;}
// Coarse normalized correspondence of 5×5 fauna patches to the human ecological grid.
export function resourceCell(c,a){if(c.natura&&a.natura)return a.cell;const row=a.species==='fish'?Math.min(c.height-1,Math.floor(a.cell*c.height/25)):Math.floor(Math.floor(a.cell/5)*c.height/5);const col=a.species==='fish'?0:Math.floor((a.cell%5)*c.width/5);return row*c.width+col;}
export function sharedFaunaResources(s,c,p,mp,tp=null){return {available:(a,k)=>s.metabolism.cells[resourceCell(c,a)][k].availableG,take:(a,k,n)=>{const id=resourceCell(c,a),v=tp&&k==='food'?tp.feedPlant(s.metabolism,a.id,id,n):p.take(s.metabolism,id,a.species,k,n),m=s.metabolism.cells[id];s.cells[id].food=m.food.availableG/mp.gramsPerUnit;s.cells[id].water=m.water.availableG/mp.gramsPerUnit;return v;}};}

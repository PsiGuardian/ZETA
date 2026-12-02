import {SIMULATION_VERSIONS} from './release.js';
// Biological policy consumes receipts from the injected HYDROS port. No physical law here.
export const METAB_PROFILE='metabolismos-v1', METAB_ENGINE_VERSION=SIMULATION_VERSIONS.metabolism;
export function requireMetabolism(port){const p=port?.metabolism;if(p?.version!==1||p.gramsPerUnit!==100||!['create','assert','replenish','take','environment','exchange'].every(k=>typeof p[k]==='function'))throw Error('METABOLISMOS requires HYDROS metabolism port v1');return p;}
export function syncMetabolicCell(s,id,p){const c=s.cells[id],m=s.metabolism.cells[id];c.food=m.food.availableG/p.gramsPerUnit;c.water=m.water.availableG/p.gramsPerUnit;}
export function initializeMetabolism(s,p){s.metabolism=p.create(s.cells);for(const c of s.cells)syncMetabolicCell(s,c.id,p);}
export function regenerateMetabolism(s,p){p.replenish(s.metabolism);for(const c of s.cells)syncMetabolicCell(s,c.id,p);}
export function consumeMetabolism(s,p,id,kind,units,purpose=null){const n=p.take(s.metabolism,id,kind,Math.max(0,Math.floor(units*p.gramsPerUnit)),purpose);syncMetabolicCell(s,id,p);return n/p.gramsPerUnit;}
export function physicalExposure(s,p,a,action,t,protection=1){const rest=action==='rest',effort=action==='explore'||action==='experiment',scale=Math.min(1,.4+.6*a.age/18);return p.exchange(s.metabolism,a.cell,t,{oxygenDemandG:Math.ceil((rest?5:effort?15:9)*scale),conductanceWPerK:3*scale*protection,metabolicHeatW:(rest?50:effort?100:70)*scale});}
export function assertMetabolism(s,p){p.assert(s.metabolism);if(s.metabolism.cells.length!==s.cells.length)throw Error('Invalid metabolic grid');for(const c of s.cells){const m=s.metabolism.cells[c.id];if(c.water!==m.water.availableG/p.gramsPerUnit||c.food!==m.food.availableG/p.gramsPerUnit)throw Error('Invalid metabolic projection');}}

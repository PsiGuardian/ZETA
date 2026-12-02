import {readFileSync,writeFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const m=JSON.parse(read('release-manifest.json')),pkg=JSON.parse(read('package.json'));
if(pkg.version!==m.version)throw Error('Release version mismatch');
const generated=["// Generated from release-manifest.json by tools/release.mjs; do not edit.",'export const RELEASE_VERSION='+JSON.stringify(m.version)+';','export const SIMULATION_VERSIONS=Object.freeze('+JSON.stringify(m.simulationProfiles)+');','export const CURRENT_WORLD_PROFILE=Object.freeze('+JSON.stringify(m.currentWorldProfile)+');',"export const simulationVersion=c=>{for(const k of Object.keys(SIMULATION_VERSIONS).reverse())if(k==='legacy'||c?.[k])return SIMULATION_VERSIONS[k];};",''].join('\n');
if(process.argv.includes('--write'))writeFileSync(new URL('../src/release.js',import.meta.url),generated);
if(read('src/release.js')!==generated)throw Error('Generated release metadata mismatch');
console.log('ZETA '+m.version+' · '+m.milestone+' · '+m.status);

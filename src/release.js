// Generated from release-manifest.json by tools/release.mjs; do not edit.
export const RELEASE_VERSION="1.28.0";
export const SIMULATION_VERSIONS=Object.freeze({"legacy":"1.7.2","biology":"1.8.0","fauna":"1.8.1","physiology":"1.8.2","metabolism":"1.8.3","biosphere":"1.8.4","natura":"1.9.3","echo":"1.14.0","vitalis":"1.15.0","circulatio":"1.18.0"});
export const CURRENT_WORLD_PROFILE=Object.freeze({"biology":"vita-v1","fauna":"fauna-v1","physiology":"physiologia-v1","metabolism":"metabolismos-v1","biosphere":"biosphera-v1","natura":"natura-v2","echo":"echo-v5","vitalis":"vitalis-v1","circulatio":"circulatio-v4"});
export const simulationVersion=c=>{for(const k of Object.keys(SIMULATION_VERSIONS).reverse())if(k==='legacy'||c?.[k])return SIMULATION_VERSIONS[k];};

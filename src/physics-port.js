// Synchronous MATTER port v1. This file defines a contract, not physical laws.
export const REQUIRED_PHYSICS_PORT_VERSION=1;
let defaultPort=null;
export let SOLIDS, DESIGN_SPACE, PROBE_HEAT_J, REFERENCE_FLUID, HYDROS_VERSION, HYDROS_PORT_VERSION;
export function validatePhysicsPort(p){
 if(!p||p.version!==REQUIRED_PHYSICS_PORT_VERSION||typeof p.implementationVersion!=='string')throw Error('ZETA: compatible external physics port required (MATTER v1)');
 for(const key of ['normalizeDesign','designId','designInputs','evaluateDesign','probeFluid','validateFluid','createMatter','restoreMatter'])if(typeof p[key]!=='function')throw Error('ZETA: missing physics capability '+key);
 if(!Array.isArray(p.SOLIDS)||p.SOLIDS.length!==4||!p.DESIGN_SPACE||!Number.isFinite(p.PROBE_HEAT_J)||!p.REFERENCE_FLUID)throw Error('ZETA: incompatible legacy MATTER descriptors');
 return p;
}
export function getPhysicsPort(){return defaultPort;}
export function requirePhysicsPort(p=defaultPort){return validatePhysicsPort(p);}
// Compatibility for host entry points. Never auto-loads a provider or replaces one.
export function configurePhysicsPort(p){validatePhysicsPort(p);if(defaultPort&&defaultPort!==p)throw Error('ZETA: physics port already configured');defaultPort=p;({SOLIDS,DESIGN_SPACE,PROBE_HEAT_J,REFERENCE_FLUID}=p);HYDROS_VERSION=p.implementationVersion;HYDROS_PORT_VERSION=p.version;return p;}
export const normalizeDesign=(...a)=>requirePhysicsPort().normalizeDesign(...a);
export const designId=(...a)=>requirePhysicsPort().designId(...a);
export const designInputs=(...a)=>requirePhysicsPort().designInputs(...a);
export const evaluateDesign=(...a)=>requirePhysicsPort().evaluateDesign(...a);
export const probeFluid=(...a)=>requirePhysicsPort().probeFluid(...a);
export const validateFluid=(...a)=>requirePhysicsPort().validateFluid(...a);

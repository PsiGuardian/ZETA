// Selective vendor ABI v1. Metadata only until a capability is requested.
// This entry point never starts a world, worker, scheduler or render loop.
const deepFreeze=value=>{if(value&&typeof value==='object'){for(const v of Object.values(value))deepFreeze(v);Object.freeze(value);}return value;};
export const manifest=deepFreeze({
  "abi": 1,
  "framework": "ZETA",
  "frameworkVersion": "1.28.0",
  "sourceBase": "5cd9260551accbb8fcfc41d5f06d528dfe923f00",
  "modules": [
    "adapters/visual-host.js",
    "src/abstractio.mjs",
    "src/actio.mjs",
    "src/adaptatio.mjs",
    "src/artifex.mjs",
    "src/associatio.mjs",
    "src/auctoritas.mjs",
    "src/biological-events.mjs",
    "src/biosphera.js",
    "src/causa.js",
    "src/civilitas.mjs",
    "src/coevolution.js",
    "src/cognition.js",
    "src/communitas.mjs",
    "src/complementaritas.mjs",
    "src/compositio-functionalis.mjs",
    "src/concordia.mjs",
    "src/configuratio-consent.mjs",
    "src/configuratio.mjs",
    "src/confluence.js",
    "src/confluentia.mjs",
    "src/consensus.mjs",
    "src/constitutio.mjs",
    "src/cooperatio.mjs",
    "src/creatio.mjs",
    "src/cultura-activitas.mjs",
    "src/cultura-vitalis.mjs",
    "src/disciplina.mjs",
    "src/divergence.js",
    "src/diversitas.mjs",
    "src/divisio-operis.mjs",
    "src/dynamics.js",
    "src/echo.js",
    "src/entropy.js",
    "src/evolution/index.js",
    "src/experimentatio.mjs",
    "src/experimentum.mjs",
    "src/exploratio.mjs",
    "src/fab-c23-learning.mjs",
    "src/fauna-natura.js",
    "src/fauna.js",
    "src/fides.mjs",
    "src/formal-audit.js",
    "src/functionalitas.mjs",
    "src/game-bridge.js",
    "src/game-worker.js",
    "src/grh.js",
    "src/harmonia.js",
    "src/hereditas.mjs",
    "src/homeostasis.mjs",
    "src/imitatio.mjs",
    "src/inquisitio.js",
    "src/institutio-vivens.mjs",
    "src/institution.js",
    "src/instrument-learning.mjs",
    "src/instrumenta.mjs",
    "src/intelligentia.mjs",
    "src/intentio.mjs",
    "src/interpretatio.js",
    "src/inventio-composita.mjs",
    "src/inventio.mjs",
    "src/kinesis.js",
    "src/lingua.js",
    "src/logos.js",
    "src/magisterium.mjs",
    "src/maintentio.mjs",
    "src/manipulation-learning.mjs",
    "src/manufactura.mjs",
    "src/matter.js",
    "src/metabolica.mjs",
    "src/metabolismos.js",
    "src/metacognitio.mjs",
    "src/methodus.mjs",
    "src/motion-learning.mjs",
    "src/natura.js",
    "src/nexus.mjs",
    "src/optimatio.mjs",
    "src/organisatio.mjs",
    "src/paideia.mjs",
    "src/participatio.mjs",
    "src/perceptio-beliefs.mjs",
    "src/perceptio-continuity.mjs",
    "src/perceptio-events.mjs",
    "src/perceptio-patterns.mjs",
    "src/perceptio-session.mjs",
    "src/perceptio.js",
    "src/perennitas.mjs",
    "src/perfectio.mjs",
    "src/peritia.mjs",
    "src/phantasia.js",
    "src/physical-fabrication-learning.mjs",
    "src/physics-port.js",
    "src/physiologia.js",
    "src/pluralitas.mjs",
    "src/portable-food.js",
    "src/praeferentia.mjs",
    "src/praevisio.mjs",
    "src/proprioceptio.mjs",
    "src/reciprocitas.mjs",
    "src/recognitio.mjs",
    "src/recompositio.mjs",
    "src/regulatio.mjs",
    "src/release.js",
    "src/representation.mjs",
    "src/resilientia.js",
    "src/sapientia.mjs",
    "src/sdk.js",
    "src/sensorimotor-regulatio.mjs",
    "src/session-worker.js",
    "src/societas.mjs",
    "src/specialisatio.mjs",
    "src/spectrum.js",
    "src/strategia.mjs",
    "src/structura-intent.mjs",
    "src/substitutio.mjs",
    "src/sustentatio.mjs",
    "src/synergia.mjs",
    "src/theta.js",
    "src/topology.js",
    "src/traditio-activitas.mjs",
    "src/traditio-multiplex.mjs",
    "src/traditio-vitalis.mjs",
    "src/traditio-vivens.mjs",
    "src/traditio.js",
    "src/transmissio.mjs",
    "src/vita.js"
  ],
  "vendorFiles": [
    "LICENSE",
    "plugin.js",
    "src/cognition.js",
    "src/cooperatio.mjs",
    "src/perceptio-patterns.mjs",
    "src/recognitio.mjs"
  ],
  "capabilities": [
    {
      "id": "cognition.entropy",
      "module": "src/cognition.js",
      "symbol": "entropy",
      "kind": "epistemic",
      "dependencies": []
    },
    {
      "id": "cognition.prior",
      "module": "src/cognition.js",
      "symbol": "prior",
      "kind": "epistemic",
      "dependencies": []
    },
    {
      "id": "cognition.predictive",
      "module": "src/cognition.js",
      "symbol": "predictive",
      "kind": "epistemic",
      "dependencies": []
    },
    {
      "id": "cognition.posterior",
      "module": "src/cognition.js",
      "symbol": "posterior",
      "kind": "epistemic",
      "dependencies": []
    },
    {
      "id": "cognition.informationGain",
      "module": "src/cognition.js",
      "symbol": "informationGain",
      "kind": "epistemic",
      "dependencies": []
    },
    {
      "id": "cognition.planExperiments",
      "module": "src/cognition.js",
      "symbol": "planExperiments",
      "kind": "epistemic",
      "dependencies": []
    },
    {
      "id": "cooperatio.cooperationAssessmentEvent",
      "module": "src/cooperatio.mjs",
      "symbol": "cooperationAssessmentEvent",
      "kind": "attested-observation",
      "dependencies": []
    },
    {
      "id": "cooperatio.cooperationReport",
      "module": "src/cooperatio.mjs",
      "symbol": "cooperationReport",
      "kind": "attested-observation",
      "dependencies": []
    },
    {
      "id": "cooperatio.cooperationPreference",
      "module": "src/cooperatio.mjs",
      "symbol": "cooperationPreference",
      "kind": "attested-observation",
      "dependencies": []
    },
    {
      "id": "recognitio.patternAssociationEvent",
      "module": "src/recognitio.mjs",
      "symbol": "patternAssociationEvent",
      "kind": "attested-observation",
      "dependencies": ["src/perceptio-patterns.mjs"]
    },
    {
      "id": "recognitio.recognizePattern",
      "module": "src/recognitio.mjs",
      "symbol": "recognizePattern",
      "kind": "epistemic",
      "dependencies": ["src/perceptio-patterns.mjs"]
    }
  ]
});
const loaders=Object.freeze({
  "src/cognition.js":()=>import("./src/cognition.js"),
  "src/cooperatio.mjs":()=>import("./src/cooperatio.mjs"),
  "src/recognitio.mjs":()=>import("./src/recognitio.mjs")
});
const modules=new Map();
const capabilities=new Map(manifest.capabilities.map(row=>[row.id,row]));
export function listCapabilities(){return manifest.capabilities;}
export function listModules(){return manifest.modules;}
export async function loadCapability(id){
  const row=capabilities.get(id);
  if(!row)throw new RangeError('Unqualified capability: '+id);
  if(!modules.has(row.module)){
    const pending=loaders[row.module]();
    modules.set(row.module,pending);
    pending.catch(()=>{if(modules.get(row.module)===pending)modules.delete(row.module);});
  }
  const value=(await modules.get(row.module))[row.symbol];
  if(typeof value!=='function')throw new TypeError('Invalid callable export: '+id);
  return value;
}

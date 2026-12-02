import {vitalPracticeDestination} from './traditio-vitalis.mjs';
import {maintenanceDestination} from './sustentatio.mjs';
import {regulationReport,regulatoryBias} from './regulatio.mjs';
import {homeostaticBias} from './homeostasis.mjs';
import {initAuthority,prepareAuthority,applyAuthority,locomotionIntent,finishAuthority,assertAuthority} from './auctoritas.mjs';
import {routeEvidence,materialRoutePlan} from './sapientia.mjs';
import {metacognitivePreference} from './metacognitio.mjs';
import {validateForecastTrials} from './praevisio.mjs';
import {rememberResilienceAction} from './resilientia.js';
import {CIRCULATIO_PROFILE,requireCirculation,updateCirculation,assertCirculationState,circulationScores,activateCirculation} from './circulatio.js';
import {VITALIS_PROFILE,requireVitalis,initVitalis,beginVitalis,recordFood,recordDebit,recordTransfer,finishVitalis,deathVitalis,assertVitalis} from './vitalis.js';
import {ageAvailable,validLifetime} from './lifetime.js';
import {cultureBegin,cultureFinish,cultureProposal,assertCulture} from './traditio.js';
import {associations,proposeTrial} from './associatio.mjs';
import {nativeProbe} from './experimentum.mjs';
import {nativeForecastPreference} from './praevisio.mjs';
import {nativeStrategy} from './strategia.mjs';
import {nativeConceptPreference} from './abstractio.mjs';
export * from './traditio.js';
import {inquisitioPlan,inquiryBias} from './inquisitio.js';
export * from './inquisitio.js';
export * from './causa.js';
import {ECHO_PROFILE,echoBegin,echoFinish,echoBias,assertEcho} from './echo.js';
export * from './echo.js';
export * from './interpretatio.js';
import {KINESIS_CHANNELS,motorIntention,assertMotorEpisode} from './kinesis.js';
import {subjectiveFrame,subjectiveInvestigation,assertSubjective} from './phantasia.js';
import {requirePortableFood} from './portable-food.js';
import {requireWildlife,requireTissue,assertWildlife} from './fauna-natura.js';
import {NATURA_PROFILE,NATURA_ENGINE_VERSION,requireNatura,initNatura,humanPlan,humanMove,gatedUptake,assertNatura} from './natura.js';
export {NATURA_PROFILE,NATURA_ENGINE_VERSION} from './natura.js';
import {accessibleTokens,priorityOffsets,chooseSocialPeer,SPECTRUM_CHANNELS} from './spectrum.js';
import {actionBiases,validInfluenceBank} from './harmonia.js';
import {SIMULATION_VERSIONS,simulationVersion} from './release.js';
import {BIOSPHERE_PROFILE,BIOSPHERE_ENGINE_VERSION,requireBiosphere,sharedFaunaResources} from './biosphera.js';
export {BIOSPHERE_PROFILE,BIOSPHERE_ENGINE_VERSION} from './biosphera.js';
import {syncMetabolicCell,METAB_PROFILE,METAB_ENGINE_VERSION,requireMetabolism,initializeMetabolism,regenerateMetabolism,consumeMetabolism,physicalExposure,assertMetabolism} from './metabolismos.js';
export {METAB_PROFILE,METAB_ENGINE_VERSION} from './metabolismos.js';
import {PHYSIO_PROFILE,PHYSIO_ENGINE_VERSION,initializePhysiology,initBody,dependent,carePeer,physiologyScores,physiologyMetabolism,deliverCare,assertPhysiology} from './physiologia.js';
export {PHYSIO_PROFILE,PHYSIO_ENGINE_VERSION} from './physiologia.js';
import {FAUNA_PROFILE,FAUNA_ENGINE_VERSION,initializeFauna,stepFauna,assertFauna} from './fauna.js';
export {FAUNA_PROFILE,FAUNA_ENGINE_VERSION,SPECIES} from './fauna.js';
import {VITA_ENGINE_VERSION,VITA_PROFILE,initializeVita,vitaRegenerate,vitaScores,vitaTarget,vitaMetabolism,vitaConceptions,vitaDeliver,vitaDeaths,assertVita} from './vita.js';
export {VITA_ENGINE_VERSION,VITA_PROFILE,VITA_RULES} from './vita.js';
import {uniform,opportunity,CATEGORIES,zetaField,ZEROS,primeAt,MODES} from './arithmetic.js';
export {uniform,opportunity,CATEGORIES,zetaField,ZEROS,primeAt,MODES};
export * from './grh.js';
export * from './theta.js';
import {EntropyMonitor} from './entropy.js';
export * from './entropy.js';
import {topologyReport} from './topology.js';
export * from './topology.js';
import {MatterEngine} from './matter.js';
export * from './matter.js';
export * as cognition from './cognition.js';
import {getPhysicsPort,validatePhysicsPort} from './physics-port.js';
export {HYDROS_VERSION,HYDROS_PORT_VERSION,configurePhysicsPort,getPhysicsPort,REQUIRED_PHYSICS_PORT_VERSION} from './physics-port.js';
import {Evolution} from './evolution/index.js';
export * from './evolution/index.js';
import {DynamicsMonitor} from './dynamics.js';
export * from './dynamics.js';
import {Logos} from './logos.js';
export * from './logos.js';
import {Lingua} from './lingua.js';
export * from './lingua.js';
import {Institution} from './institution.js';
export * from './institution.js';
import {Coevolution} from './coevolution.js';
export * from './coevolution.js';
import {ConfluenceMonitor} from './confluence.js';
export * from './confluence.js';
import {DivergenceMonitor} from './divergence.js';
export * from './divergence.js';
// Legacy checkpoint protocol remains 1.7.2; VITA snapshots use 1.8.0.
export const LEGACY_ENGINE_VERSION=SIMULATION_VERSIONS.legacy;
export {RELEASE_VERSION, RELEASE_VERSION as VERSION} from './release.js';
export const MATERIALS=Object.freeze(['pierre','bois','fibres','eau','argile','chaleur']);
export const ACTIONS=Object.freeze(['forage','explore','experiment','communicate','cooperate','rest','reproduce']);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const popcount=x=>{let n=0;while(x){x&=x-1;n++;}return n;};
const clone=x=>JSON.parse(JSON.stringify(x));
const initialCounts=names=>Object.fromEntries(names.map(x=>[x,0]));
export function describeKnowledge(mask){return MATERIALS.filter((_,i)=>mask&(1<<i)).join(' + ');}
export const DEFAULT_CONFIG=Object.freeze({seed:27,mode:'grh',width:6,height:6,initialPopulation:48,maxPopulation:240,period:8,modes:16,beta:1.5,maxTicks:20000});
export function validateConfig(input={}) {
  const c={...DEFAULT_CONFIG,...input};
  for(const key of Object.keys(c))if(!(key in DEFAULT_CONFIG)&&key!=='biology'&&key!=='fauna'&&key!=='physiology'&&key!=='metabolism'&&key!=='biosphere'&&key!=='natura'&&key!=='echo'&&key!=='vitalis'&&key!=='circulatio'&&key!=='locomotionAuthority'&&key!=='subsistenceAuthority')throw new Error(`Unknown config: ${key}`);
  if(c.subsistenceAuthority!==undefined&&(c.subsistenceAuthority!=='external-acquisition-v1'||c.locomotionAuthority!=='external-v1'))throw Error('ASSIMILATIO requires external locomotion');
  if(c.locomotionAuthority!==undefined&&(c.locomotionAuthority!=='external-v1'||c.natura!==NATURA_PROFILE))throw Error('AUCTORITAS requires NATURA');
  if(c.circulatio!==undefined&&(c.circulatio!==CIRCULATIO_PROFILE||c.vitalis!==VITALIS_PROFILE))throw Error('Invalid CIRCULATIO profile');
  if(c.vitalis!==undefined&&(c.vitalis!==VITALIS_PROFILE||c.natura!==NATURA_PROFILE||c.echo!==ECHO_PROFILE))throw Error('Invalid VITALIS profile');
  if(c.echo!==undefined&&c.echo!==ECHO_PROFILE)throw Error('Invalid ECHO profile');
  if(c.biology!==undefined&&c.biology!==VITA_PROFILE)throw Error('Invalid biology profile');
  if(c.physiology!==undefined&&(c.physiology!==PHYSIO_PROFILE||c.biology!==VITA_PROFILE))throw Error('Invalid physiology profile');
  if(c.metabolism!==undefined&&(c.metabolism!==METAB_PROFILE||c.physiology!==PHYSIO_PROFILE))throw Error('Invalid metabolism profile');
  if(c.biosphere!==undefined&&(c.biosphere!==BIOSPHERE_PROFILE||c.metabolism!==METAB_PROFILE||c.fauna!==FAUNA_PROFILE))throw Error('Invalid biosphere profile');
  if(c.natura!==undefined&&(c.natura!==NATURA_PROFILE||c.biosphere!==BIOSPHERE_PROFILE))throw Error('Invalid NATURA profile');
  if(c.fauna!==undefined&&(c.fauna!==FAUNA_PROFILE||c.biology!==VITA_PROFILE))throw Error('Invalid fauna profile');
  if(!MODES.includes(c.mode))throw new Error('Invalid mode');
  for(const [k,min,max] of [['seed',0,4294967295],['width',2,16],['height',2,16],['initialPopulation',1,2000],['maxPopulation',1,2000],['period',2,64],['modes',1,16],['maxTicks',1,20000]])if(!Number.isInteger(c[k])||c[k]<min||c[k]>max)throw new RangeError(k);
  if(c.initialPopulation>c.maxPopulation||!Number.isFinite(c.beta)||c.beta<0||c.beta>5||Math.ceil(c.maxTicks/c.period)*c.width*c.height+1024>2_000_000)throw new RangeError('Config capacity');
  return c;
}
function addKnowledge(a,k){if(a.knowledge.includes(k))return false;a.knowledge.push(k);a.knowledge.sort((x,y)=>x-y);return true;}
function agent(seed,id,cell,born,parent=null){
  const r=k=>uniform(seed,100,id,k);
  return {id,cell,born,age:parent?0:Math.floor(18+r(1)*45),maxAge:Math.floor(210+r(2)*130),energy:parent?24:48+r(3)*24,curiosity:parent?clamp(parent.curiosity+(r(4)-.5)*.24,.05,.95):.15+r(4)*.7,sociability:parent?clamp(parent.sociability+(r(5)-.5)*.24,.05,.95):.15+r(5)*.7,knowledge:parent&&parent.knowledge.length?[parent.knowledge[Math.floor(r(6)*parent.knowledge.length)]]:[],ties:{},lastBirth:born,action:'rest',parent:parent?.id??null,experience:0,memory:[]};
}
function makeWorld(c){
  const cells=Array.from({length:c.width*c.height},(_,id)=>{
    const r=k=>uniform(c.seed,101,id,k);let materials=1<<Math.floor(r(1)*6);
    for(let k=0;k<6;k++)if(r(10+k)<.42)materials|=1<<k;
    const capacity=18+r(2)*42;return {id,food:capacity*(.65+r(3)*.35),capacity,regen:.35+r(4)*.75,materials};
  });
  const agents=Array.from({length:c.initialPopulation},(_,i)=>agent(c.seed,i+1,Math.floor(uniform(c.seed,102,i)*cells.length),0));
  return {tick:0,influences:[],nextId:agents.length+1,cells,agents,metrics:{births:0,deaths:0,innovations:0,observations:0,transmissions:0,cooperations:0,migrations:0,capBlocked:0,opportunities:initialCounts(CATEGORIES),exposures:initialCounts(CATEGORIES),actions:initialCounts(ACTIONS),discovered:[]}};
}
function neighbors(c,id){const x=id%c.width,y=Math.floor(id/c.width);return [x>0?id-1:-1,x<c.width-1?id+1:-1,y>0?id-c.width:-1,y<c.height-1?id+c.width:-1].filter(n=>n>=0);}
function addTie(a,id){const keys=Object.keys(a.ties);if(!(id in a.ties)&&keys.length>=8){const k=keys.sort((x,y)=>a.ties[x]-a.ties[y]||Number(x)-Number(y))[0];delete a.ties[k];}a.ties[id]=Math.min(100,(a.ties[id]??0)+1);}
function entropy(counts){const total=counts.reduce((a,b)=>a+b,0);return total?counts.reduce((s,n)=>n?s-(n/total)*Math.log2(n/total):s,0):0;}
export class ZetaEngine {
  constructor(config={}, {physicsPort=getPhysicsPort()}={}){Object.defineProperty(this,"physicsPort",{value:physicsPort===null?null:validatePhysicsPort(physicsPort)});this.config=Object.freeze(validateConfig(config));if(this.config.echo&&this.config.natura&&typeof requireNatura(this.physicsPort).landmarks!=='function')throw Error('CAUSA requires landmark observation port');this.state=makeWorld(this.config);if(this.config.locomotionAuthority)this.state.auctoritas=initAuthority();if(this.config.biology)initializeVita(this.state,this.config);if(this.config.physiology)initializePhysiology(this.state);if(this.config.natura)requireNatura(this.physicsPort).prepare(this.state.cells,this.config);if(this.config.natura)requireWildlife(this.physicsPort).prepare(this.state.cells,this.config);if(this.config.metabolism)initializeMetabolism(this.state,requireMetabolism(this.physicsPort));if(this.config.biosphere)requireBiosphere(this.physicsPort).initialize(this.state.metabolism);if(this.config.natura)requirePortableFood(this.physicsPort).initialize(this.state.metabolism);if(this.config.natura)for(const a of this.state.agents)initNatura(a,this.config,requireNatura(this.physicsPort));if(this.config.fauna)initializeFauna(this.state,this.config,this.config.natura?requireWildlife(this.physicsPort):null,this.config.natura?requireTissue(this.physicsPort):null);if(this.config.vitalis)initVitalis(this.state,requireVitalis(this.physicsPort));if(this.config.circulatio)updateCirculation(this.state,requireCirculation(this.physicsPort),requireVitalis(this.physicsPort));this._epoch=-1;this._schedule=[];this._traceId=null;this.lastTrace=null;this._entropy=null;this._matter=null;this._evolution=null;this._dynamics=null;this._logos=null;this._lingua=null;this._institution=null;this._coevolution=null;this._divergence=null;this._confluence=null;}
  snapshot(){return {version:simulationVersion(this.config),config:{...this.config},state:clone(this.state),...(this._entropy?{entropy:this._entropy.snapshot()}: {}),...(this._matter?{matter:this._matter.snapshot()}: {}),...(this._evolution?{evolution:this._evolution.snapshot()}: {}),...(this._dynamics?{dynamics:this._dynamics.snapshot()}: {}),...(this._logos?{logos:this._logos.snapshot()}: {}),...(this._lingua?{lingua:this._lingua.snapshot()}: {}),...(this._institution?{institution:this._institution.snapshot()}: {}),...(this._coevolution?{coevolution:this._coevolution.snapshot()}: {}),...(this._divergence?{divergence:this._divergence.snapshot()}: {}),...(this._confluence?{confluence:this._confluence.snapshot()}: {})};}
  static restore(s,dependencies={}){
    if(s?.config?.circulatio){if(s.version!==SIMULATION_VERSIONS.circulatio)throw Error('CIRCULATIO version mismatch');s={...s,version:SIMULATION_VERSIONS.vitalis};}else if(s?.version===SIMULATION_VERSIONS.circulatio)throw Error('CIRCULATIO version mismatch');
    if(s?.config?.vitalis){if(s.version!==SIMULATION_VERSIONS.vitalis)throw Error('VITALIS version or monitor mismatch');s={...s,version:SIMULATION_VERSIONS.echo};}else if(s?.version===SIMULATION_VERSIONS.vitalis)throw Error('VITALIS version mismatch');
    if(s?.config?.echo){if(s.version!==SIMULATION_VERSIONS.echo)throw Error('ECHO version mismatch');const {echo,vitalis,circulatio,...base}=s.config;s={...s,version:simulationVersion(base)};}else if(s?.version===SIMULATION_VERSIONS.echo)throw Error('ECHO version mismatch');
    if(s?.version!==NATURA_ENGINE_VERSION&&s?.version!==BIOSPHERE_ENGINE_VERSION&&s?.version!==METAB_ENGINE_VERSION&&s?.version!==PHYSIO_ENGINE_VERSION&&s?.version!==FAUNA_ENGINE_VERSION&&s?.version!==VITA_ENGINE_VERSION&&s?.version!==LEGACY_ENGINE_VERSION&&s?.version!=='1.7.1'&&s?.version!=='1.7.0'&&s?.version!=='1.6.0'&&s?.version!=='1.5.0'&&s?.version!=='1.4.0'&&s?.version!=='1.3.0'&&s?.version!=='1.2.0'&&s?.version!=='1.1.0'&&s?.version!=='1.0.0'&&s?.version!=='0.9.0'&&s?.version!=='0.8.0'&&s?.version!=='0.7.0'&&s?.version!=='0.6.1'&&s?.version!=='0.6.0'&&s?.version!=='0.5.0'&&s?.version!=='0.4.0'&&s?.version!=='0.3.0'&&!(s?.version==='0.2.0'&&['random','prime','zeta','spectral-control','grh-control','grh'].includes(s.config?.mode))&&!(s?.version==='0.1.0'&&['random','prime','zeta'].includes(s.config?.mode)))throw new Error('Snapshot version mismatch');
    if((s.version===NATURA_ENGINE_VERSION)!==(s.config?.natura===NATURA_PROFILE))throw Error('NATURA version mismatch');const bioVersion=s.version===NATURA_ENGINE_VERSION?BIOSPHERE_ENGINE_VERSION:s.version;
    if((bioVersion===BIOSPHERE_ENGINE_VERSION)!==(s.config?.biosphere===BIOSPHERE_PROFILE)||([NATURA_ENGINE_VERSION,BIOSPHERE_ENGINE_VERSION,METAB_ENGINE_VERSION].includes(bioVersion))!==(s.config?.metabolism===METAB_PROFILE)||([NATURA_ENGINE_VERSION,BIOSPHERE_ENGINE_VERSION,METAB_ENGINE_VERSION,PHYSIO_ENGINE_VERSION].includes(bioVersion))!==(s.config?.physiology===PHYSIO_PROFILE)||(bioVersion!==BIOSPHERE_ENGINE_VERSION&&bioVersion!==PHYSIO_ENGINE_VERSION&&bioVersion!==METAB_ENGINE_VERSION&&(bioVersion===FAUNA_ENGINE_VERSION)!==(s.config?.fauna===FAUNA_PROFILE))||([NATURA_ENGINE_VERSION,BIOSPHERE_ENGINE_VERSION,METAB_ENGINE_VERSION,PHYSIO_ENGINE_VERSION,FAUNA_ENGINE_VERSION,VITA_ENGINE_VERSION].includes(bioVersion))!==(s.config?.biology===VITA_PROFILE))throw Error('Biology version mismatch');const e=new ZetaEngine(s.config,dependencies);e.state=clone(s.state);e.assertInvariants();if(s.entropy){if(![NATURA_ENGINE_VERSION,BIOSPHERE_ENGINE_VERSION,METAB_ENGINE_VERSION,PHYSIO_ENGINE_VERSION,FAUNA_ENGINE_VERSION,VITA_ENGINE_VERSION,LEGACY_ENGINE_VERSION,'1.7.1','1.7.0','1.6.0','1.5.0','1.4.0','1.3.0','1.2.0','1.1.0','1.0.0','0.9.0','0.8.0','0.7.0','0.6.1','0.6.0','0.5.0','0.4.0'].includes(s.version))throw new Error('Unexpected entropy checkpoint');e._entropy=EntropyMonitor.restore(e.state,s.entropy);}if(s.matter){if(![NATURA_ENGINE_VERSION,BIOSPHERE_ENGINE_VERSION,METAB_ENGINE_VERSION,PHYSIO_ENGINE_VERSION,FAUNA_ENGINE_VERSION,VITA_ENGINE_VERSION,LEGACY_ENGINE_VERSION,'1.7.1','1.7.0','1.6.0','1.5.0','1.4.0','1.3.0','1.2.0','1.1.0','1.0.0','0.9.0','0.8.0','0.7.0','0.6.1','0.6.0'].includes(s.version))throw new Error('Unexpected matter checkpoint');e._matter=MatterEngine.restore(e.state,e.config,s.matter,e.physicsPort);}if(s.evolution){if(![NATURA_ENGINE_VERSION,BIOSPHERE_ENGINE_VERSION,METAB_ENGINE_VERSION,PHYSIO_ENGINE_VERSION,FAUNA_ENGINE_VERSION,VITA_ENGINE_VERSION,LEGACY_ENGINE_VERSION,'1.7.1','1.7.0','1.6.0','1.5.0','1.4.0','1.3.0','1.2.0','1.1.0','1.0.0','0.9.0','0.8.0'].includes(s.version))throw new Error('Unexpected evolution checkpoint');e._evolution=Evolution.restore(s.evolution,e.state,e.config);}if(s.dynamics){if(![NATURA_ENGINE_VERSION,BIOSPHERE_ENGINE_VERSION,METAB_ENGINE_VERSION,PHYSIO_ENGINE_VERSION,FAUNA_ENGINE_VERSION,VITA_ENGINE_VERSION,LEGACY_ENGINE_VERSION,'1.7.1','1.7.0','1.6.0','1.5.0','1.4.0','1.3.0','1.2.0','1.1.0','1.0.0','0.9.0'].includes(s.version))throw new Error('Unexpected dynamics checkpoint');e._dynamics=DynamicsMonitor.restore(s.dynamics,e.state);}if(s.logos){if(![NATURA_ENGINE_VERSION,BIOSPHERE_ENGINE_VERSION,METAB_ENGINE_VERSION,PHYSIO_ENGINE_VERSION,FAUNA_ENGINE_VERSION,VITA_ENGINE_VERSION,LEGACY_ENGINE_VERSION,"1.7.1","1.7.0","1.6.0","1.5.0","1.4.0","1.3.0","1.2.0"].includes(s.version)||!e._matter)throw new Error("Unexpected LOGOS checkpoint");e._logos=Logos.restore(e.state,s.logos,e._matter);}if(s.lingua){if(![NATURA_ENGINE_VERSION,BIOSPHERE_ENGINE_VERSION,METAB_ENGINE_VERSION,PHYSIO_ENGINE_VERSION,FAUNA_ENGINE_VERSION,VITA_ENGINE_VERSION,LEGACY_ENGINE_VERSION,"1.7.1","1.7.0","1.6.0","1.5.0","1.4.0","1.3.0"].includes(s.version)||(!e._logos&&s.lingua.totals?.modelRounds>0))throw Error("Unexpected LINGUA checkpoint");e._lingua=Lingua.restore(e.state,e.config,s.lingua);}if(s.institution){if(![NATURA_ENGINE_VERSION,BIOSPHERE_ENGINE_VERSION,METAB_ENGINE_VERSION,PHYSIO_ENGINE_VERSION,FAUNA_ENGINE_VERSION,VITA_ENGINE_VERSION,LEGACY_ENGINE_VERSION,"1.7.1","1.7.0","1.6.0","1.5.0","1.4.0"].includes(s.version))throw Error("Unexpected INSTITUTION checkpoint");e._institution=Institution.restore(e.state,e.config,s.institution);}if(s.coevolution){if(![NATURA_ENGINE_VERSION,BIOSPHERE_ENGINE_VERSION,METAB_ENGINE_VERSION,PHYSIO_ENGINE_VERSION,FAUNA_ENGINE_VERSION,VITA_ENGINE_VERSION,LEGACY_ENGINE_VERSION,"1.7.1","1.7.0","1.6.0","1.5.0"].includes(s.version))throw Error("Unexpected COEVOLUTION checkpoint");e._coevolution=Coevolution.restore(e.state,e.config,s.coevolution);}if(s.divergence){if(![NATURA_ENGINE_VERSION,BIOSPHERE_ENGINE_VERSION,METAB_ENGINE_VERSION,PHYSIO_ENGINE_VERSION,FAUNA_ENGINE_VERSION,VITA_ENGINE_VERSION,LEGACY_ENGINE_VERSION,"1.7.1","1.7.0","1.6.0"].includes(s.version)||!e._evolution)throw Error("Unexpected DIVERGENCE checkpoint");e._divergence=DivergenceMonitor.restore(s.divergence,e.state,e._evolution);}if(s.confluence){if(![NATURA_ENGINE_VERSION,BIOSPHERE_ENGINE_VERSION,METAB_ENGINE_VERSION,PHYSIO_ENGINE_VERSION,FAUNA_ENGINE_VERSION,VITA_ENGINE_VERSION,LEGACY_ENGINE_VERSION,"1.7.1","1.7.0"].includes(s.version)||!e._divergence)throw Error("Unexpected CONFLUENCE checkpoint");e._confluence=ConfluenceMonitor.restore(s.confluence,e.state,e._divergence,e._lingua);}return e;
  }
  enableConfluence(){if(!this._divergence)throw Error("Enable DIVERGENCE first");if(!this._confluence)this._confluence=new ConfluenceMonitor(this.state,this._divergence,this._lingua);return this.confluenceReport();}
  confluenceReport(id){if(!this._confluence)throw Error("Enable CONFLUENCE first");return this._confluence.report(this.state,this._lingua,id);}
  enableDivergence(){if(!this._evolution)throw Error("Enable evolution first");if(!this._divergence){if(this._evolution.active.size)throw Error("Enable DIVERGENCE before active Psi");this._divergence=new DivergenceMonitor(this.state);}return this.divergenceReport();}
  trackDivergence(id){if(!this._divergence)throw Error("Enable DIVERGENCE first");this._divergence.track(id,this.state,this._evolution);this._confluence?.track(this._divergence.records.get(id),this.state);return this.divergenceReport(id);}
  divergenceReport(id){if(!this._divergence)throw Error("Enable DIVERGENCE first");return this._divergence.report(id);}
  enableCoevolution(options={}){if(Object.keys(options).some(k=>k!=="policy"))throw Error("Invalid COEVOLUTION options");if(!this._coevolution)this._coevolution=new Coevolution(this.state,this.config,options);else if(options.policy!==undefined&&options.policy!==this._coevolution.policy)throw Error("COEVOLUTION policy fixed");return this.coevolutionReport();}
  coevolutionReport(){if(!this._coevolution)throw Error("Enable COEVOLUTION first");return this._coevolution.report(this.state);}
  enableInstitution(options={}){if(Object.keys(options).some(k=>k!=="policy"))throw Error("Invalid INSTITUTION options");if(!this._institution)this._institution=new Institution(this.state,this.config,options);else if(options.policy!==undefined&&options.policy!==this._institution.policy)throw Error("INSTITUTION policy fixed");return this.institutionReport();}
  institutionReport(){if(!this._institution)throw Error("Enable INSTITUTION first");return this._institution.report(this.state);}
  enableLingua(options={}){if(Object.keys(options).some(k=>k!=="policy"))throw Error("Invalid LINGUA options");if(!this._lingua)this._lingua=new Lingua(this.state,this.config,options);else if(options.policy!==undefined&&options.policy!==this._lingua.policy)throw Error("LINGUA policy fixed");return this.linguaReport();}
  linguaReport(id){if(!this._lingua)throw Error("Enable LINGUA first");return this._lingua.report(this.state,id,this._logos);}
  enableLogos(options={}){if(!this._matter)throw new Error("Enable discovery first");if(Object.keys(options).some(k=>k!=="policy"))throw new Error("Invalid LOGOS options");if(options.policy&&options.policy!=="observe"&&this._matter.policy!=="random")throw new Error("Active LOGOS requires random discovery");if(!this._logos)this._logos=new Logos(this.state,{...options,physicsPort:this.physicsPort},this._matter.totals.completed);else if(options.policy&&options.policy!==this._logos.policy)throw new Error("LOGOS policy fixed");return this.logosReport();}
  logosReport(id){if(!this._logos)throw new Error("Enable LOGOS first");return this._logos.report(this.state,id);}
  enableDynamics(options={}){if(!this._dynamics)this._dynamics=new DynamicsMonitor(this.state,options);else if(Object.entries(options).some(([k,v])=>this._dynamics.options[k]!==v))throw new Error('Dynamics options fixed');return this.dynamicsReport();}
  dynamicsReport(){if(!this._dynamics)throw new Error('Enable dynamics first');return this._dynamics.report();}
  enableEvolution(options={}){if(!this._evolution)this._evolution=new Evolution(this.state,this.config,options);else if(Object.keys(options).some(k=>k!=='policy')||(options.policy&&options.policy!==this._evolution.policy))throw new Error('Evolution policy fixed');return this.evolutionReport();}
  evolutionReport(id){if(!this._evolution)throw new Error('Enable evolution first');return this._evolution.report(this.state,id);}
  enableMatter(options={}){if(!this._matter)this._matter=new MatterEngine(this.state,this.config,{...options,physicsPort:this.physicsPort});else if(options.policy&&options.policy!==this._matter.policy)throw new Error('MATTER policy is fixed');return this.matterReport();}
  matterReport(){if(!this._matter)throw new Error('Enable MATTER first');return this._matter.report(this.state);}
  cognitionReport(id){if(!this._matter?.cognition)throw new Error('Enable cognitive discovery first');return {...this._matter.cognition.report(id),lastPlan:clone(this._matter.cognition.lastPlan??null)};}
  setFluidField(cell,fluid){if(!this._matter)throw new Error('Enable MATTER first');this._matter.setFluid(cell,fluid);}
  topologyReport(options){return topologyReport(this.state,options);}
  enableEntropy(){if(!this._entropy)this._entropy=new EntropyMonitor(this.state);return this.entropyReport();}
  entropyReport(){if(!this._entropy)throw new Error('Enable entropy first');return this._entropy.report(this.state);}
  /** Fictional, bounded suggestion. It never forces an action or bypasses its prerequisites. */
  setInfluence(id,action,strength,duration){
    if(this.config.biology&&action==='reproduce')throw Error('VITA reproduction is autonomous');
    if(!this.state.agents.some(a=>a.id===id)||!ACTIONS.includes(action)||!Number.isFinite(strength)||Math.abs(strength)>1||!Number.isInteger(duration)||duration<1||duration>1000)throw new RangeError('Influence parameters');
    if(this._evolution?.active.has(id))throw new Error('Active Psi');if(this.state.influences.some(x=>x.id===id&&Object.hasOwn(x,'eventId')))throw Error('Active scheduled influence');this.clearInfluence(id);this.state.influences.push({id,action,strength,until:this.state.tick+duration});
  }
  addInfluenceSchedules(rows){
    if(!Array.isArray(rows)||!rows.length||rows.some(x=>!x||!Object.hasOwn(x,'eventId')||this._evolution?.active.has(x.id)||(!this.config.natura&&['visual-mirage','auditory-echo',...KINESIS_CHANNELS].includes(x.action)||KINESIS_CHANNELS.includes(x.action)&&this.physicsPort?.kinesis?.version!==1)))throw RangeError('Invalid influence schedule bank');
    const next=[...this.state.influences,...rows],ids=new Set(this.state.agents.map(a=>a.id));
    if(!validInfluenceBank(next,ids,this.state.tick,this.config.maxTicks,ACTIONS))throw RangeError('Invalid influence schedule bank');
    this.state.influences=clone(next);
  }
  clearInfluenceSchedule(eventId){this.state.influences=this.state.influences.filter(x=>x.eventId!==eventId);}
  clearInfluence(id){this.state.influences=this.state.influences.filter(x=>x.id!==id);}
  step(n=1){if(!Number.isInteger(n)||n<0||this.state.tick+n>this.config.maxTicks)throw new RangeError('Tick limit');for(let i=0;i<n;i++)this._tick();return this.summary();}
  /** Trace the next actual decision of one agent; no state or RNG modification. */
  traceNext(id){if(!this.state.agents.some(a=>a.id===id))throw new RangeError('Unknown live agent');this._traceId=id;this.lastTrace=null;}
  /** Trusted host motor contract v1: one validated action in the normal tick pipeline.
   * The caller owns authorization (e.g. possession); no direct mutation of cells. */
  motorStep({agentId,action,targetCell=null,peerId=null,position=null}){
    const refuse=m=>{throw new RangeError('Motor refused: '+m);};
    const a=this.state.agents.find(a=>a.id===agentId);
    if(!a||!Number.isSafeInteger(agentId))refuse('unknown living agent');
    if(this.state.tick>=this.config.maxTicks)refuse('tick limit');
    if(!['explore','rest','forage','experiment','communicate','cooperate'].includes(action))refuse('unsupported action');
    if(this.config.physiology&&dependent(a)&&action!=='rest')refuse('dependent child');
    if(a.energy<3||!ageAvailable(a,1)||a.vita&&a.vita.health<10&&!['rest','forage'].includes(action))refuse('body unavailable');
    if(this.state.influences.some(x=>x.id===agentId)||this._evolution?.active.has(agentId))refuse('active influence');
    if(action==='explore'){if(this.config.natura){const np=requireNatura(this.physicsPort);if(!position||Object.keys(position).sort().join(',')!=='x,z'||np.cellAt(this.config,position)!==targetCell||!np.path(this.config,a.natura.position,position,.6*Math.min(1,.4+.6*a.age/18)).accepted)refuse('physical stride');}else if(position!==null||!neighbors(this.config,a.cell).includes(targetCell))refuse('nonadjacent cell');}
    else if(targetCell!==null||position!==null)refuse('unexpected cell');
    if(action==='communicate'||action==='cooperate'){
      if(!this.state.agents.some(p=>p.id===peerId&&p.id!==agentId&&p.cell===a.cell&&(!this.config.natura||requireNatura(this.physicsPort).distance(a.natura.position,p.natura.position)<=3)&&p.energy>0&&ageAvailable(p,1)))refuse('peer unavailable');
    }else if(peerId!==null)refuse('unexpected peer');
    this._tick({agentId,action,targetCell,peerId,position});return this.summary();
  }
  subjectiveObservations(){const s=this.state,c=this.config,p=c.natura?requireNatura(this.physicsPort):null,biases=actionBiases(s.influences,s.tick);return s.agents.flatMap(a=>{const frame=subjectiveFrame(a,biases.get(a.id),s.tick,c,p,k=>uniform(c.seed,200,s.tick,a.id,k));return frame?[{agentId:a.id,...frame}]:[];});}
  // Trusted native host only: private sensor histories, not external action commands.
  stepWithAssociations({worldId,histories,goal}={}){
    const s=this.state;if(s.tick>=this.config.maxTicks||typeof worldId!=='string'||!worldId||!Array.isArray(histories)||histories.length>s.agents.length)throw Error('ASSOCIATIO step');
    const agents=new Map(s.agents.map(a=>[`${worldId}:human:${a.id}`,a.id])),rows=new Map();
    for(const h of histories){const id=agents.get(h?.observer);if(id===undefined||rows.has(id)||!Array.isArray(h.rows)||h.rows.some(r=>!Number.isSafeInteger(r?.tick)||r.tick>s.tick))throw Error('ASSOCIATIO history');rows.set(id,associations(h,goal));}
    this._tick(null,rows);return this.summary();
  }
  stepWithExperiments({worldId,histories,predictive=false,strategic=false,abstractive=false,metacognitive=false,forecastTrials=[],materialRoutes=[]}={}){
    const s=this.state;if(s.tick>=this.config.maxTicks||typeof worldId!=='string'||!worldId||!Array.isArray(histories)||histories.length>s.agents.length)throw Error('EXPERIMENTUM step');
    const agents=new Map(s.agents.map(a=>[worldId+':human:'+a.id,a])),rows=new Map();
    for(const h of histories){const a=agents.get(h?.observer);if(!a||rows.has(a.id)||!Array.isArray(h.rows)||h.rows.some(r=>!Number.isSafeInteger(r?.tick)||r.tick>s.tick))throw Error('EXPERIMENTUM history');nativeProbe(h,a,{eligible:[],draw:0});rows.set(a.id,h);}
    if(typeof predictive!=='boolean'||typeof strategic!=='boolean'||typeof abstractive!=='boolean'||typeof metacognitive!=='boolean'||!Array.isArray(forecastTrials)||forecastTrials.length>rows.size)throw Error('METACOGNITIO mode');
    const metarows=new Map();for(const f of forecastTrials){const a=agents.get(f?.observer);if(!a||!rows.has(a.id)||metarows.has(a.id))throw Error('METACOGNITIO observer');metarows.set(a.id,validateForecastTrials(f.rows,4096,s.tick));}
    if(!Array.isArray(materialRoutes)||materialRoutes.length>rows.size||materialRoutes.length&&!this.config.natura)throw Error('SAPIENTIA route port');
    const routes=new Map(),routeResults=[];
    for(const r of materialRoutes){const a=agents.get(r?.observer);if(!a||!rows.has(a.id)||routes.has(a.id)||typeof r.subject!=='string'||!(/^(?:agency:[1-9][0-9]*:[1-9][0-9]*|intentio:(?:0|[1-9][0-9]*):[1-9][0-9]*:[1-9][0-9]*)$/.test(r.subject))||typeof r.target!=='string'||typeof r.eventId!=='string')throw Error('SAPIENTIA route identity');const position=routeEvidence(rows.get(a.id),r,s.tick);if(!position)throw Error('SAPIENTIA route evidence');routes.set(a.id,{observer:r.observer,subject:r.subject,target:r.target,position});}
    this._tick(null,null,rows,predictive,strategic,abstractive,metacognitive?metarows:null,routes.size?routes:null,routeResults);return {...this.summary(),...(routes.size?{materialRoutes:routeResults}:{})};
  }
  stepWithExternalLocomotion(worldId,batch){if(!this.config.locomotionAuthority||this.state.tick>=this.config.maxTicks)throw Error('AUCTORITAS profile or horizon');const prepared=prepareAuthority(this.state,this.config,this.physicsPort,worldId,batch);this._tick(null,null,null,false,false,false,null,null,null,prepared);return {...this.summary(),locomotion:clone(this.state.auctoritas)};}
  _tick(motor=null,associationRows=null,experimentRows=null,predictive=false,strategic=false,abstractive=false,metarows=null,materialRoutes=null,routeResults=null,external=null){
    if(!!this.config.locomotionAuthority!==!!external)throw Error('AUCTORITAS exclusive tick path');
    if(external)applyAuthority(this.state,external);
    const externalIntents=[];
    const c=this.config,s=this.state,t=s.tick,m=s.metrics,epoch=Math.floor(t/c.period);
    if(this._epoch!==epoch){this._schedule=s.cells.map(x=>opportunity(c,epoch,x.id));this._epoch=epoch;}
    this._confluence?.begin(s);
    const active=this._schedule.map(o=>o.tick===t?o.category:null);
    for(const category of active)if(category)m.opportunities[category]++;
    const cp=c.circulatio?requireCirculation(this.physicsPort):null;const vp=c.vitalis?requireVitalis(this.physicsPort):null,flow=vp?beginVitalis(s,vp):null;if(cp)activateCirculation(s,cp,vp,flow);
    const mp=c.metabolism?requireMetabolism(this.physicsPort):null;if(mp)regenerateMetabolism(s,mp);else{for(const cell of s.cells)cell.food=Math.min(cell.capacity,cell.food+cell.regen);if(c.biology)vitaRegenerate(s);}
    const np=c.natura?requireNatura(this.physicsPort):null,sites=np?np.sites(s.metabolism,c):null;
    const buckets=Array.from({length:s.cells.length},()=>[]);for(const a of s.agents)buckets[a.cell].push(a);
    // All decisions use the same pre-action occupancy and knowledge. Resources are resolved in a keyed priority order.
    const influences=actionBiases(s.influences,t),echoStart=c.echo?echoBegin(s):null,echoPerformed=c.echo?new Set():null,cultureStart=c.echo?cultureBegin(s):null;
    const plans=s.agents.map(a=>{
      const rand=k=>uniform(c.seed,200,t,a.id,k),cell=s.cells[a.cell],peers=buckets[a.cell].filter(b=>b.id!==a.id&&(!np||np.distance(a.natura.position,b.natura.position)<=3)),local=active[a.cell];
      if(local)m.exposures[local]++;
      const hunger=1-a.energy/100,adult=a.age>=18&&t-a.lastBirth>=45&&a.energy>=74;
      const scores=[.35+2.35*hunger*(cell.food>0.1?1:.13),.50+.75*a.curiosity+(cell.food<2?.9:0),.38+1.05*a.curiosity,.23+.88*a.sociability,.22+.65*a.sociability,.25+.3*hunger,adult?1.00+(a.energy-74)/23:-Infinity];
      if(!peers.length){scores[3]=-Infinity;scores[4]=-Infinity;}
      if(a.energy<14)scores[2]-=1;
      if(c.biology)vitaScores(a,cell,peers,scores,t);if(c.physiology)physiologyScores(a,cell,peers,scores);if(cp)circulationScores(a,scores);
      if(external&&s.auctoritas.metabolic?.observations.some(v=>v.organismId===s.auctoritas.worldId+':human:'+a.id&&v.homeostasis)){const b=homeostaticBias(s.auctoritas.metabolic.intentions,s.auctoritas.worldId+':human:'+a.id);scores[1]+=b.explore;scores[5]+=b.rest+regulatoryBias(regulationReport(s.auctoritas.metabolic.regulation,s.auctoritas.worldId+':human:'+a.id)).rest;}
      if(c.echo){const bias=echoBias(a,t);for(let i=0;i<scores.length;i++)scores[i]+=bias[i];scores[1]+=inquiryBias(a,t);scores[2]+=inquiryBias(a,t);}
      const baseScores=a.id===this._traceId?scores.slice():null;
      if(local){const i=ACTIONS.indexOf(local);scores[i]+=.65;}
      const failures=a.memory.filter(x=>x.action==='forage'&&x.cell===a.cell&&x.gain<.1).length;
      scores[1]+=.12*failures;
      const influence=influences.get(a.id),spectral=!!influence&&SPECTRUM_CHANNELS.some(k=>influence.has(k));
      const offsets=spectral?priorityOffsets(ACTIONS,influence.get('priority-noise')??0,i=>rand(70+i)):null;
      if(influence)for(const [action,strength] of influence){const i=ACTIONS.indexOf(action);if(i>=0)scores[i]+=strength;}
      if(spectral)for(let i=0;i<scores.length;i++)scores[i]+=offsets[i];
      const trace=a.id===this._traceId, withoutOpportunity=baseScores;
      if(trace){withoutOpportunity[1]+=.12*failures;if(influence)for(const [action,strength] of influence){const i=ACTIONS.indexOf(action);if(i>=0)withoutOpportunity[i]+=strength;}if(spectral)for(let i=0;i<scores.length;i++)withoutOpportunity[i]+=offsets[i];}
      if(this._evolution)this._evolution.prepare(a,cell,peers,scores,withoutOpportunity);
      const institutionalPeer=this._institution?.prepare(a,peers,scores,trace?withoutOpportunity:null,t);
      if(this._coevolution)this._coevolution.prepare(a,scores,withoutOpportunity);
      const proposal=c.echo&&!influence&&motor?.agentId!==a.id?cultureProposal(a,t):null;
      // A bounded exploratory preference competes with the unchanged native scores.
      // Existing cultural proposals have precedence; reproduction/social actions are not taught by this port.
      const association=!proposal&&!influence&&motor?.agentId!==a.id&&associationRows?.has(a.id)?proposeTrial(associationRows.get(a.id),{eligible:['forage','explore','experiment','rest'].filter(k=>Number.isFinite(scores[ACTIONS.indexOf(k)])),curiosity:a.curiosity,draw:uniform(c.seed,9101,t,a.id,0)}):null;
      if(association){const i=ACTIONS.indexOf(association.operation),bias=.32*association.estimate*a.curiosity;scores[i]+=bias;if(trace)withoutOpportunity[i]+=bias;}
      const meta=metarows&&!proposal&&!association&&!influence&&motor?.agentId!==a.id&&experimentRows?.has(a.id)?metacognitivePreference(experimentRows.get(a.id),a,{tick:t,eligible:['forage','explore','experiment','rest'].filter(k=>Number.isFinite(scores[ACTIONS.indexOf(k)])),trials:metarows.get(a.id)??[],draw:uniform(c.seed,9103,t,a.id,0)}):null;
      if(meta?.operation){const i=ACTIONS.indexOf(meta.operation);scores[i]+=meta.bias;if(trace)withoutOpportunity[i]+=meta.bias;}
      const experiment=!meta&&!proposal&&!association&&!influence&&motor?.agentId!==a.id&&experimentRows?.has(a.id)?nativeProbe(experimentRows.get(a.id),a,{eligible:['forage','explore','experiment','rest'].filter(k=>Number.isFinite(scores[ACTIONS.indexOf(k)])),draw:uniform(c.seed,9102,t,a.id,0)}):null;
      if(experiment){const i=ACTIONS.indexOf(experiment.operation);scores[i]+=experiment.bias;if(trace)withoutOpportunity[i]+=experiment.bias;}
      const strategy=!meta&&strategic&&!proposal&&!association&&!influence&&motor?.agentId!==a.id&&experimentRows?.has(a.id)?nativeStrategy(experimentRows.get(a.id),a,{tick:t,eligible:['forage','explore','experiment','rest'].filter(k=>Number.isFinite(scores[ACTIONS.indexOf(k)]))}):null;
      if(strategy){const i=ACTIONS.indexOf(strategy.operation);scores[i]+=strategy.bias;if(trace)withoutOpportunity[i]+=strategy.bias;}
      const forecast=!meta&&predictive&&!strategy&&!proposal&&!association&&!influence&&motor?.agentId!==a.id&&experimentRows?.has(a.id)?nativeForecastPreference(experimentRows.get(a.id),a,{tick:t,eligible:['forage','explore','experiment','rest'].filter(k=>Number.isFinite(scores[ACTIONS.indexOf(k)]))}):null;
      if(forecast){const i=ACTIONS.indexOf(forecast.operation);scores[i]+=forecast.bias;if(trace)withoutOpportunity[i]+=forecast.bias;}
      const concept=!meta&&abstractive&&!strategy&&!forecast&&!experiment&&!proposal&&!association&&!influence&&motor?.agentId!==a.id&&experimentRows?.has(a.id)?nativeConceptPreference(experimentRows.get(a.id),a,{eligible:['forage','explore','experiment','rest'].filter(k=>Number.isFinite(scores[ACTIONS.indexOf(k)]))}):null;
      if(concept){const i=ACTIONS.indexOf(concept.operation);scores[i]+=concept.bias;if(trace)withoutOpportunity[i]+=concept.bias;}
      let chosen=0,best=-Infinity;for(let i=0;i<scores.length;i++){const value=scores[i]+rand(10+i)*.85;if(value>best){best=value;chosen=i;}}
      const baseline=chosen;
      if(proposal&&Number.isFinite(scores[proposal.index])&&scores[proposal.index]+rand(10+proposal.index)*.85+proposal.bias>best){chosen=proposal.index;}
      const culturalTrial=proposal&&chosen!==baseline?proposal.key:null;
      const autonomousChosen=chosen;
      if(motor?.agentId===a.id)chosen=ACTIONS.indexOf(motor.action);
      if(trace){
        let alternate=0,altBest=-Infinity;
        for(let i=0;i<scores.length;i++){const value=withoutOpportunity[i]+rand(10+i)*.85+(proposal?.index===i?proposal.bias:0);if(value>altBest){altBest=value;alternate=i;}}
        this.lastTrace={tick:t,id:a.id,cell:a.cell,opportunity:local?this._schedule[a.cell]:null,action:ACTIONS[chosen],withoutOpportunity:ACTIONS[alternate],changed:alternate!==autonomousChosen,...(motor?.agentId===a.id?{motor:true,autonomousAction:ACTIONS[autonomousChosen]}:{}),scores:ACTIONS.map((action,i)=>({action,score:Number.isFinite(scores[i])?scores[i]:null,withoutOpportunity:Number.isFinite(withoutOpportunity[i])?withoutOpportunity[i]:null,noise:rand(10+i)*.85})),influence:s.influences.find(x=>x.id===a.id&&!Object.hasOwn(x,'eventId'))??null,...(s.influences.some(x=>x.id===a.id&&Object.hasOwn(x,'eventId'))?{scheduledBiases:[...influence].map(([action,strength])=>({action,strength}))}:{})};
      }
      const peer=motor?.agentId===a.id&&motor.peerId!==null?peers.find(p=>p.id===motor.peerId):(chosen===4?(c.physiology?carePeer(a,peers)??institutionalPeer:institutionalPeer):null)??chooseSocialPeer(peers,a.ties,influence?.get('social-openness')??0,rand(30));
      const near=neighbors(c,a.cell),target=motor?.agentId===a.id&&motor.action==='explore'?motor.targetCell:(c.biology&&!np?vitaTarget(a,near,s.cells,near[Math.floor(rand(31)*near.length)]):near[Math.floor(rand(31)*near.length)]);
      const available=Array.from({length:6},(_,i)=>1<<i).filter(k=>cell.materials&k);
      const visible=accessibleTokens(available,influence?.get('material-visibility')??0,k=>rand(200+k));
      const observed=visible[Math.floor(rand(32)*visible.length)];
      const known=a.knowledge.slice(),accessible=accessibleTokens(known,influence?.get('memory-access')??0,k=>rand(100+k)),one=accessible[Math.floor(rand(33)*accessible.length)],two=accessible[Math.floor(rand(34)*accessible.length)];
      if(trace&&meta)this.lastTrace.metacognitio={...meta,selected:meta.operation===ACTIONS[chosen]};
      if(trace&&concept)this.lastTrace.abstractio={operation:concept.operation,goal:concept.goal,evidence:concept.evidence,bias:concept.bias,selected:ACTIONS[chosen]===concept.operation};
      if(trace&&strategy)this.lastTrace.strategia={operation:strategy.operation,metric:strategy.metric,steps:strategy.steps.map(x=>x.operation),bias:strategy.bias,selected:ACTIONS[chosen]===strategy.operation};
      if(trace&&forecast)this.lastTrace.praevisio={operation:forecast.operation,probability:forecast.probability,bias:forecast.bias,selected:ACTIONS[chosen]===forecast.operation};
      if(trace&&experiment)this.lastTrace.experimentum={operation:experiment.operation,goal:experiment.goal,informationGainBits:experiment.informationGainBits,bias:experiment.bias,selected:ACTIONS[chosen]===experiment.operation};
      if(trace&&association)this.lastTrace.associatio={operation:association.operation,bias:.32*association.estimate*a.curiosity,selected:ACTIONS[chosen]===association.operation};
      if(trace&&proposal)this.lastTrace.traditio={key:proposal.key,action:ACTIONS[proposal.index],bias:proposal.bias,changed:!!culturalTrial};
      if(trace&&spectral)this.lastTrace.spectrum={accessibleTokens:accessible,storedTokenCount:known.length,visibleMaterialCues:visible,availableMaterialCueCount:available.length,peerId:peer?.id??null,priorityOffsets:offsets};
      const candidate=(one??observed)|(two??observed)|observed;
      const transferable=peer?.knowledge.filter(k=>!known.includes(k))??[];
      let survival=np?humanPlan(a,ACTIONS[chosen],target,s,c,np,sites,motor?.agentId===a.id,{wildlife:requireWildlife(this.physicsPort),reserve:requirePortableFood(this.physicsPort)}):null;
      const subjective=subjectiveFrame(a,influence,t,c,np,rand);if(subjective)a.phantasia=subjective;else delete a.phantasia;if(survival)survival=subjectiveInvestigation(a,survival,subjective,np,rand,motor?.agentId===a.id);
      if(survival&&c.echo)survival=inquisitioPlan(a,survival,echoStart.get(a.id).records,c,np,t,motor?.agentId===a.id||!!subjective&&survival.action!=='experiment');
      if(survival&&!external)survival=motorIntention(a,survival,influence,t,c,this.physicsPort?.kinesis,np,rand,{manual:motor?.agentId===a.id,care:!!carePeer(a,peers)});
      if(survival&&materialRoutes?.has(a.id))survival=materialRoutePlan(a,survival,materialRoutes.get(a.id),c,np,{blocked:!!subjective||!!influence||!!this._evolution?.active.has(a.id)||motor?.agentId===a.id});
      const maintenanceTarget=external&&survival?.action==='explore'&&!survival.site?maintenanceDestination(s.auctoritas.metabolic?.sustentatio,s.auctoritas.worldId+':human:'+a.id,{tick:t,revision:s.auctoritas.revision,selected:ACTIONS[chosen],blocked:!!subjective||!!influence||!!survival.investigation||!!survival.materialRoute||!!this._evolution?.active.has(a.id)||motor?.agentId===a.id}):null;
      const vitalTarget=maintenanceTarget?vitalPracticeDestination(s.auctoritas.metabolic?.vitalTradition,s.auctoritas.worldId+':human:'+a.id,{tick:t,revision:s.auctoritas.revision}):null;
      return {a,maintenanceTarget:vitalTarget??maintenanceTarget,materialRoute:survival?.materialRoute??null,culturalTrial:!subjective&&!survival?.investigation&&(!np||!survival||['explore','rest','rest-shade','eat','drink','eat-reserve','forage'].includes(a.natura.activity))&&(!np||a.vita.hydration>=75&&a.vita.satiety>=72&&a.energy>=62&&a.vita.rest>=28)?culturalTrial:null,investigation:survival?.investigation??false,causa:survival?.causa??null,kinesis:survival?.kinesis??null,action:survival?.action??ACTIONS[chosen],peer,target:survival?.target??target,site:survival?.site??null,reserve:survival?.reserve??false,observed:survival?.kinesis?undefined:observed,candidate,accessible,learn:transferable[Math.floor(rand(35)*transferable.length)],...(this._lingua?{topic:peer?.knowledge[Math.floor(uniform(c.seed,1314,t,a.id)*peer.knowledge.length)]}:{}),success:rand(36),priority:rand(37)};
    }).sort((a,b)=>a.priority-b.priority||a.a.id-b.a.id);
    const newborn=[];let dead=0;const events=this._entropy?[]:null;const emit=(type,extra={})=>{if(events)events.push({type,...extra});};
    for(const p of plans){
      const a=p.a,cell=s.cells[a.cell],before=a.energy,oldKnowledge=a.knowledge.length,priorKnowledge=this._confluence?new Set(a.knowledge):null,oldCell=a.cell,oldCoop=m.cooperations,oldDesigns=this._evolution&&this._matter?this._matter.memory[a.id]?.length??0:0;a.age++;a.experience++;a.energy-=p.action==='rest'?.5:1.15;a.action=p.action;m.actions[p.action]++;if(this._coevolution)this._coevolution.charge(a);
      if(vp)recordDebit(vp.micro(before),vp.micro(a.energy),flow,'activity');
      if(!ageAvailable(a)||a.energy<=0)continue;
      echoPerformed?.add(a.id);
      const actionBefore=vp?vp.micro(a.energy):0;let foodIntake=0;switch(p.action){
        case 'forage':{if(c.subsistenceAuthority)break;const skill=p.accessible.some(k=>(k&3)===3)?1.15:1;let food=Math.min(np?Infinity:cell.food,1.9,c.biology?Math.max((100-a.energy)/(4.2*skill),(100-a.vita.satiety)/10):(100-a.energy)/(4.2*skill));if(np){const reserve=requirePortableFood(this.physicsPort);if(p.reserve){food=reserve.eat(s.metabolism,a.id,Math.floor(food*mp.gramsPerUnit))/mp.gramsPerUnit;}else {food=gatedUptake(a,p.site,s,c,np,'food',id=>consumeMetabolism(s,mp,id,'food',food));if(food>0&&a.age>=18&&a.vita.satiety>=55){reserve.collect(s.metabolism,c,a.id,a.natura.position,p.site.id,150);syncMetabolicCell(s,a.cell,mp);}}}else if(mp)food=consumeMetabolism(s,mp,cell.id,'food',food);else cell.food-=food;foodIntake=food;const preFood=a.energy;a.energy+=food*4.2*skill;if(vp){a.energy=clamp(a.energy,0,100);recordFood(a,preFood,vp,flow);}break;}
        case 'explore':if(p.observed!==undefined&&addKnowledge(a,p.observed)){m.observations++;emit('observations');}if(np){if(external){const target=p.maintenanceTarget??p.site??np.center(c,p.target);externalIntents.push(locomotionIntent(s.auctoritas.worldId,t+1,'human',a,target));}else if(p.kinesis){a.natura.position={...p.kinesis.to};a.cell=np.cellAt(c,a.natura.position);if(!a.natura.visited.includes(a.cell))a.natura.visited.push(a.cell);if(a.cell!==oldCell)m.migrations++;a.energy-=.25;}else {const origin=p.materialRoute?{...a.natura.position}:null;if(humanMove(a,p,c,np,motor?.agentId===a.id?motor:null))m.migrations++;if(origin&&routeResults){const position={...a.natura.position},distanceM=np.distance(origin,position);routeResults.push({...p.materialRoute,tick:t+1,from:origin,to:position,distanceM,status:distanceM>1e-8?'moved':'blocked'});}}}else{a.cell=p.target;m.migrations++;}a.energy-=.5;break;
        case 'experiment':{
          if(this._matter){const result=this._matter.experiment(a,cell.id,t,this._logos);if(result&&this._logos)this._logos.observe(a.id,result);}
          a.energy-=.7;const k=p.candidate,complexity=popcount(k);
          if(complexity===1){if(addKnowledge(a,k)){m.observations++;emit('observations');}}
          else if(complexity>=2&&complexity<=4&&p.success<(.35+.35*a.curiosity)/Math.sqrt(complexity)&&addKnowledge(a,k)){m.innovations++;emit('innovations');if(!m.discovered.includes(k)){m.discovered.push(k);m.discovered.sort((x,y)=>x-y);}}
          break;}
        case 'communicate':{let understood=true;if(this._lingua&&p.peer){const live=p.peer.energy>0&&ageAvailable(p.peer);const beforeModels=this._confluence?new Set(this._lingua.memory[a.id].models.map(r=>r.key)):null;const correct=live?this._lingua.communicate(p.peer.id,a.id,p.learn??p.topic,t,this._logos?.model(p.peer.id)??null):false;if(this._confluence&&live)this._confluence.models(p.peer.id,a.id,beforeModels,this._lingua.memory[a.id].models,t);if(this._lingua.policy!=='observe')understood=correct;}if(this._matter&&p.peer)this._matter.communicate(a.id,p.peer.id,t);if(understood&&p.learn&&addKnowledge(a,p.learn)){m.transmissions++;emit('transmissions');if(this._coevolution&&p.peer?.cell===cell.id&&p.peer.energy>0&&ageAvailable(p.peer))this._coevolution.record(cell.id,{lesson:true});if(this._dynamics)this._dynamics.transfer(p.peer.id,a.id,p.learn);}if(p.peer){addTie(a,p.peer.id);addTie(p.peer,a.id);}break;}
        case 'cooperate':if(p.peer&&p.peer.energy>0&&ageAvailable(p.peer)){const amount=Math.max(0,Math.min(3,(a.energy-p.peer.energy)/2,100-p.peer.energy));if(this._institution&&p.peer.cell===cell.id)this._institution.record(a.id,p.peer.id,cell.id,t,amount);if(amount>0){const pairBefore=vp?vp.total([a,p.peer]):0;a.energy-=amount;p.peer.energy+=amount;if(vp)recordTransfer(pairBefore,vp.total([a,p.peer]),flow);m.cooperations++;if(this._coevolution&&p.peer.cell===cell.id)this._coevolution.record(cell.id,{gift:true,institutional:!!this._institution?.byCell.get(cell.id)?.members.includes(a.id)});}addTie(a,p.peer.id);addTie(p.peer,a.id);}break;
        case 'reproduce':if(!c.biology&&a.energy>=73){if(s.agents.length+newborn.length<c.maxPopulation){a.energy-=34;a.lastBirth=t;const child=agent(c.seed,s.nextId++,a.cell,t+1,a);if(c.echo)child.knowledge=[];if(vp){child.maxAge=null;child.energy=12;}newborn.push(child);this._confluence?.birth(child,a.id,t);if(this._matter)this._matter.birth(child,t);if(this._logos)this._logos.birth(child.id);if(this._lingua)this._lingua.birth(child.id);m.births++;emit('birth',{inherited:child.knowledge.length,parentKnowledge:a.knowledge.length});}else m.capBlocked++;}break;
      }
      if(vp&&p.action!=='forage'&&p.action!=='cooperate')recordDebit(actionBefore,vp.micro(a.energy),flow,'activity');const physBefore=vp?vp.micro(a.energy):0;
      const uptake=c.subsistenceAuthority?(()=>0):mp?(kind,n,purpose)=>np?gatedUptake(a,p.site,s,c,np,kind,id=>consumeMetabolism(s,mp,id,kind,n,purpose),purpose):consumeMetabolism(s,mp,cell.id,kind,n,purpose):null;if(c.biology)vitaMetabolism(a,cell,p.action,foodIntake,uptake);if(c.physiology)physiologyMetabolism(a,cell,p.action,t,uptake,mp?physicalExposure(s,mp,a,p.action,t,np&&a.natura.activity==='rest-shade'?requireWildlife(this.physicsPort).shelterProtection(c,a.natura.position):1):null);
      if(cp){a.vita.health=clamp(a.vita.health-cp.penalty(a.circulatio),0,100);if(a.vita.health===0)a.energy=0;}
      if(vp)recordDebit(physBefore,vp.micro(a.energy),flow,'physiology');
      if(np&&p.action==='forage'){const r=a.natura.lastReceipt;a.natura.activity=p.reserve&&foodIntake>0?'eat-reserve':r?.foodG?'eat':r?.drinkG?'drink':r?.washG?'wash':'unavailable';}
      if(this._confluence)for(const k of a.knowledge)if(!priorKnowledge.has(k))this._confluence.acquire(a.id,k,p.action==='communicate'?'horizontal':popcount(k)===1?'observation':'innovation',t,p.action==='communicate'?p.peer.id:null);
      if(this._evolution)this._evolution.resolve(a,p.action,{learned:a.knowledge.length>oldKnowledge||(this._matter?.memory[a.id]?.length??0)>oldDesigns,moved:a.cell!==oldCell,cooperated:m.cooperations>oldCoop,food:a.energy>before-1.15});
      a.energy=clamp(a.energy,0,100);if(cp)rememberResilienceAction(a.resilientia,ACTIONS.indexOf(p.action),motor?.agentId!==a.id&&!influences.has(a.id)&&!p.kinesis);a.memory.push({tick:t,cell:cell.id,action:p.action,gain:a.energy-before});if(a.memory.length>8)a.memory.shift();
    }
    if(c.echo){echoFinish(s,plans,echoStart,echoPerformed,np,motor);cultureFinish(s,plans,cultureStart,echoPerformed,np,motor);}
    const careBefore=vp?vp.total(s.agents):0;if(c.physiology&&!c.subsistenceAuthority)deliverCare(s,plans,t);if(vp)recordTransfer(careBefore,vp.total(s.agents),flow,s.agents.length);
    const reproBefore=vp?vp.total(s.agents):0;
    if(c.biology){vitaConceptions(s,plans,t);vitaDeliver(s,c,t,(mother,father,paternalTraits)=>{if(s.agents.filter(a=>a.energy>0&&ageAvailable(a)).length+newborn.length>=c.maxPopulation){m.capBlocked++;return null;}const child=agent(c.seed,s.nextId++,mother.cell,t+1,mother);child.curiosity=(child.curiosity+paternalTraits.curiosity)/2;child.sociability=(child.sociability+paternalTraits.sociability)/2;if(c.echo)child.knowledge=[];if(vp){child.maxAge=null;child.energy=12;}newborn.push(child);this._confluence?.birth(child,mother.id,t);this._matter?.birth(child,t);this._logos?.birth(child.id);this._lingua?.birth(child.id);m.births++;emit('birth',{inherited:child.knowledge.length,parentKnowledge:mother.knowledge.length});return child;});}
    if(vp)recordDebit(reproBefore,vp.total(s.agents.concat(newborn)),flow,'reproduction');
    if(c.physiology)for(const child of newborn)initBody(child);if(np)for(const child of newborn)initNatura(child,c,np,s.agents.find(a=>a.id===child.parent)?.natura.position);
    const divergenceDeaths=this._divergence?new Map():null;const survivors=s.agents.filter(a=>{const live=ageAvailable(a)&&a.energy>0;if(!live){if(vp){recordDebit(vp.micro(a.energy),0,flow,'death');deathVitalis(s,a,'human',t+1,a.vita.health<=0?'health':'energy');}if(np)requirePortableFood(this.physicsPort).abandon(s.metabolism,c,a.id,a.natura.position);divergenceDeaths?.set(a.id,{energy:a.energy,age:a.age,maxAge:a.maxAge});dead++;emit('death',{knowledge:a.knowledge.length});}return live;});m.deaths+=dead;s.agents=survivors.concat(newborn);if(c.biology)vitaDeaths(s,s.agents,t);
    const liveIds=new Set(s.agents.map(a=>a.id));for(const a of s.agents)for(const id of Object.keys(a.ties))if(!liveIds.has(Number(id)))delete a.ties[id];
    this._traceId=null;
    if(c.fauna)stepFauna(s,c,c.biosphere?sharedFaunaResources(s,c,requireBiosphere(this.physicsPort),mp,c.natura?requireTissue(this.physicsPort):null):null,c.natura?requireWildlife(this.physicsPort):null,c.natura?requireTissue(this.physicsPort):null,vp,flow,cp,external?((a,target)=>externalIntents.push(locomotionIntent(s.auctoritas.worldId,t+1,'animal',a,{...target,y:target.y??a.natura.position.y}))):null);
    if(external)finishAuthority(s,externalIntents);
    if(cp)updateCirculation(s,cp,vp);
    if(vp)finishVitalis(s,vp,flow);
    s.tick++;s.influences=s.influences.filter(x=>liveIds.has(x.id)&&x.until>s.tick);
    if(this._divergence)this._divergence.beforeFinish(s,this._evolution,divergenceDeaths);if(this._evolution)this._evolution.finish(s);if(this._entropy)this._entropy.observe(s,events);if(this._matter)this._matter.finish(s);if(this._dynamics)this._dynamics.observe(s);if(this._logos)this._logos.finish(s);if(this._lingua)this._lingua.finish(s);if(this._institution)this._institution.finish(s);if(this._coevolution)this._coevolution.finish(s);if(this._divergence)this._divergence.finish(s,this._evolution);this._confluence?.finish(s);
  }
  summary(){const s=this.state,a=s.agents,m=s.metrics;const counts=Array(64).fill(0);for(const x of a)for(const k of x.knowledge)counts[k]++;return {tick:s.tick,mode:this.config.mode,population:a.length,births:m.births,deaths:m.deaths,meanEnergy:a.length?a.reduce((v,x)=>v+x.energy,0)/a.length:0,food:s.cells.reduce((v,x)=>v+x.food,0),innovations:m.innovations,distinctDiscoveries:m.discovered.length,livingKnowledge:counts.filter(Boolean).length,knowledgeEntropy:entropy(counts),meanKnowledge:a.length?a.reduce((v,x)=>v+x.knowledge.length,0)/a.length:0,transmissions:m.transmissions,cooperations:m.cooperations,migrations:m.migrations,capBlocked:m.capBlocked,opportunities:Object.values(m.opportunities).reduce((x,y)=>x+y,0),opportunityEntropy:entropy(Object.values(m.opportunities)),exposures:Object.values(m.exposures).reduce((x,y)=>x+y,0)};}
  assertInvariants(){
    assertAuthority(this.state,this.config);
    const s=this.state,c=this.config,m=s?.metrics,check=(v,msg)=>{if(!v)throw new Error(`Invalid state: ${msg}`);};
    check(Number.isInteger(s?.tick)&&s.tick>=0&&s.tick<=c.maxTicks,'tick');check(Array.isArray(s.cells)&&s.cells.length===c.width*c.height,'cells');
    for(const [i,x] of s.cells.entries())check(x.id===i&&Number.isFinite(x.capacity)&&x.capacity>0&&Number.isFinite(x.food)&&x.food>=-1e-8&&x.food<=x.capacity+1e-8&&Number.isFinite(x.regen)&&x.regen>=0&&Number.isInteger(x.materials)&&x.materials>0&&x.materials<64,'cell');
    check(Array.isArray(s.agents)&&s.agents.length<=c.maxPopulation,'population');const ids=new Set(s.agents.map(a=>a.id));check(ids.size===s.agents.length,'unique IDs');
    check(Number.isSafeInteger(s.nextId)&&s.nextId>0&&[...ids].every(id=>Number.isSafeInteger(id)&&id>0&&id<s.nextId),'nextId');
    for(const a of s.agents){check(Number.isInteger(a.cell)&&a.cell>=0&&a.cell<s.cells.length&&Number.isFinite(a.energy)&&a.energy>0&&a.energy<=100&&Number.isInteger(a.age)&&a.age>=0&&validLifetime(a,!!c.vitalis),'agent');check(Number.isInteger(a.born)&&a.born>=0&&a.born<=s.tick&&Number.isInteger(a.lastBirth)&&a.lastBirth>=a.born&&a.lastBirth<=s.tick&&Number.isInteger(a.experience)&&a.experience>=0&&ACTIONS.includes(a.action),'agent history');check([a.curiosity,a.sociability].every(x=>Number.isFinite(x)&&x>=0&&x<=1),'traits');check(Array.isArray(a.knowledge)&&a.knowledge.every(k=>Number.isInteger(k)&&k>0&&k<64&&popcount(k)<=4)&&new Set(a.knowledge).size===a.knowledge.length,'knowledge');check(Array.isArray(a.memory)&&a.memory.length<=8&&a.memory.every(x=>Number.isInteger(x.tick)&&x.tick>=0&&x.tick<s.tick&&Number.isInteger(x.cell)&&x.cell>=0&&x.cell<s.cells.length&&ACTIONS.includes(x.action)&&Number.isFinite(x.gain)),'memory');check(a.ties&&Object.keys(a.ties).length<=8&&Object.entries(a.ties).every(([id,w])=>ids.has(Number(id))&&Number(id)!==a.id&&Number.isInteger(w)&&w>0&&w<=100),'ties');}
    for(const a of s.agents){assertSubjective(a,s.tick,c,c.natura?requireNatura(this.physicsPort):null);assertMotorEpisode(a,s.tick,c,c.natura?requireNatura(this.physicsPort):null);}
    if(c.echo&&c.natura&&typeof requireNatura(this.physicsPort).landmarks!=='function')throw Error('CAUSA requires landmark observation port');assertEcho(s,c);assertCulture(s,c);
    if(c.circulatio)assertCirculationState(s,requireCirculation(this.physicsPort),requireVitalis(this.physicsPort));else check(![...s.agents,...(s.fauna?.animals??[])].some(a=>a.circulatio),'unexpected circulation');
    check(validInfluenceBank(s.influences,ids,s.tick,c.maxTicks,ACTIONS),'influences');
    const ints=x=>Number.isSafeInteger(x)&&x>=0;check(m&&['births','deaths','innovations','observations','transmissions','cooperations','migrations','capBlocked'].every(k=>ints(m[k])),'metrics');for(const [k,names] of [['opportunities',CATEGORIES],['exposures',CATEGORIES],['actions',ACTIONS]])check(m[k]&&names.every(n=>ints(m[k][n])),'metric counts');check(Array.isArray(m.discovered)&&new Set(m.discovered).size===m.discovered.length&&m.discovered.every(k=>Number.isInteger(k)&&k>0&&k<64&&popcount(k)>=2&&popcount(k)<=4),'discoveries');check(c.initialPopulation+m.births-m.deaths===s.agents.length&&s.nextId===c.initialPopulation+m.births+1,'demographic ledger');if(c.biology)assertVita(s,c);else check(!s.vita&&!s.agents.some(a=>a.vita),'unexpected biology');if(c.physiology)assertPhysiology(s);else check(!s.physiology&&!s.agents.some(a=>a.vita?.physiology),'unexpected physiology');if(c.metabolism)assertMetabolism(s,requireMetabolism(this.physicsPort));else check(!s.metabolism,'unexpected metabolism');if(c.biosphere)requireBiosphere(this.physicsPort).assert(s.metabolism);else check(!s.metabolism?.biosphere,'unexpected biosphere');if(c.natura){assertNatura(s,c,requireNatura(this.physicsPort));requirePortableFood(this.physicsPort).assert(s.metabolism,c,s.agents.map(a=>a.id));}else check(!s.agents.some(a=>a.natura),'unexpected natura');if(c.fauna){assertFauna(s,c);if(c.natura){const tp=requireTissue(this.physicsPort);assertWildlife(s,c,requireWildlife(this.physicsPort),tp);tp.assert(s.metabolism,c,s.fauna.lineage);}}else check(!s.fauna,'unexpected fauna');if(c.vitalis)assertVitalis(s,requireVitalis(this.physicsPort));else check(!s.vitalis,'unexpected VITALIS');if(this._matter)this._matter.assert(s);if(this._logos)this._logos.assert(s,this._matter);if(this._lingua)this._lingua.assert(s);if(this._institution)this._institution.assert(s);if(this._coevolution)this._coevolution.assert(s);if(this._divergence)this._divergence.assert(s,this._evolution);this._confluence?.assert(s,this._divergence,this._lingua);return true;
  }
}

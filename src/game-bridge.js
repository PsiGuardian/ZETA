import {uniform} from './arithmetic.js';
import {representationView} from './representation.mjs';
import {biologicalEvents,biologicalChanges} from './biological-events.mjs';
import {causaRates} from './causa.js';
import {probabilities,INTERPRETATIO_MODELS} from './interpretatio.js';
import {PHANTASIA_CHANNELS} from './phantasia.js';
import {scheduleRow,validSchedule,phaseAt,HARMONIA_LIMIT,SCHEDULE_CHANNELS,actionBiases} from './harmonia.js';
import {simulationVersion} from './release.js';
import {METAB_ENGINE_VERSION} from './metabolismos.js';
import {PHYSIO_ENGINE_VERSION,physiologyView} from './physiologia.js';
import {faunaView,FAUNA_ENGINE_VERSION} from './fauna.js';
import {vitaView,VITA_ENGINE_VERSION} from './vita.js';
import {ZetaEngine, RELEASE_VERSION, BIOSPHERE_ENGINE_VERSION, ACTIONS} from './index.js';

// Public host boundary; PSI is opt-in.
export const GAME_BRIDGE_VERSION = 1;
const MAX_EVENTS = 10000;
const copy = x => structuredClone(x);
const fail = message => { throw new RangeError(message); };
const idOK = x => typeof x === 'string' && /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const integer = (x,min,max) => Number.isSafeInteger(x) && x>=min && x<=max;
function keysOnly(x, keys) {
  if (!x || typeof x !== 'object' || Array.isArray(x) || Object.keys(x).some(k=>!keys.includes(k))) fail('Invalid command fields');
}
function normalize(e) {
  keysOnly(e,['eventId','origin','agentId','channel','action','intensity','duration',...(e?.channel==='action-schedule'?['delay','signal','period']:[])]);
  if (!idOK(e.eventId) || !['player','laboratory'].includes(e.origin) || !integer(e.agentId,1,Number.MAX_SAFE_INTEGER)) fail('Invalid event identity');
  if(e.channel==='psi'){if('action' in e||!Number.isFinite(e.intensity)||e.intensity<0||e.intensity>1||!integer(e.duration,1,1000))fail('Invalid Psi parameters');return {eventId:e.eventId,origin:e.origin,agentId:e.agentId,channel:e.channel,intensity:e.intensity===0?0:e.intensity,duration:e.duration};}
  if(e.channel==='action-schedule'){const row=scheduleRow(e,0);if(!integer(e.delay,0,16)||!integer(e.duration,1,16)||!validSchedule(row,0,32))fail('Invalid schedule parameters');return {eventId:e.eventId,origin:e.origin,agentId:e.agentId,channel:e.channel,action:e.action,intensity:e.intensity,duration:e.duration,delay:e.delay,signal:e.signal,period:e.period};}
  if (e.channel !== 'action-suggestion') fail('Unsupported channel; inspect capabilities');
  if (!ACTIONS.includes(e.action) || !Number.isFinite(e.intensity) || Math.abs(e.intensity)>1 || !integer(e.duration,1,1000)) fail('Invalid influence parameters');
  return {eventId:e.eventId,origin:e.origin,agentId:e.agentId,channel:e.channel,action:e.action,intensity:e.intensity===0?0:e.intensity,duration:e.duration};
}
export class ZetaGameBridge {
  #engine; #events = new Map(); #active = new Map(); #worldId;
  constructor({worldId,config={}}={},dependencies={}) {
    if (!idOK(worldId)) fail('Invalid worldId');
    this.#worldId=worldId; this.#engine=new ZetaEngine(config,dependencies);
  }
  capabilities(){return {representationPort:1,biologicalEventPort:1,externalLocomotionPort:1,externalLocomotionEnabled:!!this.#engine.config.locomotionAuthority,...(this.#engine.config.subsistenceAuthority?{externalSubsistence:'acquisition-only-v1'}:{}),apiVersion:GAME_BRIDGE_VERSION,releaseVersion:RELEASE_VERSION,physicsRelease:this.#engine.physicsPort?.implementationVersion??null,engineVersion:simulationVersion(this.#engine.config),motorPort:1,harmoniaPort:1,spectrumPort:1,phantasiaPort:1,echoPort:4,kinesisPort:this.#engine.physicsPort?.kinesis?.version??null,scheduleChannels:[...SCHEDULE_CHANNELS],hydrosPort:this.#engine.physicsPort?.version??null,confluence:true,confluenceEnabled:!!this.#engine._confluence,divergence:true,divergenceEnabled:!!this.#engine._divergence,fluidField:!!this.#engine.physicsPort,discoveryEnabled:!!this.#engine._matter,coevolution:true,coevolutionEnabled:!!this.#engine._coevolution,institution:true,institutionEnabled:!!this.#engine._institution,lingua:true,linguaEnabled:!!this.#engine._lingua,logos:true,logosEnabled:!!this.#engine._logos,dynamics:true,dynamicsEnabled:!!this.#engine._dynamics,channels:this.#engine._evolution&&this.#engine._evolution.policy!=='plasticity'?['action-suggestion','psi']:['action-suggestion'],psiEvolution:!!this.#engine._evolution&&this.#engine._evolution.policy!=='plasticity',limits:{maxEvents:MAX_EVENTS,maxScheduleSlots:HARMONIA_LIMIT,maxScheduleBatch:768,maxDuration:1000,maxIntensity:1,maxStep:256},actions:[...ACTIONS]};}
  #tick(){return this.#engine.state.tick;}
  #forAgent(id){return [...this.#active.values()].filter(r=>r.event.agentId===id);}
  #refresh(){
    const live=new Set(this.#engine.state.agents.map(a=>a.id));
    for(const [eventId,r] of this.#active){const agentId=r.event.agentId;
      if(!live.has(agentId)||r.endTick<=this.#tick()){
        r.status=live.has(agentId)?'expired':'target-dead';r.closedTick=this.#tick();this.#active.delete(eventId);
      }
    }
  }
  emitInfluence(event){
    const e=normalize(event);if(e.channel==='action-schedule')fail('Use emitInfluenceBatch');const old=this.#events.get(e.eventId);
    if(old){if(JSON.stringify(old.event)!==JSON.stringify(e))fail('Event ID conflict');return copy(old);}
    if(this.#events.size>=MAX_EVENTS)fail('Event ledger full');
    if(this.#forAgent(e.agentId).length)fail('Target already has an active influence');
    if(this.#tick()+e.duration>this.#engine.config.maxTicks)fail('Influence exceeds world horizon');
    if(e.channel==='psi'){if(!this.#engine._evolution)fail('Enable evolution first');this.#engine._divergence?.checkTrack(e.agentId,this.#engine.state);this.#engine._evolution.emit(e,this.#engine.state);if(this.#engine._divergence)this.#engine.trackDivergence(e.agentId);}else this.#engine.setInfluence(e.agentId,e.action,e.intensity,e.duration);
    const r={event:e,startTick:this.#tick(),endTick:this.#tick()+e.duration,status:'active',closedTick:null};
    this.#events.set(e.eventId,r);this.#active.set(e.eventId,r);return copy(r);
  }
  emitInfluenceBatch(events){
    if(!Array.isArray(events)||!integer(events.length,1,768))fail('Invalid schedule batch size');
    const normalized=events.map(normalize), ids=new Set(),tick=this.#tick();
    if(this.#events.size+normalized.length>MAX_EVENTS)fail('Event ledger full');
    for(const e of normalized){if(e.channel!=='action-schedule'||ids.has(e.eventId)||this.#events.has(e.eventId))fail('Schedule identity conflict');ids.add(e.eventId);if(this.#forAgent(e.agentId).some(r=>r.event.channel!=='action-schedule'))fail('Existing exclusive influence');}
    if(!this.#engine.config.natura&&normalized.some(e=>PHANTASIA_CHANNELS.slice(0,2).includes(e.action)))fail('Spatial PHANTASIA requires NATURA');
    const rows=normalized.map(e=>scheduleRow(e,tick));
    // Single engine assignment after complete validation; no sequential partial commit.
    this.#engine.addInfluenceSchedules(rows);
    const records=normalized.map((e,i)=>({event:e,startTick:tick,endTick:rows[i].until,status:'active',closedTick:null}));
    for(const r of records){this.#events.set(r.event.eventId,r);this.#active.set(r.event.eventId,r);}
    return copy(records);
  }
  cancelInfluence(eventId){
    if(!idOK(eventId)||!this.#events.has(eventId))fail('Unknown event');
    const r=this.#events.get(eventId);
    if(r.status==='active'){if(r.event.channel==='psi')this.#engine._evolution.cancel(r.event.agentId);else if(r.event.channel==='action-schedule')this.#engine.clearInfluenceSchedule(eventId);else this.#engine.clearInfluence(r.event.agentId);this.#active.delete(eventId);r.status='cancelled';r.closedTick=this.#tick();}
    return copy(r);
  }
  step(n=1){
    if(!integer(n,0,256)||this.#tick()+n>this.#engine.config.maxTicks)fail('Invalid step count');
    // Observe death and expiry at exact simulation boundaries, even in batches.
    for(let i=0;i<n;i++){if(!this.#active.size){this.#engine.step(n-i);break;}this.#engine.step(1);this.#refresh();}
    return this.observe();
  }
  // Opt-in host entry point; intentionally absent from the legacy worker/SDK command table.
  stepWithExperiments(histories,{predictive=false,strategic=false,abstractive=false,metacognitive=false,forecastTrials=[],materialRoutes=[]}={}){const result=this.#engine.stepWithExperiments({worldId:this.#worldId,histories,predictive,strategic,abstractive,metacognitive,forecastTrials,materialRoutes});this.#refresh();return {...this.observe(),...(result.materialRoutes?{materialRoutes:copy(result.materialRoutes)}:{})};}
  // Trusted host only. No public SDK mutation for mechanical attestation.
  stepWithExternalLocomotion(batch){const r=this.#engine.stepWithExternalLocomotion(this.#worldId,batch);this.#refresh();return {...this.observe(),locomotion:copy(r.locomotion)};}
  locomotion(){return copy(this.#engine.state.auctoritas??null);}
  stepWithAssociations(histories,goal){this.#engine.stepWithAssociations({worldId:this.#worldId,histories,goal});this.#refresh();return this.observe();}
  motorStep(command){
    keysOnly(command,['agentId','action','targetCell','peerId','position']);
    if(this.#forAgent(command.agentId).length)fail('Motor refused: active influence');
    this.#engine.motorStep(command);this.#refresh();return this.observe();
  }
  enableConfluence(){return this.#engine.enableConfluence();}
  confluenceReport(id){return this.#engine.confluenceReport(id);}
  enableDivergence(){return this.#engine.enableDivergence();}
  trackDivergence(id){return this.#engine.trackDivergence(id);}
  divergenceReport(id){return this.#engine.divergenceReport(id);}
  enableCoevolution(options={}){return this.#engine.enableCoevolution(options);}
  coevolutionReport(){return this.#engine.coevolutionReport();}
  enableInstitution(options={}){return this.#engine.enableInstitution(options);}
  institutionReport(){return this.#engine.institutionReport();}
  enableLingua(options={}){return this.#engine.enableLingua(options);}
  linguaReport(id){return this.#engine.linguaReport(id);}
  enableLogos(options={}){return this.#engine.enableLogos(options);}
  logosReport(id){return this.#engine.logosReport(id);}
  enableDynamics(options={}){return this.#engine.enableDynamics(options);}
  dynamicsReport(){return this.#engine.dynamicsReport();}
  enableEvolution(options={}){return this.#engine.enableEvolution(options);}
  evolutionReport(agentId){return this.#engine.evolutionReport(agentId);}
  counterfactual(event,n=1){if(!integer(n,0,256))fail('Invalid counterfactual horizon');const snapshot=this.checkpoint(),control=ZetaGameBridge.restore(snapshot,{physicsPort:this.#engine.physicsPort}),treated=ZetaGameBridge.restore(snapshot,{physicsPort:this.#engine.physicsPort});if(treated.#events.has(event?.eventId))fail('Counterfactual requires a new event');treated.emitInfluence(event);if(control.#engine._divergence&&event.channel==='psi')control.trackDivergence(event.agentId);control.step(n);treated.step(n);return copy({tick:control.#tick(),control:control.observe(),treated:treated.observe(),controlEvolution:control.#engine._evolution?control.evolutionReport():null,treatedEvolution:treated.#engine._evolution?treated.evolutionReport():null,...(control.#engine._dynamics?{controlDynamics:control.dynamicsReport(),treatedDynamics:treated.dynamicsReport()}: {}),...(control.#engine._confluence?{controlConfluence:control.confluenceReport(),treatedConfluence:treated.confluenceReport()}: {}),...(control.#engine._divergence?{controlDivergence:control.divergenceReport(),treatedDivergence:treated.divergenceReport()}: {}),...(control.#engine._coevolution?{controlCoevolution:control.coevolutionReport(),treatedCoevolution:treated.coevolutionReport()}: {}),...(control.#engine._institution?{controlInstitution:control.institutionReport(),treatedInstitution:treated.institutionReport()}: {}),...(control.#engine._lingua?{controlLingua:control.linguaReport(),treatedLingua:treated.linguaReport()}: {}),...(control.#engine._logos?{controlLogos:control.logosReport(),treatedLogos:treated.logosReport()}: {})});}
  enableDiscovery(options={}){return copy(this.#engine.enableMatter(options));}
  setFluidField(cell,fluid){this.#engine.setFluidField(cell,fluid);return {cell};}
  matterReport(){return copy(this.#engine.matterReport());}
  enableEntropy(){return copy(this.#engine.enableEntropy());}
  observe(){const s=this.#engine.state,phantasia=this.#engine.subjectiveObservations();return copy({...(this.#engine.config.circulatio?{circulatio:{version:4,humans:s.agents.map(a=>({id:a.id,...a.circulatio,resilientia:a.resilientia})),animals:s.fauna.animals.map(a=>({id:a.id,species:a.species,...a.circulatio}))}}:{}),...(this.#engine.config.vitalis?{vitalis:s.vitalis}:{}),...(this.#engine.config.echo?{echo:{version:5,agents:s.agents.map(a=>({agentId:a.id,intention:a.inquisitio??null,culture:a.culture??[],records:(a.echo??[]).map(r=>r.inquiry?{...r,causa:r.causa.map(q=>({...q,rates:causaRates(q)})),models:INTERPRETATIO_MODELS.map((model,i)=>({model,probability:probabilities(r.inquiry)[i]}))}:r)}))}}:{}),...(phantasia.length?{phantasia}:{}),worldId:this.#worldId,tick:s.tick,grid:{width:this.#engine.config.width,height:this.#engine.config.height},agents:s.agents.map(a=>({id:a.id,cell:a.cell,age:a.age,action:a.action,parent:a.parent,...(a.natura?{natura:a.natura}:{}),...(a.vita?{vita:{...vitaView(a),...(a.vita.physiology?{physiology:physiologyView(a)}:{})}}:{})})),...(s.vita?{biology:{version:1,...(this.#engine.config.natura?{natura:{version:1,sites:this.#engine.physicsPort.natura.sites(s.metabolism,this.#engine.config)}}:{}),...(s.metabolism?{metabolism:{...s.metabolism,environment:s.cells.map(c=>this.#engine.physicsPort.metabolism.environment(s.metabolism,c.id,s.tick))}}:{}),...(s.physiology?{physiology:s.physiology}:{}),lineage:s.vita.lineage,conceptions:s.vita.conceptions,water:s.cells.map(c=>({id:c.id,water:c.water,capacity:c.waterCapacity}))}}:{}),...(s.fauna?{fauna:{...faunaView(s),...(this.#engine.config.natura?{sites:this.#engine.physicsPort.wildlife.sites(s.metabolism,this.#engine.config,'water'),carcasses:this.#engine.physicsPort.edibleTissue.sites(s.metabolism).map(r=>({...r,id:'carcass:'+r.id,kind:'carcass'}))}: {})}}:{}),summary:this.#engine.summary(),...(s.influences.some(x=>Object.hasOwn(x,'eventId'))?{spectrum:[...actionBiases(s.influences.filter(x=>Object.hasOwn(x,'eventId')),s.tick)].map(([agentId,m])=>({agentId,channels:[...m].map(([action,strength])=>({action,strength}))}))}:{}),activeInfluences:[...this.#active.values()].map(r=>r.event.channel==='action-schedule'?{...r,effectiveIntensity:r.event.intensity*phaseAt(scheduleRow(r.event,r.startTick),s.tick)}:r)});}
  event(eventId){if(!this.#events.has(eventId))fail('Unknown event');return copy(this.#events.get(eventId));}
  // Trusted private policy input, never a public protocol command or representation field.
  privateMaterialPolicies(){const s=this.#engine.state,c=this.#engine.config;return s.agents.map(a=>({id:this.#worldId+':human:'+a.id,explore:uniform(c.seed,9104,s.tick,a.id,0)<a.curiosity,controlled:this.#forAgent(a.id).length>0}));}
  representation(){return representationView(this.observe(),{animalConceptions:this.#engine.state.fauna?.events??[]});}
  // ZC-01 read-only lifecycle cursor; no inferred deaths or new save state.
  biologicalEvents(afterTick=-1){const s=this.#engine.state;return biologicalEvents({worldId:this.#worldId,tick:s.tick,humanLineage:s.vita?.lineage??null,animalLineage:s.fauna?.lineage??null},afterTick);}
  biologicalChanges(previousRepresentation){return biologicalChanges(previousRepresentation,this.representation());}
  checkpoint(){return copy({apiVersion:GAME_BRIDGE_VERSION,worldId:this.#worldId,engine:this.#engine.snapshot(),events:[...this.#events.values()]});}
  static restore(s,dependencies={}){
    keysOnly(s,['apiVersion','worldId','engine','events']);
    if(s.apiVersion!==GAME_BRIDGE_VERSION||!Array.isArray(s.events)||s.events.length>MAX_EVENTS)fail('Invalid bridge checkpoint');
    const b=new ZetaGameBridge({worldId:s.worldId,config:s.engine?.config},dependencies);b.#engine=ZetaEngine.restore(s.engine,dependencies);
    const tick=b.#tick(), live=new Set(b.#engine.state.agents.map(a=>a.id));
    for(const r of s.events){
      keysOnly(r,['event','startTick','endTick','status','closedTick']);const e=normalize(r.event);
      if(b.#events.has(e.eventId)||e.agentId>=b.#engine.state.nextId||!integer(r.startTick,0,tick)||r.endTick!==r.startTick+e.duration+(e.delay??0)||r.endTick>b.#engine.config.maxTicks||!['active','expired','cancelled','target-dead'].includes(r.status))fail('Invalid event record');
      if(r.status==='active'){
        if(r.closedTick!==null||r.endTick<=tick||!live.has(e.agentId)||b.#forAgent(e.agentId).some(x=>e.channel!=='action-schedule'||x.event.channel!=='action-schedule'))fail('Invalid active event');
      }else if(!integer(r.closedTick,r.startTick,Math.min(tick,r.endTick))||(r.status==='expired'&&r.closedTick!==r.endTick)||(r.status==='cancelled'&&r.closedTick>=r.endTick)||(r.status==='target-dead'&&(live.has(e.agentId)||r.closedTick<=r.startTick)))fail('Invalid closed event');
      b.#events.set(e.eventId,{event:e,startTick:r.startTick,endTick:r.endTick,status:r.status,closedTick:r.closedTick});if(r.status==='active')b.#active.set(e.eventId,b.#events.get(e.eventId));
    }
    const actual=b.#engine.state.influences;
    const psi=[...(b.#engine._evolution?.active.values()??[])];
    if(actual.length+psi.length!==b.#active.size||psi.some(x=>{const r=b.#active.get(x.eventId);const {until,...event}=x;return !r||until!==r.endTick||JSON.stringify(event)!==JSON.stringify(r.event);})||actual.some(x=>{const r=x.eventId?b.#active.get(x.eventId):b.#forAgent(x.id)[0];if(!r)return true;const expected=r.event.channel==='action-schedule'?scheduleRow(r.event,r.startTick):{id:r.event.agentId,action:r.event.action,strength:r.event.intensity,until:r.endTick};return Object.keys(expected).length!==Object.keys(x).length||Object.keys(expected).some(k=>x[k]!==expected[k]);}))fail('Influence ledger mismatch');
    return b;
  }
}

// Same JSON-compatible protocol in local, worker and trusted server transports.
export function createGameProtocol(dependencies={}){
  let bridge=null;
  return message=>{
    const id=message?.id;
    try{
      keysOnly(message,['id','apiVersion','command','args']);
      if(!idOK(id)||message.apiVersion!==GAME_BRIDGE_VERSION)fail('Invalid request ID or API version');
      const a=message.args??{}; let value;
      if(message.command==='init'){keysOnly(a,['worldId','config']);if(bridge)fail('Already initialized');bridge=new ZetaGameBridge(a,dependencies);value=bridge.capabilities();}
      else if(message.command==='restore'){keysOnly(a,['checkpoint']);const next=ZetaGameBridge.restore(a.checkpoint,dependencies);bridge=next;value=bridge.observe();}
      else {
        if(!bridge)fail('Initialize first');
        switch(message.command){
          case 'capabilities':keysOnly(a,[]);value=bridge.capabilities();break;
          case 'observe':keysOnly(a,[]);value=bridge.observe();break;
          case 'representation':keysOnly(a,[]);value=bridge.representation();break;
          case 'biologicalEvents':keysOnly(a,['afterTick']);value=bridge.biologicalEvents(a.afterTick??-1);break;
          case 'biologicalChanges':keysOnly(a,['previousRepresentation']);value=bridge.biologicalChanges(a.previousRepresentation);break;
          case 'step':keysOnly(a,['n']);value=bridge.step(a.n??1);break;
          case 'motorStep':value=bridge.motorStep(a);break;
          case 'emitInfluence':value=bridge.emitInfluence(a);break;
          case 'emitInfluenceBatch':keysOnly(a,['events']);value=bridge.emitInfluenceBatch(a.events);break;
          case 'cancelInfluence':keysOnly(a,['eventId']);value=bridge.cancelInfluence(a.eventId);break;
          case 'event':keysOnly(a,['eventId']);value=bridge.event(a.eventId);break;
          case 'checkpoint':keysOnly(a,[]);value=bridge.checkpoint();break;
          case 'enableConfluence':keysOnly(a,[]);value=bridge.enableConfluence();break;
          case 'confluenceReport':keysOnly(a,['agentId']);value=bridge.confluenceReport(a.agentId);break;
          case 'enableDivergence':keysOnly(a,[]);value=bridge.enableDivergence();break;
          case 'trackDivergence':keysOnly(a,['agentId']);value=bridge.trackDivergence(a.agentId);break;
          case 'divergenceReport':keysOnly(a,['agentId']);value=bridge.divergenceReport(a.agentId);break;
          case 'enableCoevolution':keysOnly(a,['policy']);value=bridge.enableCoevolution(a);break;
          case 'coevolutionReport':keysOnly(a,[]);value=bridge.coevolutionReport();break;
          case 'enableInstitution':keysOnly(a,['policy']);value=bridge.enableInstitution(a);break;
          case 'institutionReport':keysOnly(a,[]);value=bridge.institutionReport();break;
          case 'enableLingua':keysOnly(a,['policy']);value=bridge.enableLingua(a);break;
          case 'linguaReport':keysOnly(a,['agentId']);value=bridge.linguaReport(a.agentId);break;
          case 'enableLogos':keysOnly(a,['policy']);value=bridge.enableLogos(a);break;
          case 'logosReport':keysOnly(a,['agentId']);value=bridge.logosReport(a.agentId);break;
          case 'enableDiscovery':keysOnly(a,['policy']);value=bridge.enableDiscovery(a);break;
          case 'enableDynamics':keysOnly(a,['threshold','projection','isolationTicks','window','shiftThreshold']);value=bridge.enableDynamics(a);break;
          case 'dynamicsReport':keysOnly(a,[]);value=bridge.dynamicsReport();break;
          case 'enableEvolution':keysOnly(a,['policy']);value=bridge.enableEvolution(a);break;
          case 'counterfactual':keysOnly(a,['event','n']);value=bridge.counterfactual(a.event,a.n??1);break;
          case 'evolutionReport':keysOnly(a,['agentId']);value=bridge.evolutionReport(a.agentId);break;
          case 'setFluidField':keysOnly(a,['cell','fluid']);value=bridge.setFluidField(a.cell,a.fluid);break;
          case 'matterReport':keysOnly(a,[]);value=bridge.matterReport();break;
          case 'enableEntropy':keysOnly(a,[]);value=bridge.enableEntropy();break;
          default:fail('Unknown public command');
        }
      }
      return {id,apiVersion:GAME_BRIDGE_VERSION,ok:true,value};
    }catch(error){return {id,apiVersion:GAME_BRIDGE_VERSION,ok:false,error:String(error.message??error)};}
  };
}

import {chooseAgenda,summarizePractice,agendaCandidates,localRouteRequest,objectiveKey} from './sapientia.mjs';
import {proposeConsensus,respondConsensus,reviewConsensus} from './consensus.mjs';
import {proposeCommunityCooperation,updateCommunityHistory} from './communitas.mjs';
import {nexusRelations} from './nexus.mjs';
import {isFidesEvent,updateFides,assertFides,fidesReport} from './fides.mjs';
import {cooperationReport} from './cooperatio.mjs';
import {localSkills,proposeCooperation,respondCooperation} from './societas.mjs';
import {proposeIntentio,respondIntentio,reviewIntentio,normalizeIntentio} from './intentio.mjs';
import {actioIntent} from './actio.mjs';
import {artifexHypothesis} from './artifex.mjs';
import {discoverConfigurations,compareConfigurations} from './configuratio.mjs';
import {proposeConfiguration,respondConfiguration,reviewConfiguration} from './configuratio-consent.mjs';
import {associations} from './associatio.mjs';
import {MaterialAgency,observedProbes} from './intelligentia.mjs';
import {contributionExpressionEvent,creationContribution,proposeParticipation,respondParticipation,reviewParticipation} from './participatio.mjs';
import {creationCandidates,openCreation,assertCreations} from './creatio.mjs';
import {rememberLesson,observeLesson,assertDisciplina,disciplinaReport,correctionProposal} from './disciplina.mjs';
import {learnManipulation,assertManipulationLearning,manipulationReport} from './manipulation-learning.mjs';
import {pluralityReport,affiliationExpression,appendPlurality} from './pluralitas.mjs';
import {localDisagreement,counterCandidates,appendConcordia} from './concordia.mjs';
import {ruleProposal,ruleEvents,ruleDecision,appendConstitution,constitutionReport} from './constitutio.mjs';
import {institutionOfferEvents,acquireInstitution,assertInstitutionMemory,reconstructInstitution,institutionContribution,institutionHistory,institutionMaterialEvidence} from './institutio-vivens.mjs';
import {appendOrganisationEvent,organisationReport,organisationWitness,organisationPatternOffer} from './organisatio.mjs';
import {divisionPlan,divisionProgress} from './divisio-operis.mjs';
import {experimentProposal,experimentOutcome} from './experimentatio.mjs';
import {specialisationContribution,localComplementarity} from './complementaritas.mjs';
import {comparableFrontier,perfectioVariants} from './perfectio.mjs';
import {regulationProposal,assessRegulation} from './sensorimotor-regulatio.mjs';
import {specialisationReport,chooseSpecialisation} from './specialisatio.mjs';
import {openAdaptation,linkAdaptation,assertAdaptations,adaptationReport,observedCostFrontier} from './adaptatio.mjs';
import {repeatability,practiceEvidence,reusablePractices} from './peritia.mjs';
import {recompositionCandidates} from './recompositio.mjs';
import {substitutionCandidates} from './substitutio.mjs';
import {learnProprioception,assertProprioception,proprioceptionReport,proprioceptiveCorrection} from './proprioceptio.mjs';
import {seekDemonstration,respondLesson,pedagogicalProgress} from './magisterium.mjs';
import {compositeAlternatives} from './inventio-composita.mjs';
import {updatePaideia,assertPaideia,paideiaReport,paideiaReconstruction,paideiaDemonstration} from './paideia.mjs';
import {learnMotion,assertMotionLearning,motionReport} from './motion-learning.mjs';
import {learnSynergia,assertSynergia,synergiaReport} from './synergia.mjs';
import {livingTraditions} from './traditio-vivens.mjs';
import {compositionHypotheses} from './compositio-functionalis.mjs';
import {hybridDemonstration} from './transmissio.mjs';
import {instrumentaCandidates,chooseInstrumenta,constitutiveObservations} from './instrumenta.mjs';
import {updateMultiplex,hybridPreferences} from './traditio-multiplex.mjs';
import {functionalHypotheses} from './functionalitas.mjs';
import {openCultura,assertCultura,culturaRealizations} from './cultura-activitas.mjs';
import {learnInstrumentExperience,assertInstrumentLearning,instrumentFunctionReport} from './instrument-learning.mjs';
import {manufactureCandidates,chooseManufacture} from './manufactura.mjs';
import {confluenceCandidates,chooseConfluence} from './confluentia.mjs';
import {optimizeMethods} from './optimatio.mjs';
import {learnPhysicalFabrication,assertPhysicalFabrication,physicalFabricationReport} from './physical-fabrication-learning.mjs';
import {methodusReport} from './methodus.mjs';
import {learnFabricationExperience,assertFabricationLearning,fabricationLearningReport,rankFabricationHypotheses} from './fab-c23-learning.mjs';
import {demonstrationProposal,traditionReconstruction,updateTraditionHistory} from './traditio-activitas.mjs';
import {isImitationEvent,updateImitation,assertImitation,imitationModels,imitationCandidates,chooseImitation,compareImitation} from './imitatio.mjs';
import {behavioralPreferences,preferenceCandidates,openPreferredActivity} from './praeferentia.mjs';
import {isExplorationEvent,updateExploration,assertExploration,explorationCandidates,openExploration,explorationReport} from './exploratio.mjs';
import {InventionLab,activityHypotheses,chooseActivityHypothesis} from './inventio.mjs';
import {assessKnowledge,prepareMetacognitiveForecast} from './metacognitio.mjs';
import {ConceptMemory,crossModalAnalogies} from './abstractio.mjs';
import {EventMemory,publicIndividuals} from './perceptio-events.mjs';
import {planProbe,nativeExperimentalGoal} from './experimentum.mjs';
import {forecastAudit,prepareNativeForecast,settleNativeForecast,validateForecastTrials,onlineForecastAudit} from './praevisio.mjs';
import {fuseIndependent} from './perceptio-beliefs.mjs';
const requireValue=b=>{if(!b)throw new RangeError('PERCEPTIO session');};
// Trusted host wrapper around an existing native GameBridge. No new simulation laws.
export class PerceptioSession {
 #bridge; #sensor; #memories=new Map(); #limit; #captured=null; #forecasts=new Map(); #concepts=new Map(); #inventions=new Map(); #agencies=new Map(); #fides=new Map(); #exploration=new Map(); #imitation=new Map(); #creations=new Map(); #fabricationLearning=new Map(); #physicalFabrication=new Map(); #instrumentLearning=new Map(); #paideia=new Map(); #synergia=new Map(); #motionLearning=new Map(); #disciplina=new Map(); #proprioception=new Map(); #manipulationLearning=new Map(); #adaptations=new Map(); #institutionMemory=new Map(); #cultura=new Map();
 constructor(bridge,sensor,{limit=64}={}){
  requireValue(typeof bridge?.observe==='function'&&typeof bridge.step==='function'&&typeof bridge.checkpoint==='function'&&typeof sensor==='function'&&Number.isSafeInteger(limit)&&limit>0&&limit<=4096);
  this.#bridge=bridge;this.#sensor=sensor;this.#limit=limit;
 }
 publicView(){return publicIndividuals(this.#bridge.observe());}
 // Advance native time only. Sampling is explicit, at the exact current tick.
 step(n=1){this.#bridge.step(n);this.#sync(this.publicView());return this.publicView();}
 // The native engine remains the decision owner. Capture happens before its next tick.
 stepAssociated(goal){requireValue(typeof this.#bridge.stepWithAssociations==='function');this.capture();this.#bridge.stepWithAssociations([...this.#memories.values()].map(m=>m.snapshot()),goal);const view=this.publicView();this.#sync(view);return view;}
 stepExperimental(options={}){return this.#stepExperimental(options);}
 #stepExperimental({predictive=false,strategic=false,abstractive=false,metacognitive=false,materialNavigation=false}={},collective=null,excludedRoutes=new Set()){
  requireValue(typeof predictive==='boolean'&&typeof strategic==='boolean'&&typeof abstractive==='boolean'&&typeof metacognitive==='boolean'&&typeof materialNavigation==='boolean');
  requireValue(typeof this.#bridge.stepWithExperiments==='function');
  this.capture();
  const before=publicIndividuals(this.#bridge.observe());
  const prepared=new Map();
  if(predictive||metacognitive)for(const a of before.individuals){const m=this.#memories.get(a.id);if(m)prepared.set(a.id,(metacognitive?prepareMetacognitiveForecast:prepareNativeForecast)(m.snapshot(),a.physiology,before.tick));}
  const routeOwners=new Map(),materialRoutes=[];
  if(materialNavigation)for(const [observer,books] of this.#agencies){if(excludedRoutes.has(observer))continue;for(const a of books.values()){const p=a.snapshot().pending,h=this.#memories.get(observer)?.snapshot(),r=h&&localRouteRequest(h,p,before.tick);if(r){requireValue(!routeOwners.has(observer));routeOwners.set(observer,a);materialRoutes.push(r);}}}
  if(collective)for(const r of collective){requireValue(!routeOwners.has(r.observer));routeOwners.set(r.observer,null);materialRoutes.push(r);}
  const observation=this.#bridge.stepWithExperiments([...this.#memories.values()].map(m=>m.snapshot()),{predictive,strategic,abstractive,metacognitive,forecastTrials:metacognitive?[...this.#forecasts].filter(([observer])=>this.#memories.has(observer)).map(([observer,rows])=>({observer,rows:structuredClone(rows)})):[],materialRoutes});
  const after=publicIndividuals(observation);
  const old=new Map(before.individuals.map(a=>[a.id,a])),actions=new Map(observation.agents.map(a=>[observation.worldId+':human:'+a.id,a.action]));
  // Only an individual's own vital measurements; no audit provenance, hidden environment or other minds.
  const signals=a=>['energy','hydration','rest','satiety'].filter(k=>Number.isFinite(a.physiology[k])).map(name=>({name,unit:'native-vital-point',value:Math.round(a.physiology[name]),sigma:.5}));
  for(const a of after.individuals){
   const b=old.get(a.id),m=this.#memories.get(a.id),operation=actions.get(a.id);
   if(!b||!m||!['forage','explore','experiment','rest'].includes(operation))continue;
   const subject='native-vital:'+before.tick;
   m.ingest({id:subject+':action',observer:a.id,subject,kind:'self-action:'+operation,tick:before.tick,signals:signals(b)});
   m.ingest({id:subject+':outcome',observer:a.id,subject,kind:'self-outcome:'+operation,tick:after.tick,signals:signals(a)});
   if(prepared.has(a.id)){const trial=settleNativeForecast(prepared.get(a.id),operation,a.physiology,after.tick);if(trial){const rows=this.#forecasts.get(a.id)??[];rows.push(trial);if(rows.length>this.#limit)rows.shift();this.#forecasts.set(a.id,rows);}}
  }
  for(const r of observation.materialRoutes??[]){const agency=routeOwners.get(r.observer);if(agency===null){requireValue(collective?.some(x=>x.observer===r.observer&&x.subject===r.subject&&x.target===r.target)&&r.tick===after.tick);continue;}const p=agency?.snapshot().pending;requireValue(p&&p.subject===r.subject&&p.target===r.target&&r.tick===after.tick);if(r.status==='moved'&&after.individuals.some(a=>a.id===r.observer))agency.dispatch(p.sequence,'confirmed',after.tick);}
  this.#sync(after);if(abstractive||metacognitive)for(const a of after.individuals){const h=this.#memories.get(a.id)?.snapshot();if(h)for(const metric of ['energy','hydration','rest','satiety'])if(Number.isFinite(a.physiology[metric]))this.#learnConcept(a.id,{metric,unit:'native-vital-point'},h,true);}
  return collective?{...after,materialRoutes:structuredClone(observation.materialRoutes??[])}:after;
 }
 #sync(view){const live=new Set(view.individuals.map(a=>a.id));for(const m of [this.#instrumentLearning,this.#cultura,this.#paideia,this.#synergia,this.#motionLearning,this.#disciplina,this.#proprioception,this.#manipulationLearning,this.#adaptations,this.#institutionMemory])for(const id of m.keys())if(!live.has(id))m.delete(id);for(const id of this.#physicalFabrication.keys())if(!live.has(id))this.#physicalFabrication.delete(id);for(const id of this.#fabricationLearning.keys())if(!live.has(id))this.#fabricationLearning.delete(id);for(const id of this.#creations.keys())if(!live.has(id))this.#creations.delete(id);for(const id of this.#imitation.keys())if(!live.has(id))this.#imitation.delete(id);for(const id of this.#exploration.keys())if(!live.has(id))this.#exploration.delete(id);for(const id of this.#fides.keys())if(!live.has(id))this.#fides.delete(id);for(const id of this.#memories.keys())if(!live.has(id))this.#memories.delete(id);for(const id of this.#forecasts.keys())if(!live.has(id))this.#forecasts.delete(id);for(const id of this.#concepts.keys())if(!live.has(id))this.#concepts.delete(id);for(const id of this.#inventions.keys())if(!live.has(id))this.#inventions.delete(id);for(const id of this.#agencies.keys())if(!live.has(id))this.#agencies.delete(id);}
 capture(){
  const view=this.publicView();requireValue(view.status==='available');if(this.#captured===view.tick)return {status:'already-captured',tick:view.tick};
  const next=new Map(),nextFides=new Map(),nextExploration=new Map(),nextImitation=new Map(),nextPaideia=new Map();
  const development=typeof this.#bridge.representation==='function'?new Map(this.#bridge.representation().organisms.map(a=>[a.id,a])):new Map();
  for(const a of view.individuals){
   const old=this.#memories.get(a.id);
   // The sensor port, not the agent, selects accessible observations. No bridge state is passed.
   const rows=this.#sensor({observer:a.id,tick:view.tick});requireValue(Array.isArray(rows)&&rows.length<=this.#limit);
   const m=old?EventMemory.restore(old.snapshot(),()=>true):new EventMemory(a.id,()=>true,this.#limit);
   for(const r of rows){requireValue(r?.tick===view.tick&&typeof r.id==='string'&&!r.id.startsWith('native-vital:')&&typeof r.subject==='string'&&!r.subject.startsWith('native-vital:')&&!r.subject.startsWith('agency:')&&!r.id.startsWith('agency:'));m.ingest(r);}
   const previousFides=this.#fides.get(a.id)??null;
   if(previousFides||rows.some(isFidesEvent))nextFides.set(a.id,updateFides(previousFides,a.id,rows,view.tick));
   const previousExploration=this.#exploration.get(a.id)??null;
   const legacy=previousExploration?[]:(old?.snapshot().rows??[]).filter(r=>r.kind.startsWith('pattern:'));
   if(previousExploration||legacy.length||rows.some(isExplorationEvent))nextExploration.set(a.id,updateExploration(previousExploration,a.id,[...legacy,...rows],view.tick));
   const previousImitation=this.#imitation.get(a.id)??null;
   if(previousImitation||rows.some(isImitationEvent))nextImitation.set(a.id,updateImitation(previousImitation,a.id,rows,view.tick));
   const organism=development.get(a.id),imitation=nextImitation.get(a.id);if(imitation&&organism?.stage!==null&&organism?.stage!==undefined)nextPaideia.set(a.id,updatePaideia(this.#paideia.get(a.id)??null,imitation,organism,view.tick));
   next.set(a.id,m);
  }
  // All memories commit together; a failed sample leaves them unchanged.
  this.#memories=next;this.#fides=nextFides;this.#exploration=nextExploration;this.#imitation=nextImitation;this.#paideia=nextPaideia;this.#captured=view.tick;return {status:'captured',tick:view.tick};
 }
 // Private host access only. Do not expose this method as a public client projection.
 privateHistory(observer){this.#sync(this.publicView());return this.#memories.get(observer)?.snapshot()??null;}
 // Private decision-support query. No mutation, motor command or automatic success.
 experiment(observer,goal,options){const h=this.privateHistory(observer);requireValue(h);return planProbe(h,goal,options);}
 metacognitiveReport(observer,goal,operations){const h=this.privateHistory(observer);requireValue(h);return assessKnowledge(h,goal,{tick:this.publicView().tick,operations,trials:this.#forecasts.get(observer)??[]});}
 onlineForecastReport(observer){this.#sync(this.publicView());return this.#forecasts.has(observer)?onlineForecastAudit(this.#forecasts.get(observer)):null;}
 forecastReport(observer,goal,options){const h=this.privateHistory(observer);requireValue(h);return forecastAudit(h,goal,options);}
 // Private concept learning; source is the observer's admitted history only.
 abstract(observer,goal){const h=this.privateHistory(observer);requireValue(h);return this.#learnConcept(observer,goal,h,false);}
 #learnConcept(observer,goal,h,automatic){const m=new ConceptMemory(observer,goal),key=JSON.stringify(m.snapshot().goal),books=this.#concepts.get(observer)??new Map();if(automatic&&!books.has(key)&&books.size>=16)return [];requireValue(books.has(key)||books.size<16);const book=books.get(key)??m;book.learn(h);books.set(key,book);this.#concepts.set(observer,books);return automatic?[]:book.concepts();}
 analogies(observer,goal,signals){this.#sync(this.publicView());const key=JSON.stringify(new ConceptMemory(observer,goal).snapshot().goal);return this.#concepts.get(observer)?.get(key)?.analogies(signals)??[];}
 // Private material learning from admitted sensory pairs; no receipt or world state is accepted here.
 learnInvention(observer,objective,binding){const h=this.privateHistory(observer);requireValue(h);const m=new InventionLab(observer,objective),key=JSON.stringify(m.snapshot().objective),books=this.#inventions.get(observer)??new Map();requireValue(books.has(key)||books.size<16);const book=books.get(key)??m;book.learn(h,binding);books.set(key,book);this.#inventions.set(observer,books);return book.knowledge();}
 #invention(observer,objective){this.#sync(this.publicView());const key=JSON.stringify(new InventionLab(observer,objective).snapshot().objective);return this.#inventions.get(observer)?.get(key);}
 inventionKnowledge(observer,objective){return this.#invention(observer,objective)?.knowledge()??[];}
 inventionProposals(observer,objective,context){return this.#invention(observer,objective)?.propose(context)??[];}
 inventionOffer(observer,objective,action){return this.#invention(observer,objective)?.offer(action)??null;}
 chooseInvention(observer,objective,context){return this.#invention(observer,objective)?.choose(context)??null;}
 // Private material decisions. The port describes observations, never a preferred target.
 materialDecision(observer,objective,context,{explore=true}={}){
  const view=this.publicView();this.#sync(view);const a=view.individuals.find(x=>x.id===observer);requireValue(a&&this.#memories.has(observer));
  const fresh=new MaterialAgency(observer,objective),key=JSON.stringify(fresh.snapshot().objective),books=this.#agencies.get(observer)??new Map();requireValue(books.has(key)||books.size<16);
  if([...books].some(([k,v])=>k!==key&&v.snapshot().plan!==null))return {status:'busy'};
  const agency=books.get(key)??new MaterialAgency(observer,objective,books.size+1),book=this.#invention(observer,objective);
  const proposals=book?.propose({objects:context.sites.map(x=>x.id),operations:context.operations,limit:96})??[];
  if(explore)proposals.push(...observedProbes(this.#memories.get(observer).snapshot(),context,view.tick,{limit:32}));
  const result=agency.decide({tick:view.tick,physiology:a.physiology,context,proposals,knowledge:book?.knowledge()??[],explore});
  books.set(key,agency);this.#agencies.set(observer,books);return result;
 }
 #agency(observer,objective){this.#sync(this.publicView());const key=JSON.stringify(new MaterialAgency(observer,objective).snapshot().objective);const a=this.#agencies.get(observer)?.get(key);requireValue(a);return a;}
 // Learn from a witnessed episode, never from another individual's knowledge or an offer alone.
 learnDemonstration(observer,objective,binding){
  const h=this.privateHistory(observer);requireValue(h);
  const a=associations(h,objective).find(r=>r.operation===binding?.action?.operation)?.episodes.find(e=>e.mode==='witness'&&e.actionId===binding.actionId&&e.outcomeId===binding.outcomeId);
  requireValue(a);return this.learnInvention(observer,objective,binding);
 }
 // One round for the living population. The sensor supplies no target, decision or physical outcome.
 // The host dispatches returned proposals before advancing native time.
 intelligentRound(readLocal){
  requireValue(typeof readLocal==='function'&&typeof this.#bridge.privateMaterialPolicies==='function');this.capture();
  const view=this.publicView(),policies=new Map(this.#bridge.privateMaterialPolicies().map(p=>[p.id,p]));
  const results=[];
  for(const a of view.individuals){
   const f=readLocal({observer:a.id,tick:view.tick});if(f===null)continue;
   requireValue(f&&f.objective&&f.context&&Array.isArray(f.demonstrations??[])&&(f.demonstrations??[]).length<=16);
   const p=policies.get(a.id);requireValue(p);
   for(const binding of f.demonstrations??[])this.learnDemonstration(a.id,f.objective,binding);
   if(p.controlled){results.push({observer:a.id,status:'controlled'});continue;}
   results.push({observer:a.id,...this.materialDecision(a.id,f.objective,f.context,{explore:p.explore})});
  }
  return {tick:view.tick,decisions:results};
 }
 // A long-term agenda retains its selected plan across changing local opportunities.
 // Native policy remains the owner of vital actions; material targets are chosen by ZETA.
 sapientRound(readLocal){
  requireValue(typeof readLocal==='function');this.capture();const view=this.publicView(),frames=new Map();
  for(const a of view.individuals){
   const f=readLocal({observer:a.id,tick:view.tick});if(f===null)continue;
   const candidates=agendaCandidates(a.id,f);
   for(const c of candidates)for(const binding of c.frame.demonstrations??[])this.learnDemonstration(a.id,c.frame.objective,binding);
   const books=this.#agencies.get(a.id)??new Map(),active=[...books].find(([,v])=>v.snapshot().plan!==null)?.[0]??null;
   const knownKeys=[...books.keys()];
   let selected=chooseAgenda(a.id,f,{activeKey:active,knownKeys});
   // Preserve the single active plan invariant, but do not starve other observed goals.
   // Missing context alone is never a failure, and a pending gesture must be reconciled first.
   if(selected.status==='suspended'&&books.get(active).snapshot().pending===null){
    const alternative=chooseAgenda(a.id,f,{knownKeys});
    if(alternative.status==='selected'){
     books.get(active).releaseIdlePlan(view.tick);
     selected=alternative;
    }
   }
   frames.set(a.id,selected);
  }
  const round=this.intelligentRound(({observer})=>{const f=frames.get(observer);return f?.frame?{...f.frame,demonstrations:[]}:null;});
  const decisions=new Map(round.decisions.map(d=>[d.observer,d]));
  return {tick:view.tick,decisions:[...frames].map(([observer,a])=>({...decisions.get(observer)??{observer,status:a.status},agenda:a.status,objective:a.frame?.objective??null}))};
 }
 // SOCIETAS is opt-in decision support. The host transports observable messages; no action is dispatched.
 #socialRows(observer){return [...(this.#inventions.get(observer)?.values()??[])].flatMap(b=>b.snapshot().rows);}
 #socialPolicy(observer){
  const p=this.#bridge.privateMaterialPolicies().find(x=>x.id===observer);requireValue(p);
  return {controlled:p.controlled,busy:[...(this.#agencies.get(observer)?.values()??[])].some(a=>a.snapshot().plan!==null)};
 }
 socialSkills(observer){const view=this.publicView();this.#sync(view);requireValue(view.individuals.some(a=>a.id===observer));return localSkills(observer,this.#socialRows(observer),view.tick);}
 fidesReport(observer){this.capture();const v=this.publicView();requireValue(v.individuals.some(a=>a.id===observer));const a=this.#fides.get(observer);return a?fidesReport(a,v.tick):[];}
 cooperationReport(observer){this.capture();const h=this.privateHistory(observer);requireValue(h);return cooperationReport(h,this.publicView().tick);}
 nexusRelations(observer){this.capture();const v=this.publicView();requireValue(v.individuals.some(a=>a.id===observer));return nexusRelations(this.#fides.get(observer)??null,observer,v.tick);}
 cooperationProposal(observer,frames,{cooperativeLearning=false,relationalLearning=false}={}){
  this.capture();const view=this.publicView(),a=view.individuals.find(x=>x.id===observer),h=this.privateHistory(observer);requireValue(a&&h);
  return proposeCooperation(h,this.#socialRows(observer),frames,view.tick,a.physiology,{...this.#socialPolicy(observer),cooperativeLearning,relationalLearning,fidesArchive:relationalLearning?this.#fides.get(observer):null});
 }
 participationExpression(observer,creationId,index,window,options){const c=this.#intentioContext(observer),a=this.#creations.get(observer);return a?creationContribution(a,c.h,c.tick,creationId,index,window,c.physiology,{...options,...c.policy}):null;}
 participationProposal(observer,options){const c=this.#intentioContext(observer);return proposeParticipation(c.h,c.tick,c.physiology,{...options,...c.policy});}
 participationResponses(observer,options){const c=this.#intentioContext(observer);return respondParticipation(c.h,c.tick,c.physiology,{...options,...c.policy});}
 participationReview(observer,proposal,options={}){const c=this.#intentioContext(observer);return reviewParticipation(c.h,proposal,c.tick,c.physiology,{...options,...c.policy});}
 creationCandidates(observer){this.capture();const h=this.privateHistory(observer);requireValue(h);const a=this.#imitation.get(observer);return a?creationCandidates(a,h,this.publicView().tick):[];}
 privateCreations(observer){this.capture();const h=this.privateHistory(observer);requireValue(h);return structuredClone(this.#creations.get(observer)?.rows??[]);}
 openCreation(observer,options){const c=this.#intentioContext(observer),a=this.#imitation.get(observer);if(!a)return null;const next=openCreation(a,this.#exploration.get(observer)??null,this.#creations.get(observer)??null,c.h,c.tick,c.physiology,{...options,...c.policy});if(next.creation)this.#creations.set(observer,next.archive);return next.creation;}
 // Trusted host boundary: only a local, replay-verified sandbox experience.
 recordFabricationExperience(observer,record){const c=this.#intentioContext(observer);const next=learnFabricationExperience(this.#fabricationLearning.get(observer)??null,observer,record,c.tick);this.#fabricationLearning.set(observer,next);return {status:'recorded',id:record.id};}
 fabricationLearningReport(observer){const c=this.#intentioContext(observer),a=this.#fabricationLearning.get(observer);return a?fabricationLearningReport(a,c.tick):[];}
 recordInstrumentExperience(observer,record){const c=this.#intentioContext(observer),next=learnInstrumentExperience(this.#instrumentLearning.get(observer)??null,observer,record,c.tick);this.#instrumentLearning.set(observer,next);return {status:'recorded',id:record.id};}
 instrumentFunctionReport(observer){const c=this.#intentioContext(observer),a=this.#instrumentLearning.get(observer);return a?instrumentFunctionReport(a,c.tick):[];}
 manufactureCandidates(observer,options){const c=this.#intentioContext(observer),a=this.#instrumentLearning.get(observer);return a?manufactureCandidates(a,c.h,c.tick,options):[];}
 manufactureProposal(observer,options){const c=this.#intentioContext(observer),a=this.#instrumentLearning.get(observer);return a?chooseManufacture(a,c.h,c.tick,c.physiology,{...options,...c.policy}):null;}
 openCultura(observer,options){const c=this.#intentioContext(observer),a=this.#imitation.get(observer);if(!a)return null;const n=openCultura(this.#cultura.get(observer)??null,a,c.h,c.tick,c.physiology,{...options,...c.policy});if(n.creation)this.#cultura.set(observer,n.archive);return n.creation;}
 // Host demographic audit; never input to a learner's private cognition.
 recordMotionExperience(observer,record){const c=this.#intentioContext(observer),a=learnMotion(this.#motionLearning.get(observer)??null,observer,record,c.tick);this.#motionLearning.set(observer,a);return {id:record.id,status:'recorded'};}
 motionReport(observer){const c=this.#intentioContext(observer),a=this.#motionLearning.get(observer);return a?motionReport(a,c.tick):[];}
 recordSynergia(observer,record){const c=this.#intentioContext(observer),a=learnSynergia(this.#synergia.get(observer)??null,observer,record,c.tick);this.#synergia.set(observer,a);return {id:record.id,status:'recorded'};}
 synergiaReport(observer){const c=this.#intentioContext(observer),a=this.#synergia.get(observer);return a?synergiaReport(a,c.tick):[];}
 seekDemonstration(observer,model,subject,options){const c=this.#intentioContext(observer),a=this.#paideia.get(observer);const q=a?seekDemonstration(a,this.#imitation.get(observer),c.h,c.tick,model,subject,c.physiology,{...options,...c.policy}):null;if(q)this.#disciplina.set(observer,rememberLesson(this.#disciplina.get(observer)??null,this.#imitation.get(observer),q,c.tick));return q;}
 observeLesson(observer,requestId,sequence){const c=this.#intentioContext(observer),a=this.#disciplina.get(observer);requireValue(a);this.#disciplina.set(observer,observeLesson(a,this.#imitation.get(observer),requestId,sequence,c.tick));return {status:'recorded'};}
 disciplinaReport(observer){const c=this.#intentioContext(observer),a=this.#disciplina.get(observer);return a?disciplinaReport(a,this.#imitation.get(observer),c.tick):[];}
 correctionProposal(observer,requestId,options){const c=this.#intentioContext(observer),a=this.#disciplina.get(observer);return a?correctionProposal(a,this.#imitation.get(observer),c.h,c.tick,requestId,c.physiology,{...options,...c.policy}):null;}
 peritiaRepeatability(observer){const c=this.#intentioContext(observer),a=this.#disciplina.get(observer);return a?repeatability(a,this.#imitation.get(observer),c.tick):[];}
 practiceEvidence(observer,goal){const c=this.#intentioContext(observer),a=this.#exploration.get(observer);return a?practiceEvidence(a,c.tick,goal):[];}
 reusablePractices(observer,goal){const c=this.#intentioContext(observer),a=this.#exploration.get(observer);return a?reusablePractices(a,c.h,c.tick,goal):[];}
 specialisationContribution(observer,goal,window,options){const c=this.#intentioContext(observer),a=this.#exploration.get(observer),i=this.#imitation.get(observer);return a&&i?specialisationContribution(a,i,c.h,c.tick,goal,window,c.physiology,{...options,...c.policy}):null;}
 // Host-owned archive, deliberately separate from individual checkpoints.
 organisationAdvance(previous,request=null){
  this.capture();const v=this.publicView(),live=new Set(v.individuals.map(a=>a.id)),tick=v.tick,scope=v.worldId;
  if(request===null)return appendOrganisationEvent(previous,scope,tick);
  const {kind,roundId}=request;let event;
  if(kind==='open'){
   const p=request.agreement.proposal,policies=request.consentPolicies;
   requireValue(Array.isArray(policies)&&policies.length===p.contributions.length&&new Set(policies.map(x=>x.observer)).size===policies.length&&p.contributions.every(c=>live.has(c.actor)&&policies.some(x=>x.observer===c.actor)));
   for(const c of p.contributions){
    const policy=policies.find(x=>x.observer===c.actor).options;
    const expression=contributionExpressionEvent(c,c.actor),history=this.privateHistory(c.actor);
    requireValue(history?.rows.some(r=>JSON.stringify(r)===JSON.stringify(expression)));
    const observed=this.participationResponses(c.actor,policy).find(x=>x.invitationId===p.id),declared=request.agreement.responses.find(x=>x.observer===c.actor);
    requireValue(observed?.status==='accepted'&&JSON.stringify(observed)===JSON.stringify(declared));
   }
   event={kind,tick,agreement:request.agreement,edges:request.edges,goal:request.goal,parent:request.parent??null};
  }else{
   requireValue(previous&&previous.scope===scope);const round=organisationReport(previous).find(r=>r.id===roundId);requireValue(round);
   if(kind==='review'){
    requireValue(Array.isArray(request.participants)&&request.participants.length>0&&request.participants.every(x=>live.has(x.observer)));
    event={kind,tick,roundId,reviews:request.participants.map(x=>{
     const opt=x.options??{};requireValue(typeof opt.withdraw==='boolean'||Number.isFinite(opt.willingness)&&opt.willingness>=0&&opt.willingness<=1&&Number.isFinite(opt.draw)&&opt.draw>=0&&opt.draw<1);
     return this.participationReview(x.observer,round.agreement.proposal,{...opt,withdraw:opt.withdraw===true||Number.isFinite(opt.willingness)&&Number.isFinite(opt.draw)&&opt.draw>=opt.willingness});
    })};
   }else if(kind==='completion'){
    requireValue(live.has(request.observer)&&this.#imitation.has(request.observer));
    event={kind,tick,roundId,actor:request.actor,witness:organisationWitness(this.#imitation.get(request.observer),request.sequence,tick)};
   }else if(kind==='measure'){
    requireValue(live.has(request.observer));const h=this.privateHistory(request.observer),e=h.rows.find(r=>r.id===request.eventId&&r.tick===tick);requireValue(e);
    event={kind,tick,roundId,phase:request.phase,event:e};
   }else if(kind==='close-unmeasured'){event={kind,tick,roundId};}
   else{requireValue(kind==='unavailable'&&!live.has(request.actor));event={kind,tick,roundId,actor:request.actor};}
  }
  return appendOrganisationEvent(previous,scope,tick,event);
 }
 // Host diagnostics only; never supplied to an individual's policy.
 pluralityReport(constitution,organisations){this.capture();const v=this.publicView();requireValue(constitution.scope===v.worldId);return pluralityReport(constitution,organisations,v.tick,{live:v.individuals.map(a=>a.id)});}
 pluralityExpression(observer,constitution,organisations,ruleId,invitationId,policy){
  const c=this.#intentioContext(observer),v=this.publicView();requireValue(constitution.scope===v.worldId&&constitution.tick<=v.tick);
  const r=constitutionReport({...constitution,tick:v.tick},organisations).find(r=>r.id===ruleId);if(r?.status!=='adopted')return null;
  return affiliationExpression(r.proposal,c.h,c.tick,invitationId,c.physiology,{...policy,...c.policy});
 }
 pluralityOpen(previous,constitution,organisations,request,expressions){
  this.capture();const v=this.publicView(),tick=v.tick,scope=v.worldId;requireValue(constitution.scope===scope&&request?.kind==='open'&&Array.isArray(expressions));
  const roundId=request.agreement.proposal.id,live=new Set(v.individuals.map(a=>a.id)),validated=expressions.map(x=>{
   requireValue(live.has(x.observer));const h=this.privateHistory(x.observer),r=this.pluralityExpression(x.observer,constitution,organisations,x.ruleId,roundId,x.policy);
   requireValue(r&&h.rows.some(e=>JSON.stringify(e)===JSON.stringify(r.event)));return r;
  });
  const next=this.organisationAdvance(organisations,request),plurality=appendPlurality(previous,constitution,next,tick,{tick,roundId,expressions:validated});
  return {organisations:next,plurality};
 }
 concordiaRespond(previous,constitution,organisations,observer,ruleId,options){
  const c=this.#intentioContext(observer),rule=constitutionReport(constitution,organisations).find(r=>r.id===ruleId);requireValue(rule&&constitution.scope===this.publicView().worldId);
  const response=localDisagreement(rule.proposal,c.h,c.tick,options);return response?appendConcordia(previous,constitution,organisations,c.tick,{kind:'response',tick:c.tick,response}):null;
 }
 concordiaCandidates(book,constitution,organisations,observer,ruleId,objectionTick,acquisition,policy){
  const c=this.#intentioContext(observer),a=this.#institutionMemory.get(observer),validated=appendConcordia(book,constitution,organisations,c.tick),rule=constitutionReport(constitution,organisations).find(r=>r.id===ruleId);
  const response=validated.events.find(e=>e.kind==='response'&&e.response.ruleId===ruleId&&e.response.observer===observer&&e.tick===objectionTick)?.response;
  if(!a||!rule||!response||validated.events.some(e=>e.kind==='response'&&e.response.ruleId===ruleId&&e.response.observer===observer&&e.response.action==='leave'))return [];
  return counterCandidates(rule.proposal,response,a,c.h,c.tick,acquisition,c.physiology,{...policy,...c.policy});
 }
 concordiaCounter(book,constitution,organisations,observer,ruleId,objectionTick,acquisition,policy,selected){
  const c=this.#intentioContext(observer),candidates=this.concordiaCandidates(book,constitution,organisations,observer,ruleId,objectionTick,acquisition,policy);
  requireValue(Number.isSafeInteger(selected)&&selected>=0&&selected<candidates.length);const candidate=candidates[selected],q=candidate.proposal;
  const next=this.constitutionAdvance(constitution,organisations,{kind:'propose',observer,acquisition,assignments:q.members.map(m=>({actor:m.actor,operation:m.operation})),dependencies:q.dependencies,policy});
  requireValue(next);
  const inputs={memory:this.#institutionMemory.get(observer),history:{observer,rows:c.h.rows.filter(r=>r.observer===observer&&r.tick===c.tick)},acquisition,physiology:c.physiology,policy:{...policy,...c.policy}};
  const concordia=appendConcordia(book,next,organisations,c.tick,{kind:'counter',tick:c.tick,sourceRule:ruleId,ruleId:q.id,observer,objectionTick,inputs,candidate});
  return {constitution:next,concordia};
 }
 constitutionAdvance(previous,organisations,request=null){
  this.capture();const v=this.publicView(),tick=v.tick,scope=v.worldId;
  if(request===null)return appendConstitution(previous,scope,tick,null,organisations);
  const c=this.#intentioContext(request.observer);let event;
  if(request.kind==='propose'){
   const a=this.#institutionMemory.get(request.observer);if(!a)return null;
   const proposal=ruleProposal(a,c.h,tick,request.acquisition,request.assignments,request.dependencies,c.physiology,{...request.policy,...c.policy},request.variant);
   if(!proposal)return null;
   if(proposal.revisionReason==='observed-outcome'){
    requireValue(organisations);const observed=organisationReport(organisations).find(r=>r.id===request.outcomeRound);
    requireValue(observed?.outcome?.observer===request.observer&&[observed.before,observed.after].every(e=>c.h.rows.some(r=>JSON.stringify(r)===JSON.stringify(e))));
   }
   event={kind:'propose',tick,proposal,acquisition:a.rows.find(r=>r.id===proposal.acquisition),outcomeRound:request.outcomeRound??null};
  }else{
   requireValue(previous&&previous.scope===scope);const row=constitutionReport(appendConstitution(previous,scope,tick,null,organisations),organisations).find(r=>r.id===request.ruleId);requireValue(row);
   if(request.kind==='decision'){
    const decision=ruleDecision(row.proposal,c.h,tick,c.physiology,{...request.policy,...c.policy});if(!decision)return null;
    event={kind:'decision',tick,ruleId:row.id,decision};
   }else{requireValue(['contest','withdraw'].includes(request.kind));event={kind:'challenge',tick,ruleId:row.id,observer:request.observer,action:request.kind};}
  }
  return appendConstitution(previous,scope,tick,event,organisations);
 }
 constitutionOffer(observer,book,organisations,ruleId,recipient){
  const c=this.#intentioContext(observer),row=constitutionReport(book,organisations).find(r=>r.id===ruleId);requireValue(row&&row.proposal.proposer===observer&&row.proposal.tick===c.tick);
  return ruleEvents(row.proposal,recipient);
 }
 constitutionOpen(book,organisations,ruleId,request){
  requireValue(request?.kind==='open');this.capture();const v=this.publicView(),tick=v.tick,scope=v.worldId;
  const prior=appendConstitution(book,scope,tick,null,organisations),r=constitutionReport(prior,organisations).find(r=>r.id===ruleId);requireValue(r?.status==='adopted');
  const next=this.organisationAdvance(organisations,request),roundId=request.agreement.proposal.id;
  const constitution=appendConstitution(prior,scope,tick,{kind:'bind',tick,ruleId,roundId},next);
  return {constitution,organisations:next};
 }
 institutionOffer(observer,book,roundId,recipient,options){const offer=this.organisationPatternOffer(observer,book,roundId,recipient,options);return offer?{offer,events:institutionOfferEvents(offer)}:null;}
 acquireInstitution(observer,id,options){const c=this.#intentioContext(observer),out=acquireInstitution(this.#institutionMemory.get(observer)??null,c.h,c.tick,id,c.physiology,{...options,...c.policy});this.#institutionMemory.set(observer,out.memory);return out.acquisition;}
 institutionMemory(observer){this.#intentioContext(observer);return structuredClone(this.#institutionMemory.get(observer)?.rows??[]);}
 reconstructInstitution(observer,id,operation,options,variant){const c=this.#intentioContext(observer),a=this.#institutionMemory.get(observer);return a?reconstructInstitution(a,c.h,c.tick,id,operation,c.physiology,{...options,...c.policy},variant):null;}
 institutionContribution(observer,id,operation,window,options,variant){const c=this.#intentioContext(observer),a=this.#institutionMemory.get(observer);return a?institutionContribution(a,c.h,c.tick,id,operation,window,c.physiology,{...options,...c.policy},variant):null;}
 institutionHistory(previous,book,links=[]){this.capture();const v=this.publicView();requireValue(book.scope===v.worldId&&book.tick<=v.tick);return institutionHistory(previous,book,v.tick,links.map(l=>{const a=this.#institutionMemory.get(l.observer)?.rows.find(r=>r.id===l.id);requireValue(a);return {roundId:l.roundId,acquisition:a};}));}
 institutionMaterialEvidence(observer,book,roundId,transactionId){const c=this.#intentioContext(observer),a=this.#physicalFabrication.get(observer);return a?institutionMaterialEvidence(book,roundId,a,c.tick,transactionId):null;}
 organisationPatternOffer(observer,book,roundId,recipient,options){const c=this.#intentioContext(observer),i=this.#imitation.get(observer);return i?organisationPatternOffer(book,roundId,i,c.h,c.tick,recipient,c.physiology,{...options,...c.policy}):null;}
 divisionPlan(observer,agreement,edges){const c=this.#intentioContext(observer);requireValue(agreement.proposal.proposer===observer);return divisionPlan(agreement,edges,c.tick);}
 divisionProgress(observer,agreement,plan,completions){const c=this.#intentioContext(observer),i=this.#imitation.get(observer);return i?divisionProgress(agreement,plan,i,c.h,c.tick,completions):null;}
 experimentProposal(observer,options,policy){const c=this.#intentioContext(observer),a=this.#synergia.get(observer);return a?experimentProposal(a,c.h,c.tick,options,c.physiology,{...policy,...c.policy}):null;}
 experimentOutcome(observer,proposal,experienceId){const c=this.#intentioContext(observer),a=this.#synergia.get(observer);return a?experimentOutcome(a,c.tick,proposal,experienceId):null;}
 localComplementarity(observer,policy,options){const c=this.#intentioContext(observer),i=this.#imitation.get(observer);return i?localComplementarity(i,c.h,c.tick,c.physiology,{...policy,...c.policy},options):null;}
 comparableFrontier(observer,experienceId,contextId){const c=this.#intentioContext(observer),a=this.#synergia.get(observer);return a?comparableFrontier(a,c.tick,experienceId,contextId):[];}
 perfectioVariants(observer,options){const c=this.#intentioContext(observer),a=this.#synergia.get(observer);return a?perfectioVariants(a,c.h,c.tick,options):[];}
 regulationProposal(observer,options){const c=this.#intentioContext(observer),a=this.#proprioception.get(observer);return a?regulationProposal(a,c.h,c.tick,c.physiology,{...options,...c.policy}):null;}
 regulationReport(observer){const c=this.#intentioContext(observer),a=this.#proprioception.get(observer);return a?proprioceptionReport(a,c.tick).filter(r=>r.coordination?.loads).map(r=>({id:r.id,provenance:r.provenance,...assessRegulation(r)})):[];}
 specialisationReport(observer,goals,options){const c=this.#intentioContext(observer),a=this.#exploration.get(observer);return a?specialisationReport(a,c.h,c.tick,goals,options):[];}
 chooseSpecialisation(observer,goal,options){const c=this.#intentioContext(observer),a=this.#exploration.get(observer);return a?chooseSpecialisation(a,c.h,c.tick,goal,c.physiology,{...options,...c.policy}):null;}
 openAdaptation(observer,options,offerId){const c=this.#intentioContext(observer),a=this.#synergia.get(observer);if(!a)return null;const out=openAdaptation(this.#adaptations.get(observer)??null,a,c.h,c.tick,options,offerId);this.#adaptations.set(observer,out.book);return out.adaptation;}
 linkAdaptation(observer,id,link){const c=this.#intentioContext(observer),a=this.#adaptations.get(observer);requireValue(a);this.#adaptations.set(observer,linkAdaptation(a,this.#synergia.get(observer),c.tick,id,link));return {id,status:'recorded'};}
 adaptationReport(observer){const c=this.#intentioContext(observer),a=this.#adaptations.get(observer);return a?adaptationReport(a,this.#synergia.get(observer),c.tick):[];}
 observedCostFrontier(observer,experienceId,contextId){const c=this.#intentioContext(observer),a=this.#synergia.get(observer);return a?observedCostFrontier(a,c.tick,experienceId,contextId):[];}
 recompositionCandidates(observer,options){const c=this.#intentioContext(observer),a=this.#synergia.get(observer);return a?recompositionCandidates(a,c.h,c.tick,options):[];}
 substitutionCandidates(observer,options){const c=this.#intentioContext(observer),a=this.#synergia.get(observer);return a?substitutionCandidates(a,c.h,c.tick,options):[];}
 recordManipulationExperience(observer,record){const c=this.#intentioContext(observer);this.#manipulationLearning.set(observer,learnManipulation(this.#manipulationLearning.get(observer)??null,observer,record,c.tick));return {id:record.id,status:'recorded'};}
 manipulationReport(observer){const c=this.#intentioContext(observer),a=this.#manipulationLearning.get(observer);return a?manipulationReport(a,c.tick):[];}
 recordProprioception(observer,record){const c=this.#intentioContext(observer);this.#proprioception.set(observer,learnProprioception(this.#proprioception.get(observer)??null,observer,record,c.tick));return {id:record.id,status:'recorded'};}
 proprioceptiveCorrection(observer,jointId,options){const c=this.#intentioContext(observer),a=this.#proprioception.get(observer);return a?proprioceptiveCorrection(a,c.h,c.tick,jointId,c.physiology,{...options,...c.policy}):null;}
 proprioceptionReport(observer){const c=this.#intentioContext(observer),a=this.#proprioception.get(observer);return a?proprioceptionReport(a,c.tick):[];}
 respondLesson(observer,request,options){const c=this.#intentioContext(observer),a=this.#imitation.get(observer);return a?respondLesson(a,c.h,c.tick,request,c.physiology,{...options,...c.policy}):null;}
 pedagogicalProgress(observer){const c=this.#intentioContext(observer),a=this.#paideia.get(observer);return a?pedagogicalProgress(a,this.#imitation.get(observer),c.tick):[];}
 compositeAlternatives(observer,options){const c=this.#intentioContext(observer),a=this.#synergia.get(observer);return a?compositeAlternatives(a,c.h,c.tick,options):[];}
 paideiaReport(observer){const c=this.#intentioContext(observer),a=this.#paideia.get(observer);return a?paideiaReport(a,this.#imitation.get(observer),c.tick):[];}
 paideiaReconstruction(observer,model,options){const c=this.#intentioContext(observer),a=this.#paideia.get(observer);return a?paideiaReconstruction(a,this.#imitation.get(observer),c.h,c.tick,model,c.physiology,{...options,...c.policy}):null;}
 paideiaDemonstration(observer,model,realization,subject,options){const c=this.#intentioContext(observer),a=this.#paideia.get(observer);return a?paideiaDemonstration(a,this.#imitation.get(observer),c.h,c.tick,model,realization,subject,c.physiology,{...options,...c.policy}):null;}
 livingTraditions(history,multiplex){requireValue(typeof this.#bridge.biologicalEvents==='function');return livingTraditions(history,multiplex,this.#bridge.biologicalEvents());}
 compositeHypotheses(observer,configuration,options){const c=this.#intentioContext(observer);return compositionHypotheses(c.h,c.tick,configuration,options);}
 hybridDemonstration(observer,creationId,sequence,subject,options){const c=this.#intentioContext(observer),a=this.#cultura.get(observer);return a?hybridDemonstration(a,this.#imitation.get(observer),c.h,c.tick,creationId,sequence,subject,c.physiology,{...options,...c.policy}):null;}
 instrumentaCandidates(observer,configurations,options){const c=this.#intentioContext(observer),a=this.#instrumentLearning.get(observer)??{version:1,observer,rows:[]};return instrumentaCandidates(a,c.h,c.tick,configurations,options);}
 instrumentaProposal(observer,configurations,options){const c=this.#intentioContext(observer),a=this.#instrumentLearning.get(observer)??{version:1,observer,rows:[]};return chooseInstrumenta(a,c.h,c.tick,configurations,c.physiology,{...options,...c.policy});}
 constitutiveObservations(observer){const c=this.#intentioContext(observer),a=this.#instrumentLearning.get(observer);return a?constitutiveObservations(a,c.tick):[];}
 functionalHypotheses(observer,configurations,options){const c=this.#intentioContext(observer),a=this.#instrumentLearning.get(observer)??{version:1,observer,rows:[]};return functionalHypotheses(a,c.h,c.tick,configurations,options);}
 hybridPreferences(observer){const c=this.#intentioContext(observer),a=this.#cultura.get(observer);return a?hybridPreferences(a,this.#imitation.get(observer),this.#exploration.get(observer)??null,c.tick):[];}
 // Host-only. The historical archive is not an input to agent cognition.
 multiplexHistory(previous,history,links=[]){this.capture();requireValue(history.tick===this.publicView().tick);return updateMultiplex(previous,history,links.map(l=>({imitation:this.#imitation.get(l.observer),cultura:this.#cultura.get(l.observer),creationId:l.creationId,sequence:l.sequence})));}
 culturaRealizations(observer){const c=this.#intentioContext(observer),a=this.#cultura.get(observer);return a?culturaRealizations(a,this.#imitation.get(observer),c.tick):[];}
 confluenceCandidates(observer,options){const c=this.#intentioContext(observer),a=this.#imitation.get(observer);return a?confluenceCandidates(a,c.h,c.tick,options):[];}
 confluenceProposal(observer,options){const c=this.#intentioContext(observer),a=this.#imitation.get(observer);return a?chooseConfluence(a,c.h,c.tick,c.physiology,{...options,...c.policy}):null;}
 optimizeFabricationMethods(observer,context,options){const c=this.#intentioContext(observer);return optimizeMethods(this.#fabricationLearning.get(observer)??null,context,c.tick,options);}
 recordPhysicalFabrication(observer,record){const c=this.#intentioContext(observer);const next=learnPhysicalFabrication(this.#physicalFabrication.get(observer)??null,observer,record,c.tick);this.#physicalFabrication.set(observer,next);return {status:'recorded',id:record.id};}
 physicalFabricationReport(observer){const c=this.#intentioContext(observer),a=this.#physicalFabrication.get(observer);return a?physicalFabricationReport(a,c.tick):[];}
 discoverFabricationMethods(observer,context,options){const c=this.#intentioContext(observer);return methodusReport(this.#fabricationLearning.get(observer)??null,context,c.tick,options);}
 rankFabricationHypotheses(observer,context,hypotheses){const c=this.#intentioContext(observer);return rankFabricationHypotheses(this.#fabricationLearning.get(observer)??null,context,hypotheses,c.tick);}
 traditionDemonstration(observer,sequence,subject,options){const c=this.#intentioContext(observer),a=this.#imitation.get(observer);return a?demonstrationProposal(a,c.h,c.tick,sequence,subject,c.physiology,{...options,...c.policy}):null;}
 traditionReconstruction(observer,model,options){const c=this.#intentioContext(observer),a=this.#imitation.get(observer);return a?traditionReconstruction(a,c.h,c.tick,model,c.physiology,{...options,...c.policy}):null;}
 // Host-only historical archive, not a sensor or cognition input.
 traditionHistory(previous=null,links=[]){this.capture();return updateTraditionHistory(previous,[...this.#imitation.values()],this.publicView().tick,links);}
 imitationModels(observer){this.capture();const h=this.privateHistory(observer);requireValue(h);const a=this.#imitation.get(observer);return a?imitationModels(a,this.publicView().tick):[];}
 imitationCandidates(observer){this.capture();const h=this.privateHistory(observer);requireValue(h);const a=this.#imitation.get(observer);return a?imitationCandidates(a,h,this.publicView().tick):[];}
 imitationProposal(observer,options){const c=this.#intentioContext(observer),a=this.#imitation.get(observer);return a?chooseImitation(a,c.h,c.tick,c.physiology,{...options,...c.policy}):null;}
 imitationComparison(observer,model,realization){this.capture();const a=this.#imitation.get(observer);requireValue(a);return compareImitation(a,this.publicView().tick,model,realization);}
 behavioralPreferences(observer){this.capture();const h=this.privateHistory(observer);requireValue(h);const a=this.#exploration.get(observer);return a?behavioralPreferences(a,this.publicView().tick):[];}
 preferenceCandidates(observer){this.capture();const h=this.privateHistory(observer);requireValue(h);const a=this.#exploration.get(observer);return a?preferenceCandidates(a,h,this.publicView().tick):[];}
 openPreferredActivity(observer,options){const c=this.#intentioContext(observer),a=this.#exploration.get(observer);if(!a)return null;const next=openPreferredActivity(a,c.h,c.tick,c.physiology,{...options,...c.policy});if(next.trial)this.#exploration.set(observer,next.archive);return next.trial?{trial:next.trial,motivation:next.motivation}:null;}
 explorationCandidates(observer){this.capture();const h=this.privateHistory(observer);requireValue(h);const a=this.#exploration.get(observer);return a?explorationCandidates(a,h,this.publicView().tick):[];}
 explorationReport(observer){this.capture();const h=this.privateHistory(observer);requireValue(h);const a=this.#exploration.get(observer);return a?explorationReport(a,this.publicView().tick):[];}
 openExploration(observer,options){const c=this.#intentioContext(observer);if(c.policy.controlled||c.policy.busy||!Number.isFinite(c.physiology.energy)||nativeExperimentalGoal({energy:c.physiology.energy,vita:c.physiology}).deficit>65)return null;const a=this.#exploration.get(observer);if(!a)return null;const next=openExploration(a,c.h,c.tick,options);if(next.trial)this.#exploration.set(observer,next.archive);return next.trial;}
 crossModalAnalogies(observer){this.capture();const h=this.privateHistory(observer);requireValue(h);return crossModalAnalogies(h,this.publicView().tick);}
 activityHypotheses(observer){this.capture();const h=this.privateHistory(observer);requireValue(h);return activityHypotheses(h,this.publicView().tick);}
 activityProposal(observer,options){const c=this.#intentioContext(observer);if(c.policy.controlled||c.policy.busy||!Number.isFinite(c.physiology.energy)||nativeExperimentalGoal({energy:c.physiology.energy,vita:c.physiology}).deficit>65)return null;return chooseActivityHypothesis(c.h,c.tick,options);}
 consensusProposal(observer){const c=this.#intentioContext(observer);return proposeConsensus(c.h,c.tick,c.physiology,c.policy);}
 consensusResponses(observer){const c=this.#intentioContext(observer);return respondConsensus(c.h,c.tick,c.physiology,c.policy);}
 consensusReview(observer,proposal){const c=this.#intentioContext(observer);return reviewConsensus(c.h,proposal,c.tick,c.physiology,c.policy);}
 communityCooperationProposal(observer,frames,{cooperativeLearning=false,relationalLearning=false}={}){
  this.capture();const v=this.publicView(),a=v.individuals.find(x=>x.id===observer),h=this.privateHistory(observer);requireValue(a&&h);
  return proposeCommunityCooperation(h,this.#socialRows(observer),frames,v.tick,a.physiology,{...this.#socialPolicy(observer),cooperativeLearning,relationalLearning,fidesArchive:relationalLearning?this.#fides.get(observer):null});
 }
 // Host-only: all currently observed living humans, including those without FIDES evidence.
 communityHistory(previous=null){this.capture();const v=this.publicView();return updateCommunityHistory(previous,v.individuals.map(a=>this.#fides.get(a.id)??{version:1,observer:a.id,rows:[]}),v.tick);}
 cooperationResponses(observer,{cooperativeLearning=false}={}){
  this.capture();const view=this.publicView(),a=view.individuals.find(x=>x.id===observer),h=this.privateHistory(observer);requireValue(a&&h);
  return respondCooperation(h,this.#socialRows(observer),view.tick,a.physiology,{...this.#socialPolicy(observer),cooperativeLearning});
 }
 // INTENTIO is an optional local decision channel. The host must transport its proposals.
 #intentioContext(observer){this.capture();const v=this.publicView(),a=v.individuals.find(x=>x.id===observer),h=this.privateHistory(observer);requireValue(a&&h);return {h,tick:v.tick,physiology:a.physiology,policy:this.#socialPolicy(observer),episodes:g=>this.#invention(observer,g)?.snapshot().rows??[]};}
 intentioProposal(observer,frames){const c=this.#intentioContext(observer);return proposeIntentio(c.h,c.episodes,frames,c.tick,c.physiology,c.policy);}
 intentioResponses(observer,frames){const c=this.#intentioContext(observer);return respondIntentio(c.h,c.episodes,frames,c.tick,c.physiology,c.policy);}
 intentioReview(observer,offer,frames){const c=this.#intentioContext(observer),o=normalizeIntentio(offer),active=[...(this.#agencies.get(observer)?.values()??[])].map(a=>a.snapshot().plan).filter(Boolean);const own=active.length===1&&active[0].origin==='actio'&&active[0].evidence[0]===o.id;return reviewIntentio(c.h,o,frames,c.tick,c.physiology,{...c.policy,busy:c.policy.busy&&!own});}
 // Exact contribution: host must call only for its active, perceived INTENTIO offer.
 // Generic agenda rounds must not compete with this opt-in contribution.
 actioContribution(observer,raw,frames){
  const o=normalizeIntentio(raw),c=this.#intentioContext(observer),key=objectiveKey(observer,o.objective),books=this.#agencies.get(observer)??new Map();
  const active=[...books].filter(([,a])=>a.snapshot().plan!==null);
  const own=active.length===1&&active[0][0]===key&&active[0][1].snapshot().plan?.origin==='actio'&&active[0][1].snapshot().plan.evidence[0]===o.id;
  const d=actioIntent(c.h,c.episodes(o.objective),o,frames,c.tick,c.physiology,{...c.policy,busy:active.length>0&&!own});
  if(d.status!=='ready')return d;
  if(!books.has(key)&&books.size>=16)return {status:'agenda-capacity'};
  const a=books.get(key)??new MaterialAgency(observer,o.objective,books.size+1);
  const r=a.decideContribution({tick:c.tick,offerTick:o.tick,offerId:o.id,physiology:c.physiology,context:d.context,contribution:d.action});
  books.set(key,a);this.#agencies.set(observer,books);return {...r,objective:o.objective,evidence:d.evidence,...(d.structural?{structural:d.structural}:{})};
 }
 // FABRICATIO: one agenda owner per actor, opt-in. The host supplies the
 // current transport snapshot, not an instruction to manufacture.
 #fabricatioOffers(agreements){
  requireValue(Array.isArray(agreements)&&agreements.length<=4096);
  const owners=new Map(),live=new Set(this.publicView().individuals.map(a=>a.id));
  for(const entry of agreements){
   if(!['active','suspended'].includes(entry.status))continue;
   const o=normalizeIntentio(entry.offer);
   requireValue(o.tick+2<=this.publicView().tick&&this.publicView().tick<=o.tick+9);
   if(!live.has(o.requester)||!live.has(o.recipient))continue;
   for(const id of [o.requester,o.recipient]){requireValue(!owners.has(id));owners.set(id,{offer:o,status:entry.status});}
  }
  return owners;
 }
 #fabricatioPending(observer){
  return [...(this.#agencies.get(observer)?.values()??[])].map(a=>a.snapshot()).filter(a=>a.plan!==null);
 }
 fabricatioRound(readLocal,agreements){
  requireValue(typeof readLocal==='function');this.capture();const v=this.publicView(),owners=this.#fabricatioOffers(agreements),frames=new Map(),collective=[];
  const local=id=>{if(!frames.has(id)){const f=readLocal({observer:id,tick:v.tick});requireValue(f===null||Array.isArray(f));frames.set(id,f);}return frames.get(id);};
  const generic=this.sapientRound(({observer})=>{
   const plans=this.#fabricatioPending(observer),entry=owners.get(observer);
   // Do not replace an in-flight individual plan or repurpose an orphaned
   // collective transaction. It remains subject to normal settlement.
   if(plans.some(p=>p.plan.origin==='actio'))return null;
   if(entry&&!plans.length)return null;
   return local(observer);
  });
  const individual=new Set(generic.decisions.map(d=>d.observer));
  for(const a of v.individuals){
   const id=a.id,entry=owners.get(id),plans=this.#fabricatioPending(id);
   if(individual.has(id))continue;
   if(plans.some(p=>p.plan.origin!=='actio'))continue;
   if(!entry){if(plans.some(p=>p.plan.origin==='actio'))collective.push({observer:id,status:'reconcile-only',agenda:'collective'});continue;}
   if(entry.status==='suspended'){collective.push({observer:id,status:'suspended',agenda:'collective',offerId:entry.offer.id});continue;}
   const d=this.actioContribution(id,entry.offer,local(id)??[]);
   collective.push({...d,observer:id,agenda:'collective',offerId:entry.offer.id});
  }
  return {tick:v.tick,decisions:[...generic.decisions.map(d=>({...d,agendaOwner:'individual'})),...collective.map(d=>({...d,agendaOwner:'collective'}))]};
 }
 advanceFabricatio(readLocal,agreements,{excludedRoutes=[]}={}){
  requireValue(typeof readLocal==='function'&&Array.isArray(excludedRoutes)&&excludedRoutes.length<=4096&&excludedRoutes.every(id=>typeof id==='string'));this.capture();const v=this.publicView(),owners=this.#fabricatioOffers(agreements),routes=[],excluded=new Set(excludedRoutes);
  requireValue([...owners.keys()].every(id=>!excluded.has(id)));
  // Re-evaluate the exact offer and current private observations immediately
  // before the native tick. No persisted route or arbitrary target injection.
  if(this.#bridge.observe().biology?.natura)for(const [observer,entry] of owners){
   if(entry.status!=='active'||this.#fabricatioPending(observer).length)continue;
   const c=this.#intentioContext(observer),d=actioIntent(c.h,c.episodes(entry.offer.objective),entry.offer,readLocal({observer,tick:v.tick})??[],v.tick,c.physiology,c.policy);
   const a=this.#agencies.get(observer)?.get(objectiveKey(observer,entry.offer.objective))?.snapshot();
   if((a?.lastContributionTick??-1)>=entry.offer.tick)continue;
   if(d.status==='navigation-needed')routes.push(d.route);
  }
  return this.#stepExperimental({metacognitive:true,abstractive:true,strategic:true,predictive:true,materialNavigation:true},routes,excluded);
 }
 // A local geometric candidate is not a social agreement or a motor permission.
 artifexHypothesis(observer,goal){const c=this.#intentioContext(observer);return artifexHypothesis(c.h,goal,c.tick,c.physiology,c.policy);}
 // Private bounded search and trial comparison; no motor permission or shared book.
 configuratioCandidates(observer){const c=this.#intentioContext(observer);return discoverConfigurations(c.h,c.tick,c.physiology,c.policy);}
 configuratioTrials(observer){const c=this.#intentioContext(observer);return compareConfigurations(c.h,c.tick);}
 configuratioProposal(observer){const c=this.#intentioContext(observer);return proposeConfiguration(c.h,c.tick,c.physiology,c.policy);}
 configuratioResponses(observer){const c=this.#intentioContext(observer);return respondConfiguration(c.h,c.tick,c.physiology,c.policy);}
 configuratioReview(observer,offer){const c=this.#intentioContext(observer);return reviewConfiguration(c.h,offer,c.tick,c.physiology,c.policy);}
 // Reports describe only this individual's own practice and identified witnesses.
 materialPractice(observer){this.#sync(this.publicView());const books=this.#inventions.get(observer);return summarizePractice(books?[...books.values()].flatMap(b=>b.snapshot().rows):[]);}
 materialTradition(observer,objective){
  const view=this.publicView(),a=view.individuals.find(x=>x.id===observer),book=this.#invention(observer,objective);if(!a||!book)return [];
  const rows=book.snapshot().rows,known=book.knowledge(),key=x=>JSON.stringify(x);
  return rows.filter(r=>r.mode==='witness'&&r.teacher&&r.result==='positive').map(r=>({teacher:r.teacher,vertical:a.parents.includes(r.teacher),tick:r.tick,action:structuredClone(r.action),status:known.find(k=>key(k.action)===key(r.action))?.status??'insufficient'}));
 }
 closeUnobservedMaterial(observer,objective,sequence){return this.#agency(observer,objective).closeUnobserved(sequence,this.publicView().tick);}
 advanceSapience(){return this.stepExperimental({metacognitive:true,abstractive:true,strategic:true,predictive:true,materialNavigation:true});}
 advanceIntelligence(){return this.stepExperimental({metacognitive:true,abstractive:true,strategic:true,predictive:true});}
 pendingMaterialAgencies(){this.#sync(this.publicView());return [...this.#agencies].flatMap(([observer,books])=>[...books.values()].map(a=>a.snapshot()).filter(a=>a.pending!==null).map(a=>({observer,objective:a.objective,intent:a.pending})));}
 discardUndispatchedMaterial(observer,objective,sequence){return this.#agency(observer,objective).discardUndispatched(sequence,this.publicView().tick);}
 materialPending(observer,objective){return this.#agency(observer,objective).snapshot().pending;}
 // Second sensory channel at the same native tick, for a selected material gesture only.
 // The sensor returns local measurements, not a result or a receipt. IDs are generated here.
 captureMaterialObservation(observer,objective,sequence,phase,sensor){
  requireValue(typeof sensor==='function'&&['action','outcome'].includes(phase));const p=this.materialPending(observer,objective),tick=this.publicView().tick;
  requireValue(p?.kind==='material'&&p.sequence===sequence&&this.#captured===tick&&tick>=p.tick);
  const old=this.#memories.get(observer);requireValue(old);
  const h=old.snapshot(),eventId=p.subject+':'+phase,prior=h.rows.find(r=>r.id===eventId);
  if(prior)return structuredClone(prior);
  if(phase==='action')requireValue(p.dispatch==='proposed');
  else{const before=h.rows.find(r=>r.id===p.subject+':action');requireValue(p.dispatch==='confirmed'&&before&&before.tick<tick);}
  const signals=sensor({observer,tick,subject:p.subject,action:structuredClone(p.action),phase});
  if(signals===null)return null;
  const m=EventMemory.restore(h,()=>true);m.ingest({id:eventId,observer,subject:p.subject,kind:'self-'+phase+':'+p.action.operation,tick,signals});
  this.#memories.set(observer,m);return m.snapshot().rows.at(-1);
 }
 materialDispatch(observer,objective,sequence,status){return this.#agency(observer,objective).dispatch(sequence,status,this.publicView().tick);}
 materialOutcome(observer,objective,binding){const a=this.#agency(observer,objective),h=this.privateHistory(observer);return a.settle(h,binding,this.publicView().tick,()=>this.learnInvention(observer,objective,binding));}
 belief(observer,{subject,name,unit,eventIds,assumeIndependentStationary}={}){
  requireValue(assumeIndependentStationary===true&&Array.isArray(eventIds)&&eventIds.length>0&&new Set(eventIds).size===eventIds.length);
  const h=this.privateHistory(observer);requireValue(h);
  const rows=eventIds.map(id=>{const r=h.rows.find(x=>x.id===id&&x.subject===subject),s=r?.signals.find(x=>x.name===name&&x.unit===unit);requireValue(s);return {id,value:s.value,sigma:s.sigma};});
  return fuseIndependent(rows);
 }
 checkpoint(){const view=this.publicView();this.#sync(view);return {version:1,limit:this.#limit,tick:view.tick,capturedTick:this.#captured,bridge:this.#bridge.checkpoint(),histories:[...this.#memories.values()].map(m=>m.snapshot()),...(this.#institutionMemory.size?{institutionMemory:structuredClone([...this.#institutionMemory.values()])}:{}),...(this.#adaptations.size?{adaptations:structuredClone([...this.#adaptations.values()])}:{}),...(this.#manipulationLearning.size?{manipulationLearning:structuredClone([...this.#manipulationLearning.values()])}:{}),...(this.#disciplina.size?{disciplina:structuredClone([...this.#disciplina.values()])}:{}),...(this.#proprioception.size?{proprioception:structuredClone([...this.#proprioception.values()])}:{}),...(this.#motionLearning.size?{motionLearning:structuredClone([...this.#motionLearning.values()])}:{}),...(this.#paideia.size?{paideia:structuredClone([...this.#paideia.values()])}:{}),...(this.#synergia.size?{synergia:structuredClone([...this.#synergia.values()])}:{}),...(this.#instrumentLearning.size?{instrumentLearning:structuredClone([...this.#instrumentLearning.values()])}:{}),...(this.#cultura.size?{cultura:structuredClone([...this.#cultura.values()])}:{}),...(this.#physicalFabrication.size?{physicalFabrication:structuredClone([...this.#physicalFabrication.values()])}:{}),...(this.#fabricationLearning.size?{fabricationLearning:structuredClone([...this.#fabricationLearning.values()])}:{}),...(this.#creations.size?{creations:structuredClone([...this.#creations.values()])}:{}),...(this.#imitation.size?{imitation:structuredClone([...this.#imitation.values()])}:{}),...(this.#exploration.size?{exploration:structuredClone([...this.#exploration.values()])}:{}),...(this.#fides.size?{fides:structuredClone([...this.#fides.values()])}:{}),...(this.#agencies.size?{agencies:[...this.#agencies.values()].flatMap(books=>[...books.values()].map(m=>m.snapshot()))}:{}),...(this.#inventions.size?{inventions:[...this.#inventions.values()].flatMap(books=>[...books.values()].map(m=>m.snapshot()))}:{}),...(this.#concepts.size?{concepts:[...this.#concepts].flatMap(([,books])=>[...books.values()].map(m=>m.snapshot()))}:{}),...(this.#forecasts.size?{forecasts:[...this.#forecasts].map(([observer,rows])=>({observer,rows:structuredClone(rows)}))}:{})};}
 static restore(s,restoreBridge,sensor){
  requireValue(s?.version===1&&typeof restoreBridge==='function'&&Array.isArray(s.histories));
  const b=restoreBridge(s.bridge),session=new PerceptioSession(b,sensor,{limit:s.limit}),view=session.publicView();
  requireValue(s.tick===view.tick&&(s.capturedTick===null||Number.isSafeInteger(s.capturedTick)&&s.capturedTick>=0&&s.capturedTick<=s.tick));
  const live=new Set(view.individuals.map(a=>a.id));
  for(const h of s.histories){requireValue(live.has(h?.observer)&&!session.#memories.has(h.observer)&&h.limit===s.limit&&s.capturedTick!==null&&h.rows?.every(r=>r.tick<=s.capturedTick||(r.tick===s.capturedTick+1&&r.tick<=s.tick&&r.subject==='native-vital:'+s.capturedTick&&r.id===r.subject+':outcome'&&/^self-outcome:(forage|explore|experiment|rest)$/.test(r.kind))));session.#memories.set(h.observer,EventMemory.restore(h,()=>true));}
  if(s.forecasts!==undefined){requireValue(Array.isArray(s.forecasts)&&s.forecasts.length<=live.size);for(const f of s.forecasts){requireValue(live.has(f?.observer)&&!session.#forecasts.has(f.observer)&&Array.isArray(f.rows)&&f.rows.length>0);session.#forecasts.set(f.observer,validateForecastTrials(f.rows,s.limit,s.tick));}}
  if(s.concepts!==undefined){requireValue(Array.isArray(s.concepts)&&s.concepts.length<=16*live.size);for(const raw of s.concepts){requireValue(live.has(raw?.observer)&&session.#memories.has(raw.observer)&&raw.limit===256&&raw.rows?.every(r=>r.tick<=s.tick));const m=ConceptMemory.restore(raw),key=JSON.stringify(m.snapshot().goal),books=session.#concepts.get(raw.observer)??new Map();requireValue(!books.has(key)&&books.size<16);books.set(key,m);session.#concepts.set(raw.observer,books);}}
  if(s.inventions!==undefined){requireValue(Array.isArray(s.inventions)&&s.inventions.length<=16*live.size);for(const raw of s.inventions){requireValue(live.has(raw?.observer)&&session.#memories.has(raw.observer)&&raw.limit===128&&raw.rows?.every(r=>r.tick<=s.tick));const m=InventionLab.restore(raw),key=JSON.stringify(m.snapshot().objective),books=session.#inventions.get(raw.observer)??new Map();requireValue(!books.has(key)&&books.size<16);books.set(key,m);session.#inventions.set(raw.observer,books);}}
  if(s.agencies!==undefined){requireValue(Array.isArray(s.agencies)&&s.agencies.length<=16*live.size);for(const raw of s.agencies){requireValue(live.has(raw?.observer)&&session.#memories.has(raw.observer)&&raw.tick<=s.tick);const a=MaterialAgency.restore(raw),key=JSON.stringify(a.snapshot().objective),books=session.#agencies.get(raw.observer)??new Map();requireValue(!books.has(key)&&books.size<16&&raw.slot===books.size+1&&(raw.plan===null||[...books.values()].every(b=>b.snapshot().plan===null)));books.set(key,a);session.#agencies.set(raw.observer,books);}}
  if(s.fides!==undefined){requireValue(Array.isArray(s.fides)&&s.fides.length<=live.size&&s.capturedTick!==null);for(const a of s.fides){requireValue(live.has(a?.observer)&&session.#memories.has(a.observer)&&!session.#fides.has(a.observer));assertFides(a,a.observer,s.capturedTick);const h=session.#memories.get(a.observer).snapshot();requireValue(h.rows.filter(isFidesEvent).every(r=>a.rows.some(x=>JSON.stringify(x)===JSON.stringify(r))));session.#fides.set(a.observer,structuredClone(a));}}
  for(const [observer,m] of session.#memories)requireValue(!m.snapshot().rows.some(isFidesEvent)||session.#fides.has(observer));
  if(s.exploration!==undefined){requireValue(Array.isArray(s.exploration)&&s.exploration.length<=live.size&&s.capturedTick!==null);for(const a of s.exploration){requireValue(live.has(a?.observer)&&session.#memories.has(a.observer)&&!session.#exploration.has(a.observer));assertExploration(a,a.observer,s.capturedTick);const h=session.#memories.get(a.observer).snapshot();requireValue(h.rows.filter(isExplorationEvent).every(r=>[...a.patterns,...a.trials.flatMap(t=>[t.outcome,t.appraisal]).filter(Boolean)].some(x=>JSON.stringify(x)===JSON.stringify(r))));session.#exploration.set(a.observer,structuredClone(a));}}
  if(s.imitation!==undefined){requireValue(Array.isArray(s.imitation)&&s.imitation.length<=live.size&&s.capturedTick!==null);for(const a of s.imitation){requireValue(live.has(a?.observer)&&session.#memories.has(a.observer)&&!session.#imitation.has(a.observer));assertImitation(a,a.observer,s.capturedTick);const h=session.#memories.get(a.observer).snapshot();requireValue(h.rows.filter(isImitationEvent).every(r=>a.rows.some(x=>JSON.stringify(x)===JSON.stringify(r))));session.#imitation.set(a.observer,structuredClone(a));}}
  for(const [observer,m] of session.#memories)requireValue(!m.snapshot().rows.some(isImitationEvent)||session.#imitation.has(observer));
  if(s.creations!==undefined){requireValue(Array.isArray(s.creations)&&s.creations.length<=live.size&&s.capturedTick!==null);for(const a of s.creations){requireValue(live.has(a?.observer)&&session.#imitation.has(a.observer)&&!session.#creations.has(a.observer));assertCreations(a,session.#imitation.get(a.observer),s.capturedTick);session.#creations.set(a.observer,structuredClone(a));}}
  if(s.fabricationLearning!==undefined){requireValue(Array.isArray(s.fabricationLearning)&&s.fabricationLearning.length<=live.size&&s.capturedTick!==null);for(const a of s.fabricationLearning){requireValue(live.has(a?.observer)&&session.#memories.has(a.observer)&&!session.#fabricationLearning.has(a.observer));assertFabricationLearning(a,a.observer,s.capturedTick);session.#fabricationLearning.set(a.observer,structuredClone(a));}}
  if(s.physicalFabrication!==undefined){requireValue(Array.isArray(s.physicalFabrication)&&s.physicalFabrication.length<=live.size&&s.capturedTick!==null);for(const a of s.physicalFabrication){requireValue(live.has(a?.observer)&&session.#memories.has(a.observer)&&!session.#physicalFabrication.has(a.observer));assertPhysicalFabrication(a,a.observer,s.capturedTick);session.#physicalFabrication.set(a.observer,structuredClone(a));}}
  if(s.instrumentLearning!==undefined){requireValue(Array.isArray(s.instrumentLearning)&&s.instrumentLearning.length<=live.size&&s.capturedTick!==null);for(const a of s.instrumentLearning){requireValue(live.has(a?.observer)&&session.#memories.has(a.observer)&&!session.#instrumentLearning.has(a.observer));assertInstrumentLearning(a,a.observer,s.capturedTick);session.#instrumentLearning.set(a.observer,structuredClone(a));}}
  if(s.cultura!==undefined){requireValue(Array.isArray(s.cultura)&&s.cultura.length<=live.size&&s.capturedTick!==null);for(const a of s.cultura){requireValue(live.has(a?.observer)&&session.#imitation.has(a.observer)&&!session.#cultura.has(a.observer));assertCultura(a,session.#imitation.get(a.observer),s.capturedTick);session.#cultura.set(a.observer,structuredClone(a));}}
  if(s.paideia!==undefined){requireValue(Array.isArray(s.paideia)&&s.paideia.length<=live.size&&s.capturedTick!==null);for(const a of s.paideia){requireValue(live.has(a?.observer)&&session.#imitation.has(a.observer)&&!session.#paideia.has(a.observer));assertPaideia(a,session.#imitation.get(a.observer),s.capturedTick);session.#paideia.set(a.observer,structuredClone(a));}}
  if(s.synergia!==undefined){requireValue(Array.isArray(s.synergia)&&s.synergia.length<=live.size&&s.capturedTick!==null);for(const a of s.synergia){requireValue(live.has(a?.observer)&&session.#memories.has(a.observer)&&!session.#synergia.has(a.observer));assertSynergia(a,a.observer,s.capturedTick);session.#synergia.set(a.observer,structuredClone(a));}}
  if(s.motionLearning!==undefined){requireValue(Array.isArray(s.motionLearning)&&s.motionLearning.length<=live.size&&s.capturedTick!==null);for(const a of s.motionLearning){requireValue(live.has(a?.observer)&&session.#memories.has(a.observer)&&!session.#motionLearning.has(a.observer));assertMotionLearning(a,a.observer,s.capturedTick);session.#motionLearning.set(a.observer,structuredClone(a));}}
  if(s.disciplina!==undefined){requireValue(Array.isArray(s.disciplina)&&s.disciplina.length<=live.size&&s.capturedTick!==null);for(const a of s.disciplina){requireValue(live.has(a?.observer)&&session.#imitation.has(a.observer)&&!session.#disciplina.has(a.observer));assertDisciplina(a,session.#imitation.get(a.observer),s.capturedTick);session.#disciplina.set(a.observer,structuredClone(a));}}
  if(s.proprioception!==undefined){requireValue(Array.isArray(s.proprioception)&&s.proprioception.length<=live.size&&s.capturedTick!==null);for(const a of s.proprioception){requireValue(live.has(a?.observer)&&session.#memories.has(a.observer)&&!session.#proprioception.has(a.observer));assertProprioception(a,a.observer,s.capturedTick);session.#proprioception.set(a.observer,structuredClone(a));}}
  if(s.manipulationLearning!==undefined){requireValue(Array.isArray(s.manipulationLearning)&&s.manipulationLearning.length<=live.size&&s.capturedTick!==null);for(const a of s.manipulationLearning){requireValue(live.has(a?.observer)&&session.#memories.has(a.observer)&&!session.#manipulationLearning.has(a.observer));assertManipulationLearning(a,a.observer,s.capturedTick);session.#manipulationLearning.set(a.observer,structuredClone(a));}}
  if(s.adaptations!==undefined){requireValue(Array.isArray(s.adaptations)&&s.adaptations.length<=live.size&&s.capturedTick!==null);for(const a of s.adaptations){requireValue(live.has(a?.observer)&&session.#synergia.has(a.observer)&&!session.#adaptations.has(a.observer));assertAdaptations(a,session.#synergia.get(a.observer),s.capturedTick);session.#adaptations.set(a.observer,structuredClone(a));}}
  if(s.institutionMemory!==undefined){requireValue(Array.isArray(s.institutionMemory)&&s.institutionMemory.length<=live.size&&s.capturedTick!==null);for(const a of s.institutionMemory){requireValue(live.has(a?.observer)&&session.#memories.has(a.observer)&&!session.#institutionMemory.has(a.observer));assertInstitutionMemory(a,a.observer,s.capturedTick);session.#institutionMemory.set(a.observer,structuredClone(a));}}
  session.#captured=s.capturedTick;return session;
 }
}

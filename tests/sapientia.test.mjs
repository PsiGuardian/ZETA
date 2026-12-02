import test from 'node:test';import assert from 'node:assert/strict';
import {chooseAgenda,summarizePractice,routeEvidence,localRouteRequest,materialRoutePlan} from '../src/sapientia.mjs';
import {MaterialAgency,chooseMaterialPlan} from '../src/intelligentia.mjs';
import {InventionLab} from '../src/inventio.mjs';
import {EventMemory} from '../src/perceptio-events.mjs';
import {ZetaGameBridge} from '../src/game-bridge.js';
import {PerceptioSession} from '../src/perceptio-session.mjs';
const goal={metric:'mass',unit:'g'},a={operation:'move',from:'soil',to:'cache',amount:10,unit:'g'};
const frame=(objective=goal,value=0,capacity=100)=>({objective,context:{operations:['move'],sites:[{id:'soil',reachable:true,value:100,sigma:0,destination:false},{id:'cache',reachable:true,value,sigma:0,destination:true,capacity}]}});
test('dimensionless measured objectives rank without an assigned target, retain active projects, suspend absent context',()=>{const f=frame(),other=frame({metric:'water',unit:'ml'},500,1000);let r=chooseAgenda('w:human:1',[other,f]);assert.equal(r.frame.objective.metric,'mass');assert.equal(r.urgency,1);const activeKey=r.key;r=chooseAgenda('w:human:1',[other,frame(goal,100)],{activeKey});assert.equal(r.status,'continue');assert.equal(r.frame.objective.metric,'mass');assert.equal(chooseAgenda('w:human:1',[other],{activeKey}).status,'suspended');assert.equal(chooseAgenda('w:human:1',[frame(goal,100)]).status,'no-measured-goal');});
test('confirmed unobserved effect expires without learning, uncertain transaction stays unresolved',()=>{const g=new MaterialAgency('w:human:1',goal),input=tick=>({tick,physiology:{energy:90},context:frame().context,proposals:[{steps:[a],origin:'probe',evidence:['aff']}],knowledge:[]}),p=g.decide(input(1)).intent;g.dispatch(p.sequence,'uncertain',1);assert.throws(()=>g.closeUnobserved(p.sequence,40));g.dispatch(p.sequence,'confirmed',40);assert.deepEqual(g.closeUnobserved(p.sequence,41),{status:'unobserved',learned:false});assert.equal(g.snapshot().pending,null);assert.equal(g.decide(input(42)).status,'explore');});
function event(observer,tick,phase,teacher,subject='local:lesson',mode='witness'){return {id:subject+':'+phase,observer,subject,kind:mode+'-'+phase+':move',tick,signals:[{name:'mass',unit:'g',value:phase==='action'?0:10,sigma:0},{name:'amount',unit:'g',value:10,sigma:0},...(teacher===null?[]:[{name:'performer-id',unit:'native-id',value:teacher,sigma:0}]) ]};}
test('identified witness provenance is independent of personal success, inconsistent identity is refused',()=>{const observer='w:human:2',m=new EventMemory(observer,()=>true),l=new InventionLab(observer,goal);m.ingest(event(observer,0,'action',1));m.ingest(event(observer,1,'outcome',1));const binding={action:a,actionId:'local:lesson:action',outcomeId:'local:lesson:outcome'};l.learn(m.snapshot(),binding);assert.equal(l.knowledge()[0].status,'witnessed-hypothesis');assert.equal(l.snapshot().rows[0].teacher,'w:human:1');assert.equal(summarizePractice(l.snapshot().rows)[0].personalSuccesses,0);assert.deepEqual(InventionLab.restore(l.snapshot()).snapshot(),l.snapshot());const wrong=new EventMemory(observer,()=>true);wrong.ingest(event(observer,0,'action',1));wrong.ingest(event(observer,1,'outcome',3));assert.throws(()=>l.learn(wrong.snapshot(),binding));});
test('real newborn learns through a parental observation, never from birth; provenance survives restore',()=>{const config={biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048},bridge=new ZetaGameBridge({worldId:'w',config});let child=null,parent=null,start=-1;const sensor=({observer,tick})=>observer===child&&[start,start+1].includes(tick)?[event(observer,tick,tick===start?'action':'outcome',parent)]:[];const s=new PerceptioSession(bridge,sensor);for(let n=0;n<299&&!child;n++){s.step(1);const view=s.publicView(),live=new Set(view.individuals.map(x=>x.id)),a=view.individuals.find(x=>x.born===view.tick&&x.parents.some(p=>live.has(p)));if(a){child=a.id;parent=Number(a.parents.find(p=>live.has(p)).split(':').at(-1));start=view.tick;}}assert.ok(child);assert.deepEqual(s.inventionKnowledge(child,goal),[]);s.capture();s.step(1);s.capture();s.learnDemonstration(child,goal,{action:a,actionId:'local:lesson:action',outcomeId:'local:lesson:outcome'});const r=s.materialTradition(child,goal);assert.equal(r.length,1);assert.equal(r[0].vertical,true);assert.equal(r[0].status,'witnessed-hypothesis');assert.equal(s.materialPractice(child)[0].personalSuccesses,0);const saved=s.checkpoint(),restored=PerceptioSession.restore(saved,x=>ZetaGameBridge.restore(x),sensor);assert.deepEqual(restored.materialTradition(child,goal),r);assert.deepEqual(restored.checkpoint(),saved);});
test('population agenda replays with locally admitted affordances, no shared knowledge',()=>{const observer='w:human:1',sensor=({observer:id,tick})=>id===observer?[{id:'aff:'+tick,observer:id,subject:'soil',kind:'affordance:move',tick,signals:[{name:'available-amount',unit:'g',value:40,sigma:0}]}]:[],s=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:{biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048}}),sensor);const local=()=>[frame()];const r=s.sapientRound(local);assert.equal(r.decisions.length,24);assert.equal(r.decisions.find(x=>x.observer==='w:human:2').status,'explore');assert.equal(r.decisions.find(x=>x.observer===observer).objective.metric,'mass');const saved=s.checkpoint(),b=PerceptioSession.restore(saved,x=>ZetaGameBridge.restore(x),sensor);assert.deepEqual(b.sapientRound(local),s.sapientRound(local));assert.deepEqual(b.checkpoint(),s.checkpoint());});

test('native material route requires current measured coordinates and respects survival/inquiry priorities',()=>{const p={kind:'navigate',dispatch:'proposed',observer:'w:human:1',target:'soil',subject:'agency:1:1'},m=new EventMemory(p.observer,()=>true);m.ingest({id:'location',observer:p.observer,subject:p.target,kind:'site-position:natura-world',tick:1,signals:[{name:'x',unit:'m',value:10,sigma:0},{name:'z',unit:'m',value:20,sigma:0}]});const r=localRouteRequest(m.snapshot(),p,1);assert.deepEqual(routeEvidence(m.snapshot(),r,1),{x:10,z:20});assert.equal(localRouteRequest(m.snapshot(),p,2),null);const agent={age:30,energy:90,natura:{activity:'explore'},vita:{hydration:90,satiety:90,rest:90,physiology:{hygiene:90}}},base={action:'explore',target:0,site:null},route={...r,position:{x:10,z:20}},grid={width:3,height:3},physical={cellAt:()=>2};assert.equal(materialRoutePlan(agent,base,route,grid,physical).target,2);assert.equal(materialRoutePlan({...agent,energy:10},base,route,grid,physical),base);const investigation={...base,investigation:true};assert.equal(materialRoutePlan(agent,investigation,route,grid,physical),investigation);assert.equal(materialRoutePlan(agent,base,route,grid,physical,{blocked:true}),base);});

// The social models are the existing native LINGUA/INSTITUTION/TRADITIO modules.
test('SAPIENTIA multi-population campaign: native conventions, demographic continuity and checkpoint replay',()=>{
 const reports=[];
 for(const seed of [27,91,197]){
  const config={biology:'vita-v1',echo:'echo-v5',seed,width:3,height:3,initialPopulation:40,maxPopulation:80,maxTicks:1024};
  const b=new ZetaGameBridge({worldId:'campaign:'+seed,config});b.enableLingua({policy:'active'});b.enableInstitution({policy:'active'});
  const s=new PerceptioSession(b,()=>[],{limit:32});
  for(let i=0;i<120;i++)s.advanceSapience();
  const saved=s.checkpoint(),restored=PerceptioSession.restore(saved,x=>ZetaGameBridge.restore(x),()=>[]);
  for(let i=0;i<80;i++){s.advanceSapience();restored.advanceSapience();}
  assert.deepEqual(restored.checkpoint(),s.checkpoint());
  const e=ZetaGameBridge.restore(s.checkpoint().bridge),lingua=e.linguaReport(),institution=e.institutionReport();
  assert.equal(lingua.tick,200);assert.equal(institution.tick,200);
  assert.ok(lingua.totals.rounds>0);assert.ok(institution.totals.attempts>0);
  assert.ok(lingua.totals.correct<=lingua.totals.rounds);
  const native=e.observe();assert.equal(native.tick,200);
  const row={seed,tick:native.tick,population:native.agents.length,signaling:lingua.totals.rounds,recognized:lingua.totals.correct,gifts:institution.totals.gifts,formed:institution.totals.formed};
  reports.push(row);console.log('SAPIENTIA_CAMPAIGN '+JSON.stringify(row));
  assert.ok(s.publicView().individuals.every(a=>a.id.startsWith('campaign:'+seed+':human:')));
 }
 assert.ok(new Set(reports.map(r=>JSON.stringify([r.population,r.signaling,r.gifts,r.formed]))).size>1);
});

test('measured capacity prioritizes fractional deficit, excludes full sites and revises an unexecuted agenda',()=>{const context={operations:['move'],sites:[{id:'soil',reachable:true,value:1000,sigma:0,destination:false},{id:'small',reachable:true,value:5,sigma:0,destination:true,capacity:5},{id:'large',reachable:true,value:100,sigma:0,destination:true,capacity:1000}]},proposals=['small','large'].map(to=>({steps:[{...a,to}],origin:'probe',evidence:['aff']}));assert.equal(chooseMaterialPlan({objective:goal,context,proposals,knowledge:[]}).steps[0].to,'large');const g=new MaterialAgency('w:human:1',goal),input=tick=>({tick,physiology:{energy:90},context,proposals,knowledge:[]}),p=g.decide(input(1)).intent;assert.throws(()=>g.discardUndispatched(p.sequence,1));assert.deepEqual(g.discardUndispatched(p.sequence,2),{status:'expired-undispatched',learned:false});assert.equal(g.decide(input(3)).status,'explore');const other=new MaterialAgency('w:human:1',goal),q=other.decide(input(1)).intent;other.dispatch(q.sequence,'uncertain',1);assert.throws(()=>other.discardUndispatched(q.sequence,2));});

test('a missing agenda context releases only an idle remainder when an alternative is measured; unresolved gestures stay exclusive',()=>{
 const observer='w:human:1',sensor=()=>[],cfg={biology:'vita-v1',seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:2048};
 const session=new PerceptioSession(new ZetaGameBridge({worldId:'w',config:cfg}),sensor);
 session.step(1);session.capture();
 const context={operations:['move'],sites:[{id:'soil',reachable:true,value:100,sigma:0,destination:false},{id:'cache',reachable:true,value:0,sigma:0,destination:true,capacity:100},{id:'store',reachable:true,value:0,sigma:0,destination:true,capacity:100}]};
 const g=new MaterialAgency(observer,goal),m=new EventMemory(observer,()=>true),p=g.decide({tick:0,physiology:{energy:90},context,proposals:[{steps:[a,{...a,from:'cache',to:'store'}],origin:'composition',evidence:['local']}],knowledge:[]}).intent;
 g.dispatch(p.sequence,'confirmed',0);
 const waiting=session.checkpoint();waiting.agencies=[g.snapshot()];
 const other=frame({metric:'water',unit:'ml'},0,100),local=({observer:id})=>id===observer?[other]:null;
 const blocked=PerceptioSession.restore(waiting,x=>ZetaGameBridge.restore(x),sensor);
 assert.equal(blocked.sapientRound(local).decisions[0].agenda,'suspended');
 assert.deepEqual(blocked.pendingMaterialAgencies()[0].intent,{...p,dispatch:'confirmed'});
 for(const [phase,tick,value] of [['action',0,0],['outcome',1,10]])m.ingest({id:p.subject+':'+phase,observer,subject:p.subject,kind:'self-'+phase+':move',tick,signals:[{name:'mass',unit:'g',value,sigma:0},{name:'amount',unit:'g',value:10,sigma:0}]});
 g.settle(m.snapshot(),{action:p.action,actionId:p.subject+':action',outcomeId:p.subject+':outcome'},1,()=>{});
 const idle=session.checkpoint();idle.agencies=[g.snapshot()];
 const resumed=PerceptioSession.restore(idle,x=>ZetaGameBridge.restore(x),sensor);
 assert.equal(resumed.sapientRound(()=>null).decisions.length,0);
 assert.equal(resumed.checkpoint().agencies[0].index,1);
 assert.equal(resumed.sapientRound(local).decisions[0].objective.metric,'water');
 assert.equal(resumed.checkpoint().agencies[0].plan,null);
 const replay=PerceptioSession.restore(idle,x=>ZetaGameBridge.restore(x),sensor);
 replay.sapientRound(local);assert.deepEqual(replay.checkpoint(),resumed.checkpoint());
});

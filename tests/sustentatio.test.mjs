import test from 'node:test';import assert from 'node:assert/strict';import {updateSustentatio,assertSustentatio,maintenanceDestination} from '../src/sustentatio.mjs';
const id='w:human:1',ref={id:'water',revision:1},binding={organismId:id,actorId:'a',bodyId:'root',position:{x:0,z:0}};
const current=(tick,passive=false)=>({scope:'w',tick,revision:tick+1,observations:[{version:1,scope:'w',tick,revision:tick+1,organismId:id,actorId:'a',motorPassive:passive,homeostasis:{version:1}}],perennitas:{plans:[{organismId:id,resourceNeeds:[{kind:'liquid',networkId:'n',constituent:ref,deficitG:20},{kind:'energy',reserveDeficitUJ:100}]}]}});
const row=(tick,bodyId,availableG,x)=>({version:1,scope:'w',tick,revision:tick+1,organismId:id,actorId:'a',bodyId,constituent:ref,phase:'liquid',availableG,position:{x,z:0},frame:'natura-world',status:'observed'});
const step=(p,c,r)=>{const s=updateSustentatio(p,c,r,[binding]);assert.equal(assertSustentatio(s,c,[binding]),true);return s;};
test('current observed exact constituent, sufficient stock then distance; never access or ingestion',()=>{
 const c=current(0),rows=[row(0,'near',10,1),row(0,'enough',25,3),row(0,'far',100,5),{...row(0,'wrong',100,0),constituent:{id:'other',revision:1}}],before=structuredClone(rows),s=step(null,c,rows);
 assert.deepEqual(rows,before);const p=s.plans[0].candidates[0];assert.equal(p.source.bodyId,'enough');assert.equal(p.accessConfirmed,false);assert.equal(p.ingestionConfirmed,false);assert.equal(s.plans[0].candidates.length,1);
 assert.deepEqual(maintenanceDestination(s,id,{tick:0,revision:1,selected:'explore'}),{x:3,z:0});for(const opts of [{blocked:true},{selected:'rest'},{revision:2},{tick:1}])assert.equal(maintenanceDestination(s,id,{tick:0,revision:1,selected:'explore',...opts}),null);
 const b=step(s,current(1),[]);assert.equal(b.plans[0].status,'no-current-source');assert.equal(b.tracks[0].frames[0].sightings.length,4);assert.equal(maintenanceDestination(b,id,{tick:1,revision:2,selected:'explore'}),null);
 assert.equal(step(b,current(2,true),[row(2,'enough',50,1)]).plans[0].status,'passive');
});
test('foreign, stale, duplicate and own body sightings fail closed; restore detects altered plan',()=>{
 const c=current(0),r=row(0,'source',25,2);
 for(const rows of [[{...r,organismId:'foreign'}],[{...r,revision:0}],[r,r],[{...r,bodyId:'root'}],[{...r,actorId:'other'}]])assert.throws(()=>step(null,c,rows));
 const s=step(null,c,[r]),bad=structuredClone(s);bad.plans[0].candidates[0].accessConfirmed=true;assert.throws(()=>assertSustentatio(bad,c,[binding]));
});
test('bounded observation memory over 1024 barriers with exact replay',()=>{
 let m=null;for(let i=0;i<1024;i++){const c=current(i),r=[row(i,'source',i%3?20:0,2)],a=step(m,c,r),b=step(m?structuredClone(m):null,c,r);assert.deepEqual(a,b);assert.ok(a.tracks[0].frames.length<=16);m=a;}
});

import test from 'node:test';import assert from 'node:assert/strict';
import {configurationTransform,discoverConfigurations,configurationEffort,compareConfigurations} from '../src/configuratio.mjs';
const observer='w:human:1',tick=3,phys={energy:90,hydration:90,rest:90,satiety:90};
const sig=(name,unit,value)=>({name,unit,value,sigma:0});
const label=(name,value)=>sig(name+':'+value,'label',1);
const xyz=(prefix,unit,v)=>v.map((x,i)=>sig(prefix+'-'+['x','y','z'][i],unit,x));
const row=(id,kind,subject,signals,t=tick)=>({id,kind,subject,observer,tick:t,signals});
test('shortest 3D rotation aligns normals, then translates the rotated surface about observed pivot',()=>{
 const a={point:[1,0,0],normal:[1,0,0]},b={point:[0,2,0],normal:[0,-1,0]};
 const r=configurationTransform(a,b,[0,0,0]);assert.deepEqual(r.axisWorld,[0,0,1]);assert.ok(Math.abs(r.angleRad-Math.PI/2)<1e-12);assert.ok(Math.hypot(r.translationM[0],r.translationM[1]-1,r.translationM[2])<1e-12);
 assert.equal(configurationTransform(a,{point:[2,0,0],normal:[1,0,0]},[0,0,0]),null);
 const p=configurationTransform(a,{point:[2,0,0],normal:[-1,0,0]},[0,0,0]);assert.equal(p.angleRad,0);assert.deepEqual(p.translationM,[1,0,0]);
});
test('enumerates current locally visible faces without selecting hidden targets or ambiguous antiparallel axes',()=>{
 const face=(id,body,p,n)=>row(id,'configuratio-surface',body,[label('face',id),...xyz('point','m',p),...xyz('normal','scalar',n)]);
 const rows=[face('f1','object',[1,0,0],[1,0,0]),face('f2','reference',[0,2,0],[0,-1,0]),face('f3','other',[2,0,0],[1,0,0]),row('pivot','configuratio-pivot','object',xyz('point','m',[0,0,0])),row('grip','artifex-grip-contact','object',[label('manipulator','hand'),...xyz('point','m',[0,0,0]),...xyz('normal','scalar',[0,0,1])])];
 const h={observer,rows};const r=discoverConfigurations(h,tick,phys);assert.equal(r.length,1);assert.equal(r[0].reference,'reference');assert.equal(r[0].movingFace,'f1');
 assert.deepEqual(discoverConfigurations(h,tick+1,phys),[]);assert.deepEqual(discoverConfigurations(h,tick,phys,{controlled:true}),[]);assert.deepEqual(discoverConfigurations({...h,rows:[...rows,rows[0]]},tick,phys),[]);
});
test('feedback is bounded and fails closed on loss, stagnation and regression; no motor side effect',()=>{
 const a={body:'object',reference:'ref',revision:4,gripped:true,translationM:[0,.1,0],axisWorld:[0,0,1],angleRad:.2};
 const b={...a,revision:5,translationM:[0,.05,0],angleRad:.1};const r=configurationEffort(a,b);assert.equal(r.status,'proposed');assert.ok(Math.hypot(...r.forceFraction)<=.05);assert.ok(Math.hypot(...r.torqueFraction)<=.05);
 assert.equal(configurationEffort(a,{...b,gripped:false}).reason,'grip-lost');assert.equal(configurationEffort(a,{...b,translationM:a.translationM,angleRad:a.angleRad}).reason,'no-observed-progress');
 assert.equal(configurationEffort(a,{...b,translationM:[0,.2,0]}).reason,'regression');
 assert.equal(configurationEffort(a,{...b,translationM:[0,0,0],angleRad:0}).reason,'candidate-aligned');assert.throws(()=>configurationEffort(a,{...b,revision:6}));
});
test('private comparative trials keep conditions separate and require paired evidence',()=>{
 const before=(id,c,load)=>row(id+'-b','configuratio-trial-before',id,[label('configuration',c),label('condition','wet'),sig('load','N',load)],1);
 const after=(id,c,load,intact)=>row(id+'-a','configuratio-trial-after',id,[label('configuration',c),label('condition','wet'),sig('load','N',load),sig('intact','boolean',intact),sig('extension','m',.001)],2);
 const rows=[before('x','wide',2),after('x','wide',2,1),before('y','thin',2),after('y','thin',2,0),before('z','wide',4),{...after('z','wide',4,1),observer:'w:human:2'}];
 const r=compareConfigurations({observer,rows},tick);assert.equal(r.length,2);assert.equal(r.find(x=>x.configuration==='wide').intact,true);assert.equal(r.find(x=>x.configuration==='thin').intact,false);assert.deepEqual(compareConfigurations({observer,rows},1),[]);
});

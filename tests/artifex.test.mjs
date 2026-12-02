import test from 'node:test';import assert from 'node:assert/strict';
import {artifexHypothesis} from '../src/artifex.mjs';
const observer='w:human:1',tick=3,phys={energy:90,hydration:90,rest:90,satiety:90},goal={body:'object',reference:'wall'};
const sig=(name,unit,value)=>({name,unit,value,sigma:0});
function row(id,kind,subject,p,n,extra=[]){return {id,kind,subject,tick,observer,signals:[...p.map((x,i)=>sig('point-'+['x','y','z'][i],'m',x)),...n.map((x,i)=>sig('normal-'+['x','y','z'][i],'scalar',x)),...extra]};}
const rows=[row('a','artifex-surface','object',[0,.05,0],[0,1,0]),row('b','artifex-surface','wall',[0,.15,0],[0,-1,0]),row('g','artifex-grip-contact','object',[.05,0,0],[1,0,0],[sig('manipulator:hand','label',1)])];
const h={observer,rows};
test('ARTIFEX derives a translation hypothesis exclusively from current local opposed faces and a grip contact',()=>{
 const r=artifexHypothesis(h,goal,tick,phys);assert.equal(r.status,'hypothesis');assert.ok(Math.abs(r.hypothesis.distanceM-.1)<1e-12);assert.equal(r.hypothesis.manipulator,'hand');assert.deepEqual(r.hypothesis.evidence,['a','b','g']);assert.deepEqual(r.hypothesis.displacementM,[0,.15-.05,0]);
 assert.equal(artifexHypothesis(h,goal,tick+1,phys).reason,'unobserved-or-ambiguous');
 assert.equal(artifexHypothesis({...h,rows:[...rows,rows[0]]},goal,tick,phys).reason,'unobserved-or-ambiguous');
 assert.equal(artifexHypothesis({...h,rows:rows.map(r=>({...r,observer:'w:human:2'}))},goal,tick,phys).reason,'unobserved-or-ambiguous');
 assert.equal(artifexHypothesis(h,goal,tick,{...phys,energy:10}).reason,'vital');
 assert.equal(artifexHypothesis(h,goal,tick,phys,{controlled:true}).reason,'controlled');
 const rotated=structuredClone(h);rotated.rows[1].signals.find(s=>s.name==='normal-y').value=1;
 assert.equal(artifexHypothesis(rotated,goal,tick,phys).reason,'orientation-unresolved');
});

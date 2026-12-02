import test from 'node:test';import assert from 'node:assert/strict';
import {proposeConfiguration,respondConfiguration,reviewConfiguration,configurationOfferEvent} from '../src/configuratio-consent.mjs';
const A='w:human:1',B='w:human:2',phys={energy:90,hydration:90,rest:90,satiety:90};
const s=(name,unit,value)=>({name,unit,value,sigma:0}),label=(name,value)=>s(name+':'+value,'label',1);
const xyz=(prefix,unit,v)=>v.map((x,i)=>s(prefix+'-'+['x','y','z'][i],unit,x));
function history(observer,tick,extra=[]){
 const first=observer===A,other=first?B:A,hand=first?'hand-a':'hand-b',otherHand=first?'hand-b':'hand-a',num=first?2:1;
 const r=(id,kind,subject,signals)=>({id,observer,subject,kind,tick,signals});
 const f=(body,face,p,n)=>r(face,'configuratio-surface',body,[label('face',face),...xyz('point','m',p),...xyz('normal','scalar',n)]);
 return {observer,rows:[f('object','top',[0,.05,0],[0,1,0]),f('ref','bottom',[0,.15,0],[0,-1,0]),r('pivot','configuratio-pivot','object',xyz('point','m',[0,0,0])),r('self-contact','artifex-grip-contact','object',[label('manipulator',hand),...xyz('point','m',[0,0,0]),...xyz('normal','scalar',[1,0,0])]),r('presence','social-presence',other,[s('performer-id','native-id',num)]),r('peer-contact','configuratio-peer-contact','object',[s('performer-id','native-id',num),label('manipulator',otherHand)]),...extra]};
}
test('offer identifies exact surfaces and distinct hands, independently observed acceptance',()=>{
 const o=proposeConfiguration(history(A,3),3,phys).offer;assert.ok(o);assert.equal(o.body,'object');assert.equal(o.requesterHand,'hand-a');assert.equal(o.recipientHand,'hand-b');
 const event=configurationOfferEvent(o,4),h=history(B,4,[event]);assert.deepEqual(respondConfiguration(h,4,phys),[{offer:o,status:'accepted',reason:null}]);
 const noPeer={...h,rows:h.rows.filter(r=>r.kind!=='configuratio-peer-contact')};assert.equal(respondConfiguration(noPeer,4,phys)[0].reason,'unobserved-peer-contact');
 const wrong=structuredClone(event);wrong.signals.find(s=>s.name==='referenceFace:bottom').name='referenceFace:other';
 assert.equal(respondConfiguration(history(B,4,[wrong]),4,phys)[0].reason,'no-local-configuration');
 assert.equal(respondConfiguration(h,4,{...phys,energy:10})[0].reason,'vital');
 assert.deepEqual(respondConfiguration(history(B,5,[{...event,tick:5}]),5,phys),[]);
});
test('review does not convert an agreement into authority and suspends absent local evidence',()=>{
 const o=proposeConfiguration(history(A,3),3,phys).offer,h=history(A,5);
 assert.equal(reviewConfiguration(h,o,5,phys).status,'continue-hypothesis');
 assert.equal(reviewConfiguration({...h,rows:h.rows.filter(r=>r.kind!=='configuratio-peer-contact')},o,5,phys).status,'suspend');
 assert.equal(reviewConfiguration(h,o,5,{...phys,energy:10}).status,'withdraw');
 assert.equal(reviewConfiguration(history(A,13),o,13,phys).reason,'expired');
});

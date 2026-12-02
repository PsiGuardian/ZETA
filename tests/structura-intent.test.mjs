import test from 'node:test';import assert from 'node:assert/strict';
import {structuralSite,structuralOffer} from '../src/structura-intent.mjs';
import {normalizeIntentio,intentioEvent,proposeIntentio,respondIntentio,reviewIntentio} from '../src/intentio.mjs';
import {actioIntent,firstWitnessEvent} from '../src/actio.mjs';
const A='w:human:1',B='w:human:2',goal={metric:'active-links',unit:'link'},phys={energy:90,hydration:90,rest:90,satiety:90};
const first={operation:'bond',from:'a',to:'b',amount:1,unit:'link'},second={operation:'bond',from:'b',to:'c',amount:1,unit:'link'};
const sig=(name,unit,value)=>({name,unit,value,sigma:0});
const o=normalizeIntentio({id:'intentio:3:1:2',requester:A,recipient:B,tick:3,objective:goal,target:'c',meeting:{site:'b',x:1,z:0},first,second});
const frame={objective:goal,context:{operations:['bond'],sites:['a','b','c'].map(id=>({id,reachable:true,value:0,sigma:0,destination:id==='c',capacity:2}))}};
const episodes=(action,mode='self',teacher)=>[1,2].map(n=>({action,mode,teacher,outcomeId:action.from+':'+n,tick:1,result:'positive'}));
const contact=(observer,tick,a)=>({id:'contact:'+a.from,observer,tick,subject:a.from,kind:'structural-contact',signals:[sig('to:'+a.to,'label',1),sig('deposit:'+a.from+a.to,'label',1),sig('candidate-area','m2',.005),sig('candidate-thickness','m',.001),sig('contact-area','m2',.01),sig('contact-points','count',4),sig('deposit-present','boolean',1)]});
function history(observer,tick,extra=[]){return {observer,rows:[{id:'p',observer,tick,subject:observer===A?B:A,kind:'social-presence',signals:[sig('performer-id','native-id',observer===A?2:1)]},...['a','b','c'].map((subject,i)=>({id:'pos:'+i,observer,tick,subject,kind:'site-position:natura-world',signals:[sig('x','m',i),sig('z','m',0)]})),...['a','b'].map(subject=>({id:'aff:'+subject,observer,tick,subject,kind:'affordance:bond',signals:[sig('available-amount','link',1)]})),contact(observer,tick,first),contact(observer,tick,second),...extra]};}
test('structural contact requires unique face/deposit evidence, no inferred link from geometry',()=>{
 const r=contact(A,3,first);assert.deepEqual(structuralSite([r],first),{eventId:r.id,materialSlot:'ab',areaM2:.005,thicknessM:.001});
 assert.equal(structuralSite([r,r],first),null);
 for(const [name,value] of [['contact-points',2],['contact-area',.001],['deposit-present',0]]){const x=structuredClone(r);x.signals.find(s=>s.name===name).value=value;assert.equal(structuralSite([x],first),null);}
 assert.ok(structuralOffer(o));
});
test('structural composition and consent require locally observed components and contact candidates',()=>{
 const read=()=>[...episodes(first),...episodes(second,'witness',B)],h=history(A,3);
 assert.deepEqual(proposeIntentio(h,read,[frame],3,phys).offer,o);
 assert.equal(proposeIntentio({...h,rows:h.rows.filter(r=>r.kind!=='structural-contact')},read,[frame],3,phys).offer,null);
 const b=history(B,4,[intentioEvent(o,4)]);assert.equal(respondIntentio(b,()=>episodes(second),[frame],4,phys)[0].status,'accepted');
 assert.equal(respondIntentio({...b,rows:b.rows.filter(r=>r.id!=='contact:b')},()=>episodes(second),[frame],4,phys)[0].reason,'unobserved-structure');
});
test('second bond still needs first link witness, current contact and local consent',()=>{
 const before=firstWitnessEvent(o,'before',5,{value:0,sigma:0}),after=firstWitnessEvent(o,'after',6,{value:1,sigma:0}),h=history(B,6,[intentioEvent(o,4),before,after]);
 const r=actioIntent(h,episodes(second),o,[frame],6,phys);assert.equal(r.status,'ready');assert.deepEqual(r.structural,{eventId:'contact:b',materialSlot:'bc',areaM2:.005,thicknessM:.001});
 assert.equal(actioIntent({...h,rows:h.rows.filter(x=>x.id!==after.id)},episodes(second),o,[frame],6,phys).status,'await-first-observation');
 assert.equal(actioIntent({...h,rows:h.rows.filter(x=>x.id!=='contact:b')},episodes(second),o,[frame],6,phys).reason,'unobserved-structure');
});

test('current observed loss of a bound contribution withdraws the agreement, not a missing or unrelated link',()=>{
 const loss={id:'loss:6',observer:B,tick:6,subject:'link-ab',kind:'structural-link-lost',signals:[sig('offer:'+o.id,'label',1),sig('from:a','label',1),sig('to:b','label',1),sig('lost','boolean',1)]};
 assert.equal(reviewIntentio(history(B,6,[loss]),o,[frame],6,phys).reason,'observed-structural-loss');
 assert.equal(reviewIntentio(history(B,6,[{...loss,tick:5}]),o,[frame],6,phys).status,'continue-hypothesis');
 const other=structuredClone(loss);other.signals[0].name='offer:intentio:2:1:2';assert.equal(reviewIntentio(history(B,6,[other]),o,[frame],6,phys).status,'continue-hypothesis');
});

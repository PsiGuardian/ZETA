import test from 'node:test';import assert from 'node:assert/strict';
import {actioIntent,firstWitnessEvent} from '../src/actio.mjs';
import {normalizeIntentio,intentioEvent} from '../src/intentio.mjs';
import {MaterialAgency} from '../src/intelligentia.mjs';
const A='w:human:1',B='w:human:2',goal={metric:'mass',unit:'g'},phys={energy:90,hydration:90,rest:90,satiety:90};
const first={operation:'extract',from:'soil',to:'cache',unit:'g',amount:20},second={operation:'transfer',from:'cache',to:'store',unit:'g',amount:10};
const o=normalizeIntentio({id:'intentio:3:1:2',requester:A,recipient:B,tick:3,objective:goal,target:'store',meeting:{site:'cache',x:1,z:0},first,second});
const s=(name,unit,value)=>({name,unit,value,sigma:0});
const episodes=a=>[1,2].map(n=>({action:a,outcomeId:'old:'+n,mode:'self',result:'positive'}));
const frame={objective:goal,context:{operations:['extract','transfer'],sites:['soil','cache','store'].map(id=>({id,reachable:true,value:id==='soil'?100:0,sigma:0,destination:id==='store',capacity:100}))}};
function hist(observer,tick,extra=[]){
 const event=observer===A?{id:o.id+':reply',observer:A,subject:o.id,kind:'intentio-reply:accepted',tick:5,signals:[s('performer-id','native-id',2)]}:intentioEvent(o,4);
 return {observer,rows:[event,...['soil','cache','store'].map((subject,i)=>({id:'pos:'+i,observer,tick,subject,kind:'site-position:natura-world',signals:[s('x','m',i),s('z','m',0)]})),{id:'aff',observer,tick,subject:observer===A?'soil':'cache',kind:'affordance:'+(observer===A?'extract':'transfer'),signals:[s('available-amount','g',30)]},...extra]};
}
test('first contribution requires perceived consent, exact practice, present stock and reach',()=>{
 const h=hist(A,5),r=actioIntent(h,episodes(first),o,[frame],5,phys);assert.equal(r.status,'ready');assert.deepEqual(r.action,first);
 assert.equal(actioIntent({...h,rows:h.rows.slice(1)},episodes(first),o,[frame],5,phys).reason,'agreement-not-perceived');
 assert.equal(actioIntent(h,episodes(second),o,[frame],5,phys).reason,'unpracticed-contribution');
 assert.equal(actioIntent(h,episodes(first),o,[frame],5,{...phys,energy:10}).status,'withdraw');
 const f=structuredClone(frame);f.context.sites[0].reachable=false;assert.equal(actioIntent(h,episodes(first),o,[f],5,phys).route.target,'soil');
});
test('second contribution waits for local paired measured gain, not promise or receipt',()=>{
 const before=firstWitnessEvent(o,'before',5,{value:0,sigma:0}),after=firstWitnessEvent(o,'after',6,{value:20,sigma:0});
 const d=events=>actioIntent(hist(B,6,events),episodes(second),o,[frame],6,phys);
 assert.equal(d([]).status,'await-first-observation');assert.equal(d([after]).status,'await-first-observation');
 assert.equal(d([before,firstWitnessEvent(o,'after',6,{value:20,sigma:11})]).status,'await-first-observation');
 assert.equal(d([before,{...after,signals:after.signals.map(x=>x.name==='performer-id'?{...x,value:9}:x)}]).status,'await-first-observation');
 assert.equal(d([before,after]).status,'ready');assert.deepEqual(d([before,after]).action,second);
 const h=hist(B,6,[before,after]);h.rows.find(r=>r.id==='aff').signals[0].value=3;assert.equal(actioIntent(h,episodes(second),o,[frame],6,phys).reason,'insufficient-local-stock');
});
test('native agency exact one-shot material proposal and checkpoint; no alternate action or replay',()=>{
 const d=actioIntent(hist(A,5),episodes(first),o,[frame],5,phys),a=new MaterialAgency(A,goal),args={tick:5,offerTick:o.tick,offerId:o.id,physiology:phys,context:d.context,contribution:d.action};
 const r=a.decideContribution(args);assert.equal(r.status,'proposed');assert.deepEqual(r.intent.action,first);
 const b=MaterialAgency.restore(a.snapshot());assert.deepEqual(b.decideContribution(args).intent,r.intent);
 b.dispatch(r.intent.sequence,'refused',5);assert.equal(b.decideContribution({...args,tick:6}).status,'contribution-consumed');
 assert.equal(MaterialAgency.restore(b.snapshot()).decideContribution({...args,tick:6}).status,'contribution-consumed');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {updateReciprocitas,assertReciprocitas,personalReciprocityReport,reciprocalAssociations} from '../src/reciprocitas.mjs';
const A='w:human:1',B='w:human:2',bindings=[{organismId:A,actorId:'a'},{organismId:B,actorId:'b'}];
const intake=(tick,who,work=10,credit=20)=>({nativeReceiptId:'r'+tick,organismId:who,actorId:who===A?'a':'b',tick,revision:tick+1,from:'source',to:who===A?'a':'b',constituent:{id:'food',revision:1},phase:'solid',grams:5,handlingWorkUJ:work,workCreditedUJ:credit});
const request=(t,who)=>({id:'societas:'+t+':'+(who===A?'1:2':'2:1')+':move',requester:who,recipient:who===A?B:A,tick:t,operation:'move'});
const assisted=(r)=>({receiptId:r.nativeReceiptId,mode:'assisted',request:request(r.tick-2,r.organismId),bilateralConsent:true});
const solo=r=>({receiptId:r.nativeReceiptId,mode:'solo'});
function step(p,t,r=null,labels=[],bound=bindings){
 const m={scope:'w',tick:t,revision:t+1,intakes:r?[r]:[],receiptIds:[...new Set([...(p?.rows.map(x=>x.receiptId)??[]),...(r?[r.nativeReceiptId]:[])])]};
 return {m,a:updateReciprocitas(p,m,labels,bound)};
}
test('RECIPROCITAS uses exact native receipt amounts, not host energy labels, and preserves private solo references',()=>{
 const s=intake(2,A,8,20),a=step(null,2,s,[solo(s)]).a,r=intake(3,A,4,20),b=step(a,3,r,[assisted(r)]);
 const view=personalReciprocityReport(b.a,A);
 assert.equal(view.episodes[0].netUJ,16);assert.deepEqual(view.episodes[0].soloNetRangeUJ,[12,12]);assert.deepEqual(view.episodes[0].soloReferences,['r2']);
 assert.deepEqual(personalReciprocityReport(b.a,B).episodes,[]);
 assert.throws(()=>step(a,3,r,[{...assisted(r),handlingWorkUJ:0}]));
 const edited=structuredClone(b.a);edited.rows[1].workCreditedUJ++;assert.throws(()=>assertReciprocitas(edited,b.m,bindings));
});
test('RECIPROCITAS repeated reverse associations matched once, survive empty barriers and replay',()=>{
 const x=intake(3,A),y=intake(4,A),z=intake(5,B),w=intake(6,B);
 let a=step(null,3,x,[assisted(x)]).a;
 a=step(a,4,y,[assisted(y)]).a;a=step(a,5,z,[assisted(z)]).a;
 const before=structuredClone(a);a=step(a,6,w,[assisted(w)]).a;
 assert.deepEqual(a,step(before,6,w,[assisted(w)]).a);
 for(let t=7;t<40;t++)a=step(a,t).a;
 const report=reciprocalAssociations(a);
 assert.deepEqual(report.pairs.map(p=>[p.firstReceiptId,p.returnReceiptId,p.delayTicks]),[['r3','r5',2],['r4','r6',2]]);
 assert.deepEqual(report.unmatched,[]);assert.equal(a.rows.length,4);
});
test('RECIPROCITAS missing consent, missing peer, foreign receipt, chronology and double accounting rejected',()=>{
 const r=intake(3,A),l=assisted(r);
 for(const labels of [[{...l,bilateralConsent:false}],[{...l,receiptId:'other'}],[{...l,request:request(2,A)}],[l,l]])assert.throws(()=>step(null,3,r,labels));
 assert.throws(()=>step(null,3,r,[l],[bindings[0]]));
 const a=step(null,3,r,[l]).a;
 assert.deepEqual(reciprocalAssociations(a).unmatched,['r3']);
 const s=intake(4,A);assert.throws(()=>step(a,4,s,[{...assisted(s),request:l.request}]));
});

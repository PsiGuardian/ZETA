import test from 'node:test';
import assert from 'node:assert/strict';
import {culturalTransmissionNetwork,segmentCulturalTransfers,restoreCulturalTransferSegments} from '../src/civilitas.mjs';
const ctx={worldId:'w',lineage:[{id:1,born:0,parents:[],death:12},{id:2,born:1,parents:[1],death:null},{id:3,born:3,parents:[2],death:null}]};
const transfer=(a,b,t)=>({offer:{version:1,kind:'liquid-source-hint',scope:'w',teacher:'w:human:'+a,learner:'w:human:'+b,bodyId:'spring',constituent:{id:'water',revision:1},tick:t-1,revision:t},heardTick:t,heardRevision:t+1,relationship:'parent-to-child'});
function fixture(){
 const transfers=[transfer(1,2,4),transfer(1,2,8),transfer(2,3,20)];
 return {scope:'w',tick:20,revision:21,cultura:{},hereditas:{provenance:[transfers[2]]},culturalTransfers:{version:1,scope:'w',tick:20,revision:21,startTick:2,transfers}};
}
test('CIVILITAS directed durable network separates expired testimony from active transfer',()=>{
 const m=fixture(),before=structuredClone(m),g=culturalTransmissionNetwork(m,ctx);
 assert.equal(g.transferCount,3);assert.equal(g.edges.length,2);
 assert.equal(g.edges[0].transferCount,2);assert.equal(g.edges[0].activeTestimonies,0);
 assert.equal(g.edges[1].activeTestimonies,1);assert.equal(g.nodes[0].alive,false);
 assert.deepEqual(culturalTransmissionNetwork(structuredClone(m),ctx),g);
 assert.deepEqual(m,before);
 g.edges[0].constituent.id='altered';assert.deepEqual(m,before);
});
test('CIVILITAS chunked transfer export is exact and rejects missing or altered history',()=>{
 const m=fixture(),s=segmentCulturalTransfers(m,ctx,{size:2});
 assert.deepEqual(s.segments.map(x=>x.transfers.length),[2,1]);
 assert.deepEqual(restoreCulturalTransferSegments(s,m,ctx),m.culturalTransfers);
 const missing=structuredClone(s);missing.segments.pop();assert.throws(()=>restoreCulturalTransferSegments(missing,m,ctx));
 const edited=structuredClone(s);edited.segments[0].transfers[0].offer.bodyId='another';assert.throws(()=>restoreCulturalTransferSegments(edited,m,ctx));
 const swapped=structuredClone(s);swapped.segments.reverse();assert.throws(()=>restoreCulturalTransferSegments(swapped,m,ctx));
 assert.throws(()=>segmentCulturalTransfers(m,ctx,{size:0}));
});
test('CIVILITAS never creates a link from kinship or absent cultural evidence',()=>{
 const m=fixture();m.hereditas.provenance=[];m.culturalTransfers.transfers=[];
 const g=culturalTransmissionNetwork(m,ctx);assert.deepEqual(g.nodes,[]);assert.deepEqual(g.edges,[]);
 const s=segmentCulturalTransfers(m,ctx);assert.deepEqual(restoreCulturalTransferSegments(s,m,ctx),m.culturalTransfers);
 const bad=fixture();bad.culturalTransfers.transfers[0].relationship='non-parental';assert.throws(()=>culturalTransmissionNetwork(bad,ctx));
});

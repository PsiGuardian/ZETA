// METHODUS A: bounded symbolic cut alternatives, not an inventory executor.
import {rankFabricationHypotheses,assertFabricationLearning} from './fab-c23-learning.mjs';
const check=b=>{if(!b)throw RangeError('METHODUS boundary');};
const cp=structuredClone,order=(a,b)=>a<b?-1:a>b?1:0;
const same=(a,b)=>a.id===b.id&&a.revision===b.revision;
const permutations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
export function discoverFabricationMethods(c,{limit=32,budget=4096}={}){
 rankFabricationHypotheses(null,c,[],0);
 check(Number.isSafeInteger(limit)&&limit>=1&&limit<=128&&Number.isSafeInteger(budget)&&budget>=1&&budget<=65536);
 const initial=c.stock.flatMap((s,i)=>s.kind==='piece'&&s.parts[0].shape&&!s.parts[0].waste?[{id:'s'+i,ref:s.parts[0].ref,size:s.parts[0].shape.sizeMm.slice(),mass:s.parts[0].massG}]:[]);
 const out=new Map();let visited=0,truncated=false;
 const spend=()=>{if(visited>=budget||out.size>=limit){truncated=true;return false;}visited++;return true;};
 function search(i,stock,selected,method){
  if(!spend())return;
  if(i===c.targets.length){
   if(selected.length>1&&!c.capabilities.includes('assemble'))return;
   const m=selected.length>1?[...method,{kind:'assemble',inputs:selected.slice()}]:method;
   const k=JSON.stringify(m);
   if(!out.has(k))out.set(k,{method:cp(m),remainingPieces:cp(stock),executionAuthorized:false});
   return;
  }
  const target=c.targets[i];
  for(const p of stock){
   if(!same(p.ref,target.ref)||!p.size.every((n,j)=>n>=target.sizeMm[j]))continue;
   const axes=[...new Set(permutations.map(a=>a.filter(j=>p.size[j]!==target.sizeMm[j]).join(',')))].map(s=>s?s.split(',').map(Number):[]);
   for(const seq of axes){
    if(!spend())return;
    if(seq.length&&!c.capabilities.includes('cut'))continue;
    let piece=cp(p),rest=stock.filter(x=>x.id!==p.id),m=method.slice(),valid=true;
    for(const axis of seq){
     const n=target.sizeMm[axis],length=piece.size[axis],numer=BigInt(piece.mass)*BigInt(n);
     if(numer%BigInt(length)!==0n){valid=false;break;}
     const mass=Number(numer/BigInt(length)),k=m.length;
     m.push({kind:'cut',inputs:[piece.id],axis,atMm:n});
     rest=[...rest,{id:'o'+k+':1',ref:piece.ref,size:piece.size.map((v,j)=>j===axis?length-n:v),mass:piece.mass-mass}];
     piece={id:'o'+k+':0',ref:piece.ref,size:piece.size.map((v,j)=>j===axis?n:v),mass};
    }
    if(valid)search(i+1,rest,[...selected,piece.id],m);
    if(out.size>=limit||visited>=budget){truncated=true;return;}
   }
  }
 }
 search(0,initial,[],[]);
 return {candidates:[...out.values()],visited,truncated,interpretation:'fixed-axis ideal zero-kerf integer-mass hypotheses; native replay required; offcuts are hypothetical, not created stock'};
}
export function methodusReport(a,c,tick,options){
 if(a)assertFabricationLearning(a,a.observer,tick);
 const found=discoverFabricationMethods(c,options),ranked=rankFabricationHypotheses(a,c,found.candidates.map(x=>x.method),tick);
 const rows=a?.rows??[],byId=new Map(rows.map(x=>[x.id,x]));
 const candidates=ranked.map(r=>{
  const observed=r.observations.map(id=>byId.get(id)),costs=observed.filter(x=>x.status==='native-inventory-realized-in-sandbox').map(x=>BigInt(x.workSpentUJ));
  return {...r,minimumObservedWorkUJ:costs.length?costs.reduce((x,y)=>x<y?x:y).toString():null,refusals:observed.filter(x=>x.refusal).map(x=>({reason:x.refusal.reason,index:x.refusal.index,workSpentUJ:x.workSpentUJ})),remainingPieces:found.candidates.find(x=>JSON.stringify(x.method)===JSON.stringify(r.method)).remainingPieces};
 }).sort((a,b)=> (b.realized-b.refused)-(a.realized-a.refused)|| (a.minimumObservedWorkUJ!==null&&b.minimumObservedWorkUJ!==null?(BigInt(a.minimumObservedWorkUJ)<BigInt(b.minimumObservedWorkUJ)?-1:BigInt(a.minimumObservedWorkUJ)>BigInt(b.minimumObservedWorkUJ)?1:0):Number(b.minimumObservedWorkUJ!==null)-Number(a.minimumObservedWorkUJ!==null))||order(JSON.stringify(a.method),JSON.stringify(b.method)));
 return {...found,candidates};
}

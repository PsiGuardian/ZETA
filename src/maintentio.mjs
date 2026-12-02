// MAINTENTIO v1: recurrent local maintenance agenda, never a physical command.
const check=b=>{if(!b)throw RangeError('MAINTENTIO observation boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const copy=structuredClone,order=(a,b)=>a<b?-1:a>b?1:0;
const sum=xs=>{const n=xs.reduce((a,b)=>a+b,0);check(nat(n));return n;};
export function maintenanceAgenda(view,intentions){
 check(view?.version===1&&typeof view.organismId==='string'&&typeof view.motorPassive==='boolean'&&nat(view.tick)&&nat(view.revision)&&Array.isArray(view.regions)&&Array.isArray(intentions));
 const base={organismId:view.organismId,tick:view.tick,revision:view.revision},tasks=[];
 if(view.motorPassive)return {...base,version:1,status:'passive',tasks};
 const local=intentions.filter(i=>i.organismId===view.organismId&&i.tick===view.tick&&i.revision===view.revision);
 const add=(stage,kind,evidence)=>tasks.push({stage,kind,evidence:copy(evidence),status:'proposed'});
 for(const i of local){
  switch(i.kind){
   case 'seek-liquid':case 'seek-energy':add('acquisition',i.kind,i);break;
   case 'request-distribution':case 'request-regional-allocation':case 'request-perfusion-review':add('distribution',i.kind,i);break;
   case 'request-repair':case 'request-repair-funding':add('repair',i.kind,i);break;
   case 'conserve-work':add('activity','conserve-work',i);break;
  }
 }
 for(const networkId of [...new Set(view.regions.map(r=>r.networkId))].sort(order)){
  const rs=view.regions.filter(r=>r.networkId===networkId);
  const deficitG=sum(rs.map(r=>r.deficitG)),surplusG=sum(rs.map(r=>Math.max(0,r.liquidG-r.minG)));
  // A capacity observation is not evidence that a source is available,
  // edible or reachable. Intake requests are reviews, not transfer amounts.
  if(deficitG>surplusG)for(const r of rs.filter(r=>r.role==='intake'&&r.capacityRemainingG>0))add('assimilation','request-intake-review',{networkId,bodyId:r.bodyId,constituent:r.constituent,uncoveredDeficitG:deficitG-surplusG,capacityRemainingG:r.capacityRemainingG,sourceObserved:false});
  // "residue" is a declared native compartment role, not chemical waste.
  // Only saturated capacity triggers a review. Never propose draining below minG.
  for(const r of rs.filter(r=>r.role==='residue'&&r.capacityRemainingG===0&&r.liquidG>r.minG))add('evacuation','request-excretion-review',{networkId,bodyId:r.bodyId,constituent:r.constituent,liquidG:r.liquidG,minG:r.minG,capacityRemainingG:0,destinationObserved:false});
 }
 return {...base,version:1,status:tasks.length?'maintenance-proposed':'monitoring',tasks};
}
export function maintenanceFeedback(current){
 return {version:1,scope:current.scope,tick:current.tick,revision:current.revision,agendas:current.observations.filter(v=>v.homeostasis).map(v=>maintenanceAgenda(v,current.intentions)).sort((a,b)=>order(a.organismId,b.organismId))};
}

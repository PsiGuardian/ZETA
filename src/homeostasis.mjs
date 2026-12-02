// HOMEOSTASIS: read-only local priorities, native SI quantities stay separate.
const check=b=>{if(!b)throw RangeError('HOMEOSTASIS observation boundary');};
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const copy=structuredClone;
const order=(a,b)=>a<b?-1:a>b?1:0;
const sum=xs=>{const n=xs.reduce((a,b)=>a+b,0);check(nat(n));return n;};
const index=rows=>{check(Array.isArray(rows));const m=new Map();for(const r of rows){check(typeof r?.bodyId==='string'&&!m.has(r.bodyId));m.set(r.bodyId,r);}return m;};
export function regionalHomeostasis(packet){
 const networks=packet.metabolism.vascularNetworks??[],rows=[],unallocated=[],cycles=[];
 for(const n of networks){
  if(!n.perfusion)continue;
  const p=n.perfusion,regions=index(p.regions),comp=index(n.compartments);
  check(p.version===1&&p.networkId===n.networkId&&p.actorId===packet.actorId&&p.physicalTimeS===packet.physicalTimeS&&p.unit==='microjoule'&&p.actorRemainingUJ===packet.workRemainingUJ&&nat(p.actorUnallocatedUJ)&&regions.size===comp.size);
  unallocated.push(p.actorUnallocatedUJ);
  if(n.phase!==undefined){check(['contraction','relaxation'].includes(n.phase)&&['no-flow-cycle','observing'].includes(n.flowStatus));cycles.push({networkId:n.networkId,phase:n.phase,flowStatus:n.flowStatus});}
  const repairs=n.regeneration?index(n.regeneration.regions):new Map();
  if(n.regeneration)check(n.regeneration.version===1&&n.regeneration.networkId===n.networkId&&n.regeneration.actorId===packet.actorId&&n.regeneration.physicalTimeS===packet.physicalTimeS);
  for(const [bodyId,r] of regions){
   check(comp.has(bodyId)&&['remainingUJ','allocatedUJ','receivedUJ','releasedUJ','exportedUJ','pumpSpentUJ','vitalSpentUJ','vitalDueUJ','unmetVitalUJ','targetWorkUJ','vitalRateUJPerS','deficitUJ'].every(k=>nat(r[k]))&&r.targetWorkUJ>0&&r.deficitUJ===Math.max(0,r.targetWorkUJ-r.remainingUJ)&&r.vitalDueUJ===Math.floor(packet.physicalTimeS*r.vitalRateUJPerS)&&r.vitalSpentUJ+r.unmetVitalUJ===r.vitalDueUJ&&nat(r.repairSpentUJ??0)&&sum([r.allocatedUJ,r.receivedUJ])===sum([r.remainingUJ,r.releasedUJ,r.exportedUJ,r.pumpSpentUJ,r.vitalSpentUJ,r.repairSpentUJ??0])&&['adequate','reserve-deficit','delivery-deficit'].includes(r.deliveryStatus)&&(r.deficitUJ===0)===(r.deliveryStatus==='adequate'));
   const d=repairs.get(bodyId);let repair=null;
   if(d){check(nat(d.damage)&&d.damage<=1000000&&d.integrityPPM===1000000-d.damage&&d.remainingWorkUJ===r.remainingUJ&&nat(d.repairPointsPerG)&&d.repairPointsPerG>0&&nat(d.repairUJPerG)&&d.repairUJPerG>0&&d.maxUsefulRepairG===Math.ceil(d.damage/d.repairPointsPerG)&&d.fundedRepairG===Math.min(d.maxUsefulRepairG,Math.floor(r.remainingUJ/d.repairUJPerG))&&d.repairConstituent&&typeof d.repairConstituent.id==='string'&&nat(d.repairConstituent.revision)&&d.repairConstituent.revision>0);repair={damage:d.damage,integrityPPM:d.integrityPPM,material:copy(d.repairConstituent),maxUsefulRepairG:d.maxUsefulRepairG,fundedRepairG:d.fundedRepairG};}
   rows.push({networkId:n.networkId,bodyId,remainingUJ:r.remainingUJ,targetWorkUJ:r.targetWorkUJ,deficitUJ:r.deficitUJ,vitalRateUJPerS:r.vitalRateUJPerS,unmetVitalUJ:r.unmetVitalUJ,deliveryStatus:r.deliveryStatus,repair});
  }
  const rs=[...regions.values()];
  check([...repairs.keys()].every(k=>regions.has(k))&&sum(rs.map(r=>r.remainingUJ))===p.regionalRemainingUJ&&sum(rs.map(r=>r.receivedUJ))===sum(rs.map(r=>r.exportedUJ)));
 }
 if(!rows.length)return null;
 check(unallocated.every(x=>x===unallocated[0])&&sum(rows.map(r=>r.remainingUJ))+unallocated[0]===packet.workRemainingUJ);
 return {version:1,unallocatedUJ:unallocated[0],regions:rows.sort((a,b)=>order(a.networkId,b.networkId)||order(a.bodyId,b.bodyId)),cycles:cycles.sort((a,b)=>order(a.networkId,b.networkId))};
}
export function homeostaticPriorities(view,previous=null,{horizonS=1,reserveFloorUJ=0}={}){
 check(view?.version===1&&view.homeostasis?.version===1&&Number.isFinite(horizonS)&&horizonS>0&&horizonS<=60&&nat(reserveFloorUJ));
 const h=view.homeostasis,base={organismId:view.organismId,tick:view.tick,revision:view.revision},intentions=[];
 const vitalRateUJPerS=sum([view.energy?.vitalRateUJPerS??0,...h.regions.map(r=>r.vitalRateUJPerS)]);
 let motorRateUJPerS=null;
 if(previous&&previous.organismId===view.organismId&&previous.actorId===view.actorId&&previous.scope===view.scope&&previous.tick===view.tick-1&&view.revision>previous.revision&&view.physicalTimeS>previous.physicalTimeS&&view.energy&&previous.energy&&view.energy.actuationSpentUJ>=previous.energy.actuationSpentUJ)motorRateUJPerS=(view.energy.actuationSpentUJ-previous.energy.actuationSpentUJ)/(view.physicalTimeS-previous.physicalTimeS);
 const vitalForecastUJ=Math.ceil(vitalRateUJPerS*horizonS),motorForecastUJ=motorRateUJPerS===null?null:Math.ceil(motorRateUJPerS*horizonS);check(nat(vitalForecastUJ)&&(motorForecastUJ===null||nat(motorForecastUJ)));
 const forecast={horizonS,vitalForecastUJ,motorForecastUJ,model:'declared vital rates plus last observed motor expenditure; no guarantee'};
 if(view.motorPassive)return {intentions,forecast};
 for(const n of [...new Set(view.regions.map(r=>r.networkId))].sort(order)){
  const rs=view.regions.filter(r=>r.networkId===n),deficitG=sum(rs.map(r=>r.deficitG)),surplusG=sum(rs.map(r=>Math.max(0,r.liquidG-r.minG))),regionalDeficits=rs.filter(r=>r.deficitG>0).map(r=>({bodyId:r.bodyId,deficitG:r.deficitG}));
  if(deficitG&&surplusG)intentions.push({...base,kind:'request-distribution',networkId:n,constituent:copy(rs[0].constituent),deficitG,regionalDeficits});
  if(deficitG>surplusG)intentions.push({...base,kind:'seek-liquid',networkId:n,constituent:copy(rs[0].constituent),deficitG:deficitG-surplusG,regionalDeficits});
 }
 const energyDeficitUJ=sum(h.regions.map(r=>r.deficitUJ)),regionalSurplusUJ=sum(h.regions.map(r=>Math.max(0,r.remainingUJ-r.targetWorkUJ)));
 if(energyDeficitUJ>0){
  if(h.unallocatedUJ>0)intentions.push({...base,kind:'request-regional-allocation',deficitUJ:energyDeficitUJ,availableUnallocatedUJ:h.unallocatedUJ,regions:h.regions.filter(r=>r.deficitUJ>0).map(r=>({networkId:r.networkId,bodyId:r.bodyId,deficitUJ:r.deficitUJ}))});
  for(const n of [...new Set(h.regions.filter(r=>r.deficitUJ>0&&r.deliveryStatus==='delivery-deficit').map(r=>r.networkId))].sort(order))intentions.push({...base,kind:'request-perfusion-review',networkId:n});
 }
 const needUJ=Math.max(0,reserveFloorUJ-view.workRemainingUJ,vitalForecastUJ+(motorForecastUJ??0)-view.workRemainingUJ,energyDeficitUJ-h.unallocatedUJ-regionalSurplusUJ);
 if(needUJ>0){check(nat(needUJ));intentions.push({...base,kind:'seek-energy',reserveDeficitUJ:needUJ});}
 if(h.unallocatedUJ<(motorForecastUJ??0)||view.workRemainingUJ<vitalForecastUJ)intentions.push({...base,kind:'conserve-work'});
 for(const r of h.regions)if(r.repair?.damage>0)intentions.push({...base,kind:r.repair.fundedRepairG>0?'request-repair':'request-repair-funding',networkId:r.networkId,bodyId:r.bodyId,material:copy(r.repair.material),damage:r.repair.damage});
 return {intentions,forecast};
}
export function homeostaticBias(intentions,organismId){
 const local=intentions.filter(i=>i.organismId===organismId),kinds=new Set(local.map(i=>i.kind));
 return {explore:(kinds.has('seek-liquid')||kinds.has('seek-energy'))?.25:0,rest:kinds.has('conserve-work')?.4:(kinds.has('request-distribution')||kinds.has('request-repair'))?.15:0};
}

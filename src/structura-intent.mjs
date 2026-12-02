// STRUCTURA: local structural affordance evidence, not a contact solver.
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(x);
const exact=(r,n,u)=>r.signals?.find(s=>s.name===n&&s.unit===u&&s.sigma===0)?.value;
export const structuralAction=a=>a?.operation==='bond'&&a.unit==='link'&&a.amount===1&&id(a.from)&&id(a.to)&&a.from!==a.to;
// A trusted perceptual adapter must supply actual native contact/deposit observations.
// Area/thickness are a local candidate, not an assertion of constitutive admissibility.
export function structuralSite(rows,a){
 if(!structuralAction(a))return null;
 const matches=rows.filter(r=>r.kind==='structural-contact'&&r.subject===a.from&&exact(r,'to:'+a.to,'label')===1);
 if(matches.length!==1)return null;
 const r=matches[0],slots=r.signals.filter(s=>s.name.startsWith('deposit:')&&s.unit==='label'&&s.sigma===0&&s.value===1);
 const materialSlot=slots.length===1?slots[0].name.slice(8):null,areaM2=exact(r,'candidate-area','m2'),thicknessM=exact(r,'candidate-thickness','m'),contactArea=exact(r,'contact-area','m2'),points=exact(r,'contact-points','count');
 if(!id(materialSlot)||materialSlot===a.from||materialSlot===a.to||!Number.isFinite(areaM2)||areaM2<1e-8||areaM2>1e4||!Number.isFinite(thicknessM)||thicknessM<1e-6||thicknessM>.1||!Number.isFinite(contactArea)||contactArea<areaM2||!Number.isSafeInteger(points)||points<3||exact(r,'deposit-present','boolean')!==1)return null;
 return {eventId:r.id,materialSlot,areaM2,thicknessM};
}
export function structuralOffer(o){
 return o.objective.unit==='link'&&o.objective.direction===1&&structuralAction(o.first)&&structuralAction(o.second);
}

// A loss event must be locally perceived and associated with this exact offer.
// Its provenance is the trusted sensor, not the peer's promise or private journal.
export function observedStructuralLoss(rows,o,tick){
 if(!structuralOffer(o)||tick<o.tick+2)return false;
 return rows.some(r=>r.tick===tick&&r.kind==='structural-link-lost'&&id(r.subject)&&exact(r,'offer:'+o.id,'label')===1&&exact(r,'lost','boolean')===1&&[o.first,o.second].some(a=>exact(r,'from:'+a.from,'label')===1&&exact(r,'to:'+a.to,'label')===1));
}

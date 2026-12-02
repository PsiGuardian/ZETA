// Versioned read-only projection of native observations for external representations.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const idOK=n=>nat(n)&&n>0;
const check=b=>{if(!b)throw Error('REPRESENTATION invalid native observation');};
const numeric=(s,keys)=>Object.fromEntries(keys.filter(k=>Number.isFinite(s?.[k])).map(k=>[k,s[k]]));
const ref=(w,kind,id)=>{check(idOK(id));return w+':'+kind+':'+id;};
const sex=x=>['female','male'].includes(x)?x:null;
function pregnancy(g,t,w,kind,conceived){
 if(g===undefined)return null; // unknown profile
 if(g===null)return {active:false};
 check(idOK(g.father)&&nat(g.due)&&g.due>t);
 const start=g.conceived??conceived??null;
 check(start===null||nat(start)&&start<=t&&start<g.due);
 return {active:true,father:ref(w,kind,g.father),conceivedTick:start,dueTick:g.due,elapsedTicks:start===null?null:t-start,totalTicks:start===null?null:g.due-start,progress:start===null?null:(t-start)/(g.due-start)};
}
function movement(a,t){
 const n=a.natura,p=n?.position,r=n?.lastReceipt;
 const position=p&&Number.isFinite(p.x)&&Number.isFinite(p.z)?numeric(p,['x','y','z']):null;
 const receipt=r&&nat(r.tick)&&r.tick<=t&&idOK(r.grams)&&['food','water','meat'].includes(r.kind)&&(typeof r.site==='string'||idOK(r.site))?{tick:r.tick,site:r.site,kind:r.kind,...numeric(r,['grams','foodG','drinkG','washG'])}:null;
 return {action:typeof a.action==='string'?a.action:null,activity:typeof n?.activity==='string'?n.activity:null,cell:a.cell,position,positionFrame:position?'natura-world':null,goalSite:typeof n?.goal==='string'?n.goal:null,locomotionMedium:typeof a.locomotionMedium==='string'?a.locomotionMedium:null,posture:null,manipulation:null,objectRefs:null,targetPosition:null,executionStatus:'unknown',intakeReceipt:receipt};
}
export function representationView(o,{animalConceptions=[]}={}){
 check(typeof o?.worldId==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(o.worldId)&&nat(o.tick)&&Array.isArray(o.agents)&&Array.isArray(animalConceptions));
 const w=o.worldId,t=o.tick,seen=new Set(),lineage=new Map((o.biology?.lineage??[]).map(r=>[r.id,r]));
 const conceptions=new Map(animalConceptions.filter(r=>r.kind==='conception').map(r=>[JSON.stringify([r.mother,r.father,r.due]),r.tick]));
 function base(a,kind){const id=ref(w,kind,a.id);check(!seen.has(id)&&nat(a.age)&&nat(a.cell));seen.add(id);return {id,nativeId:a.id,kind,ageTicks:a.age,body:movement(a,t)};}
 const humans=o.agents.map(a=>{const b=base(a,'human'),v=a.vita,l=lineage.get(a.id);
  if(v){check(l&&l.death===null&&l.sex===v.sex&&nat(l.born)&&l.born<=t&&Array.isArray(l.parents));}
  return {...b,species:'human',sex:sex(v?.sex),bornTick:l?.born??null,parents:l?l.parents.map(n=>ref(w,'human',n)):null,stage:typeof v?.stage==='string'?v.stage:null,growth:Number.isFinite(v?.growth)?v.growth:null,gestation:pregnancy(v?.gestation,t,w,'human'),physiology:{...numeric(v,['health','hydration','rest','satiety','energy']),...numeric(v?.physiology,['respiratoryReserve','thermalComfort','hygiene','illness','injury'])},inheritedMorphology:null};
 });
 const animals=(o.fauna?.animals??[]).map(a=>{const b=base(a,'animal');check(typeof a.species==='string'&&nat(a.born)&&a.born<=t&&Array.isArray(a.parents));return {...b,species:a.species,sex:sex(a.sex),bornTick:a.born,parents:a.parents.map(n=>ref(w,'animal',n)),stage:null,growth:Number.isFinite(a.growth)?a.growth:null,gestation:pregnancy(a.gestation,t,w,'animal',a.gestation?conceptions.get(JSON.stringify([a.id,a.gestation.father,a.gestation.due])):null),physiology:numeric(a,['health','hydration','rest','energy']),medium:typeof a.medium==='string'?a.medium:null,inheritedMorphology:null};});
 return {schema:1,worldId:w,tick:t,capabilities:{nativeBiology:!!o.biology,nativeFauna:!!o.fauna,objectAcquisition:false,materialManipulation:false,gesturalDemonstration:false},organisms:[...humans,...animals]};
}

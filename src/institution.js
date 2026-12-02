import {ageAvailable,validLifetime} from './lifetime.js';
import {uniform} from './arithmetic.js';
const copy=x=>JSON.parse(JSON.stringify(x));
const policies=['observe','random-control','active'];
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const check=(x,m)=>{if(!x)throw Error('Institution: '+m);};
const WINDOW=32,HISTORY=128,BONUS=.30;
const counters=()=>({attempts:0,gifts:0,energyTransferred:0,formed:0,dissolved:0,joins:0,departures:0,founderTurnovers:0,opportunities:0,memberCooperations:0});
export function reputation(success,attempts){check(nat(success)&&nat(attempts)&&success<=attempts,'reputation counts');return (success+1)/(attempts+2);}
// Association inferred from realized transfers, not a prescribed government.
export function localConvention(events,live,cell){
 const gifts=events.filter(e=>e.cell===cell&&e.amount>0&&live.get(e.from)===cell&&live.get(e.to)===cell);
 const donors=new Set(gifts.map(e=>e.from)),receivers=new Set(gifts.map(e=>e.to));
 const members=[...new Set([...donors,...receivers])].sort((a,b)=>a-b);
 return gifts.length>=3&&donors.size>=2&&receivers.size>=2&&members.length>=3&&[...donors].some(id=>receivers.has(id))?members:[];
}
export class Institution {
 constructor(state,config,{policy='observe'}={}){check(policies.includes(policy),'policy');this.policy=policy;this.seed=config.seed;this.startTick=state.tick;this.events=[];this.groups=[];this.nextId=1;this.totals=counters();this.history=[];this.rebuild();}
 rebuild(){this.byCell=new Map(this.groups.map(g=>[g.cell,g]));this.stats=new Map();for(const e of this.events){const key=e.cell+':'+e.from;const r=this.stats.get(key)??{attempts:0,success:0};r.attempts++;r.success+=Number(e.amount>0);this.stats.set(key,r);}}
 rating(cell,id){const r=this.stats.get(cell+':'+id)??{attempts:0,success:0};return reputation(r.success,r.attempts);}
 prepare(a,peers,scores,alternate,tick){
  const g=this.byCell.get(a.cell),eligible=peers.filter(b=>b.energy>0&&ageAvailable(b)&&a.energy-1.15>b.energy&&b.energy<100);
  if(!g||!g.members.includes(a.id)||!eligible.length)return null;
  this.totals.opportunities++;
  if(this.policy==='observe')return null;
  scores[4]+=BONUS;if(alternate)alternate[4]+=BONUS;
  const random=b=>uniform(this.seed,1401,tick,a.id,b.id);
  let best=null,value=-Infinity;for(const b of eligible){const v=this.policy==='active'?this.rating(a.cell,b.id)+random(b)*.05:random(b);if(v>value){best=b;value=v;}}
  return best;
 }
 record(from,to,cell,tick,amount){check(from!==to&&Number.isFinite(amount)&&amount>=0&&amount<=3,'transfer');this.events.push({from,to,cell,tick,amount});this.totals.attempts++;if(amount>0){this.totals.gifts++;this.totals.energyTransferred+=amount;if(this.byCell.get(cell)?.members.includes(from))this.totals.memberCooperations++;}}
 finish(state){
  this.events=this.events.filter(e=>e.tick>=state.tick-WINDOW);const live=new Map(state.agents.map(a=>[a.id,a.cell]));const prior=new Map(this.groups.map(g=>[g.cell,g]));const next=[];
  const cells=new Set(this.events.map(e=>e.cell));for(const cell of [...cells].sort((a,b)=>a-b)){
   const members=localConvention(this.events,live,cell);if(!members.length)continue;
   const old=prior.get(cell);if(old&&members.some(id=>old.members.includes(id))){this.totals.joins+=members.filter(id=>!old.members.includes(id)).length;this.totals.departures+=old.members.filter(id=>!members.includes(id)).length;const turnover=old.turnover||old.founders.every(id=>!members.includes(id));if(turnover&&!old.turnover)this.totals.founderTurnovers++;next.push({...old,members,turnover});prior.delete(cell);}
   else{this.totals.formed++;this.totals.joins+=members.length;next.push({id:this.nextId++,cell,born:state.tick,founders:[...members],members,turnover:false});}
  }
  for(const g of prior.values()){this.totals.dissolved++;this.totals.departures+=g.members.length;}this.groups=next;this.rebuild();this.history.push({tick:state.tick,groups:next.length,members:next.reduce((s,g)=>s+g.members.length,0)});if(this.history.length>HISTORY)this.history.shift();
 }
 report(state){return copy({schema:1,policy:this.policy,startTick:this.startTick,tick:state.tick,window:WINDOW,groups:this.groups.map(g=>({...g,age:state.tick-g.born,reputation:g.members.map(id=>({id,mean:this.rating(g.cell,id)}))})),totals:this.totals,history:this.history});}
 snapshot(){return copy({schema:1,policy:this.policy,startTick:this.startTick,nextId:this.nextId,events:this.events,groups:this.groups,totals:this.totals,history:this.history});}
 static restore(state,config,s){check(s?.schema===1,'schema');const i=new Institution(state,config,{policy:s.policy});for(const k of ['startTick','nextId','events','groups','totals','history'])i[k]=copy(s[k]);i.assert(state);i.rebuild();return i;}
 assert(state){
  check(nat(this.startTick)&&this.startTick<=state.tick&&policies.includes(this.policy),'start');const t=this.totals;for(const k of Object.keys(counters()))check(k==='energyTransferred'?Number.isFinite(t[k])&&t[k]>=0:nat(t[k]),'counter '+k);check(t.gifts<=t.attempts&&t.energyTransferred<=3*t.gifts+1e-8&&t.memberCooperations<=t.gifts&&t.founderTurnovers<=t.formed,'gift ledger');
  check(Array.isArray(this.events)&&this.events.length<=WINDOW*2000&&this.events.length<=t.attempts,'events');let tick=-1;const unique=new Set();for(const e of this.events){const key=e.tick+':'+e.from;check(nat(e.tick)&&e.tick>=Math.max(this.startTick,state.tick-WINDOW)&&e.tick<state.tick&&e.tick>=tick&&nat(e.cell)&&e.cell<state.cells.length&&[e.from,e.to].every(id=>nat(id)&&id>0&&id<state.nextId)&&e.from!==e.to&&Number.isFinite(e.amount)&&e.amount>=0&&e.amount<=3&&!unique.has(key),'event');unique.add(key);tick=e.tick;}
  check(Array.isArray(this.groups)&&new Set(this.groups.map(g=>g.cell)).size===this.groups.length&&new Set(this.groups.map(g=>g.id)).size===this.groups.length&&this.nextId===t.formed+1&&t.formed-t.dissolved===this.groups.length,'group ledger');const live=new Map(state.agents.map(a=>[a.id,a.cell]));let members=0;for(const g of this.groups){check(nat(g.id)&&g.id>0&&g.id<this.nextId&&nat(g.cell)&&g.cell<state.cells.length&&nat(g.born)&&g.born>this.startTick&&g.born<=state.tick&&Array.isArray(g.founders)&&g.founders.length>=3&&new Set(g.founders).size===g.founders.length&&g.founders.every(id=>nat(id)&&id>0&&id<state.nextId)&&typeof g.turnover==='boolean','group');check(JSON.stringify(g.members)===JSON.stringify(localConvention(this.events,live,g.cell))&&g.members.length>=3&&(!g.founders.every(id=>!g.members.includes(id))||g.turnover),'members');members+=g.members.length;}
  for(const cell of new Set(this.events.map(e=>e.cell)))check(!localConvention(this.events,live,cell).length||this.groups.some(g=>g.cell===cell),'missing convention');check(t.joins-t.departures===members,'membership ledger');check(Array.isArray(this.history)&&this.history.length===Math.min(HISTORY,state.tick-this.startTick)&&this.history.every((r,j)=>r.tick===state.tick-this.history.length+1+j&&nat(r.groups)&&nat(r.members)&&r.members>=3*r.groups),'history');if(this.history.length)check(this.history.at(-1).groups===this.groups.length&&this.history.at(-1).members===members,'last observation');return true;
 }
}

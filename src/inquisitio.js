// Native prospective intention. The physical port alone observes and moves.
import {causaGoal,episodeContext} from './causa.js';
export const INQUISITIO_TTL=240;
const STALL=3, REACH=1.2;
const total=q=>q.counts.reduce((a,b)=>a+b,0);
const candidate=(records,i)=>records.find(r=>r?.key===i.key)?.causa?.find(q=>q?.id===i.id);
export function pinned(a,r,t){const i=a.inquisitio;return !!i&&i.key===r.key&&t<=i.started+INQUISITIO_TTL;}
export function inquiryBias(a,t){return a.inquisitio&&t<a.inquisitio.started+INQUISITIO_TTL ? .22*a.curiosity:0;}
function close(a,q,t,reason){if(q)q.closed={tick:t,reason};delete a.inquisitio;}
function eligible(a,p){const v=a.vita;return !!v&&a.age>=18&&a.energy>=62&&v.hydration>=75&&v.satiety>=72&&v.rest>=40&&v.physiology?.hygiene>=35&&['experiment','explore'].includes(p?.action)&&['experiment','explore'].includes(a.natura?.activity);}
// Preserve an intent across unrelated decisions. Only an eligible opportunity can execute it.
export function inquisitioPlan(a,p,records,c,np,t,blocked=false){if(!np?.landmarks||!p)return p;let i=a.inquisitio;
 if(i){const q=candidate(a.echo??[],i);if(!q||q.closed||t>=i.started+INQUISITIO_TTL){close(a,q,t,'expired');return p;}}
 if(i)i.status='suspended';
 if(blocked||!eligible(a,p))return p;
 if(!i){const g=causaGoal(records,c,np);if(!g)return p;i=a.inquisitio={key:g.key,id:g.id,started:t,status:'suspended',stalls:0};}
 const r=records.find(r=>r.key===i.key),q=candidate(records,i);if(!r||!q)return p;
 const g=causaGoal([{...r,causa:[q]}],c,np);if(!g){close(a,candidate(a.echo??[],i),t,'inaccessible');return p;}
 if(np.distance(a.natura.position,g.site)<=REACH){i.status='observing';a.natura.activity='experiment';return {...p,action:'experiment',site:null,causa:g,investigation:true};}
 i.status='travel';a.natura.activity='explore';a.natura.searchCell=null;return {...p,action:'explore',site:g.site,target:g.cell,investigation:true};
}
// Executed only after a real autonomous action. Later landmarks are not retrospective evidence.
export function inquisitioFinish(a,p,start,np,t,manual=false){if(!np?.landmarks||!a.natura||!start)return;const i=a.inquisitio;
 if(manual||p.kinesis){if(i)i.status='suspended';return;}
 if(p.action==='explore'&&start.position){const prior=start.records.filter(r=>r.mode==='self'&&r.inquiry&&r.heardTick<t);const r=(a.echo??[]).find(r=>r.key===(i?.key??prior.at(-1)?.key));if(r&&prior.some(x=>x.key===r.key)){for(const q of episodeContext({position:a.natura.position},np)){if(r.causa.length>=3)break;if(!r.causa.some(x=>x.id===q.id))r.causa.push({...q,discoveredTick:t});}}}
 if(!i||!p.investigation)return;const q=candidate(a.echo??[],i);if(!q){delete a.inquisitio;return;}
 if(p.action==='explore'){i.stalls=np.distance(start.position,a.natura.position)<1e-8?i.stalls+1:0;if(i.stalls>=STALL)close(a,q,t,'blocked');}
 if(p.action==='experiment'&&q.last?.tick===t){i.stalls=0;if(total(q)>=12)close(a,q,t,'budget');else if(q.counts[0]+q.counts[1]>=3&&q.counts[2]+q.counts[3]>=3&&q.counts[0]===0&&q.counts[2]===0)close(a,q,t,'non-recurrence');else i.status='suspended';}
}
export function assertInquisitio(a,s,c){const i=a.inquisitio;if(i!==undefined){const records=Array.isArray(a.echo)?a.echo:[],q=candidate(records,i??{}),r=records.find(r=>r?.key===i?.key);if(!c.echo||!i||Object.keys(i).sort().join(',')!=='id,key,stalls,started,status'||!q||q.closed||r.mode!=='self'||!r.inquiry||i.started<=r.heardTick||!Number.isSafeInteger(i.started)||i.started<0||i.started>=s.tick||s.tick-i.started>INQUISITIO_TTL||!['suspended','travel','observing'].includes(i.status)||!Number.isInteger(i.stalls)||i.stalls<0||i.stalls>=STALL)throw Error('Invalid INQUISITIO intention');}
 for(const r of Array.isArray(a.echo)?a.echo:[])for(const q of Array.isArray(r?.causa)?r.causa:[]){if(q?.discoveredTick!==undefined&&(!Number.isSafeInteger(q.discoveredTick)||q.discoveredTick<=r.heardTick||q.discoveredTick>=s.tick||q.last&&q.last.tick<=q.discoveredTick))throw Error('Invalid INQUISITIO discovery');if(q?.closed!==undefined&&(!q.closed||Object.keys(q.closed).sort().join(',')!=='reason,tick'||!['expired','inaccessible','blocked','budget','non-recurrence'].includes(q.closed.reason)||!Number.isSafeInteger(q.closed.tick)||q.closed.tick<=r.heardTick||q.closed.tick>=s.tick))throw Error('Invalid INQUISITIO closure');}}

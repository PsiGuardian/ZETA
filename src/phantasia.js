// PHANTASIA v1 — subjective stimuli only. No physical entity, resource, or knowledge token.
export const PHANTASIA_CHANNELS=Object.freeze(['visual-mirage','auditory-echo','episodic-recall']);
const kinds=[['visual-mirage','visual'],['auditory-echo','auditory']];
const round=x=>Math.round(x*1e9)/1e9;
const clamp=x=>Math.max(0,Math.min(1,x));
function anchor(a,c,p,sample,k){
 if(!p||!a.natura)return null;
 const origin=a.natura.position,angle=2*Math.PI*sample(300+k),distance=3+3*sample(310+k);
 for(let j=0;j<8;j++){const theta=angle+j*Math.PI/4,pos={x:round(origin.x+distance*Math.cos(theta)),z:round(origin.z+distance*Math.sin(theta))};const cell=p.cellAt(c,pos);if(cell!==null)return {...pos,cell};}
 return {...origin,cell:a.cell};
}
export function subjectiveFrame(a,channels,tick,c,p,sample){
 const active=k=>clamp(channels?.get(k)??0),stimuli=[];
 for(const [i,[channel,kind]] of kinds.entries()){
  const strength=active(channel);if(!strength)continue;
  const previous=a.phantasia?.tick===tick-1?a.phantasia.stimuli.find(x=>x.kind===kind):null;
  const position=previous?.position??anchor(a,c,p,sample,i);
  if(position)stimuli.push({kind,source:'fictional-wave',strength,position});
 }
 const strength=active('episodic-recall');
 const episode=strength>0?a.memory.filter(x=>x.tick<tick).at(-1):null;
 const recall=episode?{strength,episode:{...episode}}:null;
 return stimuli.length||strength?{version:1,tick,stimuli,recall}:null;
}
// Only redirect already admissible exploratory activity. Survival and motor decisions win.
export function subjectiveInvestigation(a,plan,frame,p,sample,motor=false){
 if(motor||!p||!a.natura||!frame||plan.action!=='explore'||a.natura.activity!=='explore'||a.age<18)return plan;
 const v=a.vita;if(!v||v.hydration<75||v.satiety<72||a.energy<62||v.rest<40||v.physiology?.hygiene<35)return plan;
 const target=frame.stimuli.slice().sort((x,y)=>y.strength-x.strength||x.kind.localeCompare(y.kind,'en'))[0];
 if(!target||sample(320)>=target.strength||p.distance(a.natura.position,target.position)<=.9)return plan;
 a.natura.activity='investigate-subjective';a.natura.goal=null;
 return {...plan,target:target.position.cell,site:{...target.position,kind:'subjective'}};
}
export function assertSubjective(a,tick,c,p){const f=a.phantasia;if(f===undefined)return;
 const validStrength=n=>Number.isFinite(n)&&n>0&&n<=1;
 if(!f||f.version!==1||!Number.isInteger(f.tick)||f.tick!==tick-1||!Array.isArray(f.stimuli)||f.stimuli.length>2||new Set(f.stimuli.map(x=>x.kind)).size!==f.stimuli.length||f.stimuli.some(x=>!['visual','auditory'].includes(x.kind)||x.source!=='fictional-wave'||!validStrength(x.strength)||!p||!Number.isSafeInteger(x.position?.cell)||p.cellAt(c,x.position)!==x.position.cell))throw Error('Invalid PHANTASIA frame');
 const r=f.recall;if(r!==null&&(!validStrength(r?.strength)||!Number.isInteger(r.episode?.tick)||r.episode.tick<0||r.episode.tick>=f.tick||!Number.isInteger(r.episode.cell)||r.episode.cell<0||r.episode.cell>=c.width*c.height||!['forage','explore','experiment','communicate','cooperate','rest','reproduce'].includes(r.episode.action)||!Number.isFinite(r.episode.gain)||!a.memory.some(e=>e.tick===r.episode.tick&&e.cell===r.episode.cell&&e.action===r.episode.action&&e.gain===r.episode.gain)))throw Error('Invalid PHANTASIA recall');
}

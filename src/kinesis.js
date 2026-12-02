// Decision and performed motor episode, never animation authority.
export const KINESIS_CHANNELS=Object.freeze(['motor-chicken','motor-mammoth','motor-reverse','motor-dance']);
const kinds=['chicken','mammoth','reverse','dance'];
export function motorIntention(a,plan,channels,tick,grid,physics,natura,sample,{manual=false,care=false}={}){
 if(!a.natura)return plan;
 delete a.natura.kinesis;
 if(manual||care||!physics||physics.version!==1||a.age<18||!['explore','rest'].includes(a.natura.activity)||!['explore','rest'].includes(plan.action))return plan;
 const v=a.vita;if(!v||v.hydration<75||v.satiety<72||a.energy<62||v.rest<40||v.physiology?.hygiene<35)return plan;
 const candidates=KINESIS_CHANNELS.map((channel,i)=>({kind:kinds[i],strength:channels?.get(channel)??0})).filter(x=>x.strength>0&&(x.kind!=='reverse'||plan.action==='explore')).sort((a,b)=>b.strength-a.strength||a.kind.localeCompare(b.kind,'en'));
 const selected=candidates[0];if(!selected||sample(330)>=selected.strength)return plan;
 const from={...a.natura.position},target=plan.site??natura.center(grid,plan.target),scale=v.growth??1;
 const result=physics.evaluate(grid,from,target,selected.kind,scale);if(!result.accepted)return plan;
 a.natura.kinesis={version:1,tick,kind:selected.kind,strength:selected.strength,from,to:result.position,distanceM:result.distanceM};
 a.natura.activity='motor-'+selected.kind;a.natura.goal=null;
 return {...plan,action:'explore',site:null,kinesis:a.natura.kinesis};
}
export function assertMotorEpisode(a,tick,grid,p){const e=a.natura?.kinesis;if(e===undefined)return;
 if(!e||e.version!==1||e.tick!==tick-1||!kinds.includes(e.kind)||!Number.isFinite(e.strength)||e.strength<=0||e.strength>1||!p||p.cellAt(grid,e.from)===null||p.cellAt(grid,e.to)!==a.cell||p.distance(e.to,a.natura.position)>1e-8||!Number.isFinite(e.distanceM)||Math.abs(p.distance(e.from,e.to)-e.distanceM)>1e-8||e.distanceM>(e.kind==='reverse'?.90000001:0)||a.natura.activity!=='motor-'+e.kind||a.action!=='explore')throw Error('Invalid KINESIS episode');
}

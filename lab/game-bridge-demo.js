import {sessionWorkerURL,gameWorkerURL} from './host-config.js';
const worker=new Worker(gameWorkerURL,{type:'module'});
const by=id=>document.getElementById(id);let seq=0,active=null,last=null;const pending=new Map();
worker.onmessage=({data})=>{const p=pending.get(data.id);if(!p)return;pending.delete(data.id);data.ok?p.resolve(data.value):p.reject(new Error(data.error));};
worker.onerror=e=>{by('out').textContent=e.message;for(const p of pending.values())p.reject(new Error(e.message));pending.clear();};
function ask(command,args={}){const id=`request-${++seq}`;return new Promise((resolve,reject)=>{pending.set(id,{resolve,reject});worker.postMessage({id,apiVersion:1,command,args});});}
async function refresh(){last=await ask('observe');const select=by('agent'),selected=select.value;select.replaceChildren(...last.agents.map(a=>new Option(`Agent ${a.id} · cellule ${a.cell} · ${a.action}`,String(a.id))));if(last.agents.some(a=>String(a.id)===selected))select.value=selected;if(active&&!last.activeInfluences.some(r=>r.event.eventId===active))active=null;by('out').textContent=JSON.stringify({tick:last.tick,population:last.agents.length,active:last.activeInfluences,selected:last.agents.find(a=>String(a.id)===select.value),evolution:select.value?(await ask('evolutionReport',{agentId:Number(select.value)})).agents[0]:null},null,2);}
let busy=false;async function run(fn){if(busy)return;busy=true;for(const id of ['emit','cancel','step'])by(id).disabled=true;try{await fn();await refresh();}catch(e){by('out').textContent=e.message;}finally{busy=false;by('emit').disabled=!last?.agents.length||!!active;by('cancel').disabled=!active;by('step').disabled=!last;}}
by('emit').onclick=()=>run(async()=>{const id=`player-${++seq}`;await ask('emitInfluence',{eventId:id,origin:'player',agentId:Number(by('agent').value),channel:'psi',intensity:Number(by('intensity').value),duration:40});active=id;});
by('cancel').onclick=()=>run(async()=>{if(active)await ask('cancelInfluence',{eventId:active});active=null;});
by('step').onclick=()=>run(()=>ask('step',{n:4}));by('agent').onchange=()=>run(async()=>{});
run(async()=>{await ask('init',{worldId:'external-demo',config:{seed:27}});await ask('enableEvolution',{policy:'psi-gap-zeta'});});

// SPECTRUM v1: transient subjective inputs, not changes to physical facts.
export const SPECTRUM_CHANNELS=Object.freeze(['memory-access','material-visibility','priority-noise','social-openness','neutrality']);
const clamp=x=>Math.max(0,Math.min(1,x));
export function accessibleTokens(tokens,strength,sample){const suppression=clamp(-strength);return suppression===0?tokens.slice():tokens.filter(k=>sample(k)>=suppression);}
// Signed perturbation of existing admissible scores only; never direct reproduction.
export function priorityOffsets(actions,strength,sample){return actions.map((a,i)=>a==='reproduce'||!strength?0:strength*(2*sample(i)-1));}
// Peer eligibility is supplied by the normal engine. No new peer or fabricated tie.
export function chooseSocialPeer(peers,ties,strength,u){if(!peers.length)return null;if(!strength)return peers[Math.floor(u*peers.length)];const weights=peers.map(p=>{const w=ties[p.id]??0,f=w/(1+w);return 1+Math.abs(strength)*(strength>0?1-f:f);});let n=u*weights.reduce((a,b)=>a+b,0);for(let i=0;i<peers.length;i++){n-=weights[i];if(n<0)return peers[i];}return peers.at(-1);}

// TRANSMISSIO: local voluntary demonstrations and separate host diagnostics.
import {culturaRealizations} from './cultura-activitas.mjs';
import {demonstrationProposal,traditionReconstruction,traditionReport} from './traditio-activitas.mjs';
import {multiplexReport} from './traditio-multiplex.mjs';
import {compareImitation} from './imitatio.mjs';
const check=b=>{if(!b)throw RangeError('TRANSMISSIO boundary');};
const cp=structuredClone;
export function hybridDemonstration(cultura,imitation,h,tick,creationId,sequence,subject,physiology,policy){
 check(cultura?.observer===imitation?.observer&&h?.observer===imitation?.observer);
 const entry=culturaRealizations(cultura,imitation,tick).find(r=>r.creation.id===creationId);
 if(!entry||!entry.observedMatches.some(m=>m.sequence===sequence&&m.lastTick<tick))return null;
 const proposal=demonstrationProposal(imitation,h,tick,sequence,subject,physiology,policy);
 return proposal?{...proposal,creationId,origins:cp(entry.creation.proposal.origins),interpretation:'private voluntary demonstration hypothesis; no broadcast or transmission claimed'}:null;
}
export function reconstructObservedPractice(imitation,h,tick,model,physiology,policy){
 return traditionReconstruction(imitation,h,tick,model,physiology,policy);
}
export function reviewObservedPractice(imitation,tick,model,realization){return compareImitation(imitation,tick,model,realization);}
export function transmissionReport(multiplex,history,options={}){
 const g=multiplexReport(multiplex,history),byId=new Map(g.nodes.map(n=>[n.id,n])),hybrids=new Set(multiplex.associations.map(e=>e.destination)),descendants=new Set();
 const chronology=[...history.performances].sort((a,b)=>a.firstTick-b.firstTick||a.id.localeCompare(b.id));
 for(const p of chronology){const n=byId.get(p.id);if(hybrids.has(n.id)||n.parents.some(id=>descendants.has(id)))descendants.add(n.id);}
 const rows=g.nodes.filter(n=>descendants.has(n.id));
 return {tick:history.tick,hybridCount:hybrids.size,descendantCount:rows.length-hybrids.size,performances:rows,returns:traditionReport(history,options).returns.filter(r=>descendants.has(r.current)),interpretation:'corroborated historical cultural associations; no automatic inheritance or proof of biological generation'};
}

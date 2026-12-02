import {ZetaGameBridge} from 'zeta-evolution-framework/game-bridge';
const world=new ZetaGameBridge({worldId:'external-game',config:{seed:27}});
const agent=world.observe().agents[0];
console.log('Capabilities:',world.capabilities());
console.log('Emission:',world.emitInfluence({eventId:'player-1',origin:'player',agentId:agent.id,channel:'action-suggestion',action:'explore',intensity:0.6,duration:12}));
const twin=ZetaGameBridge.restore(world.checkpoint());
for(let i=0;i<3;i++){const a=world.step(4),b=twin.step(4);if(JSON.stringify(a)!==JSON.stringify(b))throw Error('Replay mismatch'); console.log('Tick:',a.tick,'agent:',a.agents.find(x=>x.id===agent.id));}
console.log('Final event:',world.event('player-1'));

import assert from 'node:assert/strict';
import {ZetaClient,createSessionProtocol,agentDelta} from '../src/sdk.js';
const client=new ZetaClient(createSessionProtocol(),{prefix:'reference-game'});
await client.call('init',{worldId:'reference-game',config:{seed:27,width:3,height:3,initialPopulation:24,maxPopulation:80,maxTicks:256}});
await client.call('enableEvolution',{policy:'psi-gap-zeta'});await client.call('enableDynamics');await client.call('enableDiscovery',{policy:'random'});
await client.call('setFluidField',{cell:0,fluid:{density:998,viscosity:.001,temperature:293.15,velocity:[.2,0,0]}});
const before=await client.call('observe');await client.call('emitInfluence',{eventId:'psi-1',origin:'player',agentId:before.agents[0].id,channel:'psi',intensity:.8,duration:40});
const after=await client.call('step',{n:32});const delta=agentDelta(before,after);const save=await client.call('exportSave');await client.call('replaySave',{save});assert.deepEqual(await client.call('checkpoint'),save.checkpoint);console.log(JSON.stringify({tick:after.tick,created:delta.created.length,updated:delta.updated.length,removed:delta.removed.length,journal:save.journal.length,verified:true}));

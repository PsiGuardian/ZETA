import {createGameProtocol} from './game-bridge.js';
const handle=createGameProtocol();
self.addEventListener('message',e=>self.postMessage(handle(e.data)));

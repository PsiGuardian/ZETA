import {createSessionProtocol} from './sdk.js';
const handle=createSessionProtocol();
self.addEventListener('message',e=>self.postMessage(handle(e.data)));

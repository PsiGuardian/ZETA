import {createProtocol} from './protocol.js';
const handle=createProtocol();
self.addEventListener('message',event=>self.postMessage(handle(event.data)));

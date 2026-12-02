// Trusted local process transport, one world per process, no public network listener.
import {createInterface} from 'node:readline';
import {createSessionProtocol} from '../src/sdk.js';
const handle=createSessionProtocol();
for await(const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
 let response;try{if(Buffer.byteLength(line)>16*1024*1024)throw Error('Message too large');response=handle(JSON.parse(line));}catch(e){response={id:null,apiVersion:1,ok:false,error:String(e.message??e)};}
 if(!process.stdout.write(JSON.stringify(response)+'\n'))await new Promise(r=>process.stdout.once('drain',r));
}

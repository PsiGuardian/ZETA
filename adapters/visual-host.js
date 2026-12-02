import {agentDelta} from '../src/sdk.js';
/** Adapter for any scene graph (Three.js, Babylon, custom). Host owns meshes only.
 * Call reset after loading a different snapshot, even at the same tick. */
export class VisualHost {
 #previous=null; #objects=new Map(); #callbacks;
 constructor(callbacks){for(const k of ['create','update','remove'])if(typeof callbacks[k]!=='function')throw Error('Missing callback '+k);this.#callbacks=callbacks;}
 apply(observation){const d=agentDelta(this.#previous,observation);for(const id of d.removed){this.#callbacks.remove(this.#objects.get(id),id);this.#objects.delete(id);}for(const a of d.created)this.#objects.set(a.id,this.#callbacks.create(a));for(const a of d.updated)this.#callbacks.update(this.#objects.get(a.id),a);this.#previous=structuredClone(observation);return d;}
 reset(){for(const [id,obj] of this.#objects)this.#callbacks.remove(obj,id);this.#objects.clear();this.#previous=null;}
}

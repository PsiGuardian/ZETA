// Subjective scalar observations only; no access to the world or audit provenance.
const token = x => typeof x === 'string' && x.length > 0 && x.length <= 128;
const tick = x => Number.isSafeInteger(x) && x >= 0;
export class Perceptio {
  #rows = []; #last = -1; #limit; #observer;
  constructor(observer, limit = 64) {
    if (!token(observer) || !Number.isSafeInteger(limit) || limit < 1 || limit > 4096) throw new RangeError('PERCEPTIO configuration');
    this.#observer = observer; this.#limit = limit;
  }
  observe(input) {
    const {id, observer, subject, property, unit, value, uncertainty, observedTick} = input ?? {};
    if (![id, observer, subject, property, unit].every(token) || observer !== this.#observer || !tick(observedTick) || !Number.isFinite(value) || !Number.isFinite(uncertainty) || uncertainty < 0) throw new RangeError('PERCEPTIO observation');
    if (observedTick < this.#last) throw new RangeError('PERCEPTIO stale observation');
    if (this.#rows.some(r => r.id === id)) return false;
    this.#rows.push({id, observer, subject, property, unit, value, uncertainty, observedTick});
    this.#last = observedTick;
    if (this.#rows.length > this.#limit) this.#rows.shift();
    return true;
  }
  observations() { return this.#rows.map(r => ({...r})); }
  latest(subject, property, unit) {
    const r = this.#rows.findLast(r => r.subject === subject && r.property === property && r.unit === unit);
    return r ? {...r} : null;
  }
}

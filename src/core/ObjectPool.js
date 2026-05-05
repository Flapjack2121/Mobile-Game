// Generic object pool. Caller supplies a factory and a reset hook.
// Active objects are tracked in `active`; iterate over that for updates/draws.
export class ObjectPool {
  constructor(factory, reset, initialSize = 0) {
    this.factory = factory;
    this.reset = reset;
    this.free = [];
    this.active = [];
    for (let i = 0; i < initialSize; i++) this.free.push(factory());
  }

  acquire(...args) {
    const obj = this.free.pop() ?? this.factory();
    this.reset(obj, ...args);
    obj._alive = true;
    this.active.push(obj);
    return obj;
  }

  release(obj) {
    obj._alive = false;
  }

  // Compact active list, releasing dead objects back into the free pool.
  // Call once per frame after updates.
  sweep() {
    let writeIdx = 0;
    for (let i = 0; i < this.active.length; i++) {
      const obj = this.active[i];
      if (obj._alive) {
        this.active[writeIdx++] = obj;
      } else {
        this.free.push(obj);
      }
    }
    this.active.length = writeIdx;
  }

  clear() {
    for (const o of this.active) {
      o._alive = false;
      this.free.push(o);
    }
    this.active.length = 0;
  }
}

// Wave director — reads the spawn timeline and pulls enemies from the pool.
import { SPAWN_TIMELINE, BOSS_TIMELINE } from "../data/enemies.js";

export class Spawner {
  constructor(enemyPool) {
    this.enemyPool = enemyPool;
    this.accumulators = SPAWN_TIMELINE.map(() => 0);
    this.bossesSpawned = new Set();
  }

  reset() {
    this.accumulators = SPAWN_TIMELINE.map(() => 0);
    this.bossesSpawned.clear();
  }

  update(dt, runTime, player, viewportW, viewportH) {
    for (let i = 0; i < SPAWN_TIMELINE.length; i++) {
      const wave = SPAWN_TIMELINE[i];
      if (runTime < wave.startTime || runTime > wave.endTime) continue;
      this.accumulators[i] += dt * wave.ratePerSec;
      while (this.accumulators[i] >= 1) {
        this.accumulators[i] -= 1;
        this._spawnAtEdge(wave.type, player, viewportW, viewportH);
      }
    }
    for (const boss of BOSS_TIMELINE) {
      if (runTime >= boss.time && !this.bossesSpawned.has(boss.time)) {
        this.bossesSpawned.add(boss.time);
        this._spawnAtEdge(boss.type, player, viewportW, viewportH);
      }
    }
  }

  _spawnAtEdge(type, player, w, h) {
    // Spawn just outside the visible viewport on a random edge.
    const margin = 60;
    const halfW = w / 2 + margin;
    const halfH = h / 2 + margin;
    const edge = Math.floor(Math.random() * 4);
    let dx = 0, dy = 0;
    if (edge === 0) { dx = -halfW; dy = (Math.random() * 2 - 1) * halfH; }
    if (edge === 1) { dx = halfW;  dy = (Math.random() * 2 - 1) * halfH; }
    if (edge === 2) { dx = (Math.random() * 2 - 1) * halfW; dy = -halfH; }
    if (edge === 3) { dx = (Math.random() * 2 - 1) * halfW; dy = halfH; }
    this.enemyPool.acquire(type, player.x + dx, player.y + dy);
  }
}

// Combat scene — owns all in-run state. The GameManager activates/deactivates it.
import { Player } from "./Player.js";
import { ObjectPool } from "../core/ObjectPool.js";
import {
  createEnemy, resetEnemy, updateEnemy, drawEnemy, damageEnemy
} from "./Enemy.js";
import {
  createProjectile, resetProjectile, updateProjectile, drawProjectile,
  createEnemyShot, resetEnemyShot, drawEnemyShot
} from "./Projectile.js";
import { createGem, resetGem, drawGem } from "./XPGem.js";
import { Spawner } from "./Spawner.js";
import { AbilitySystem } from "./AbilitySystem.js";
import { distSq, normalize } from "../core/Vec2.js";
import { events } from "../core/EventBus.js";
import { input } from "../core/Input.js";
import { RUN_DURATION } from "../data/enemies.js";

export class CombatScene {
  constructor() {
    this.player = new Player();

    this.enemyPool = new ObjectPool(
      createEnemy,
      (e, type, x, y) => resetEnemy(e, type, x, y),
      48
    );
    this.projPool = new ObjectPool(
      createProjectile,
      (p, x, y, vx, vy, dmg, color, glow) => resetProjectile(p, x, y, vx, vy, dmg, color, glow),
      80
    );
    this.enemyShotPool = new ObjectPool(
      createEnemyShot,
      (p, x, y, vx, vy, dmg, radius) => resetEnemyShot(p, x, y, vx, vy, dmg, radius),
      24
    );
    this.gemPool = new ObjectPool(
      createGem,
      (g, x, y, value) => resetGem(g, x, y, value),
      32
    );

    this.spawner = new Spawner(this.enemyPool);
    this.abilities = new AbilitySystem(this.player, this.enemyPool, this.projPool);

    // Run state
    this.runTime = 0;
    this.kills = 0;
    this.timeScale = 1;
    this.shake = 0;
    this.particles = []; // simple death bursts
    this.pendingLevelUps = 0;

    this.viewport = { w: 800, h: 600 };
  }

  begin(spirit) {
    this.player = new Player();
    this.player.applySpirit(spirit);
    this.abilities = new AbilitySystem(this.player, this.enemyPool, this.projPool);

    this.enemyPool.clear();
    this.projPool.clear();
    this.enemyShotPool.clear();
    this.gemPool.clear();
    this.spawner.reset();
    this.runTime = 0;
    this.kills = 0;
    this.timeScale = 1;
    this.shake = 0;
    this.particles.length = 0;
    this.pendingLevelUps = 0;
  }

  consumePendingLevelUp() {
    if (this.pendingLevelUps > 0) {
      this.pendingLevelUps -= 1;
      return true;
    }
    return false;
  }

  update(dt) {
    if (this.timeScale < 1) {
      this.timeScale = Math.min(1, this.timeScale + dt * 2);
    }
    const sdt = dt * this.timeScale;
    this.runTime += sdt;

    this.player.update(sdt);
    this.spawner.update(sdt, this.runTime, this.player, this.viewport.w, this.viewport.h);
    this.abilities.update(sdt);

    // Update enemies + handle player contact damage.
    const enemies = this.enemyPool.active;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e._alive) continue;
      updateEnemy(e, sdt, this.player, this.enemyShotPool);
      const reach = e.radius + this.player.radius;
      if (distSq(e.x, e.y, this.player.x, this.player.y) < reach * reach && e.contactTimer <= 0) {
        this.player.takeDamage(e.damage);
        e.contactTimer = e.contactCooldown;
        this.shake = Math.max(this.shake, 4);
      }
    }

    // Projectiles vs enemies.
    const projs = this.projPool.active;
    for (let i = 0; i < projs.length; i++) {
      const p = projs[i];
      if (!p._alive) continue;
      updateProjectile(p, sdt);
      // Cull off-screen relative to player.
      if (Math.abs(p.x - this.player.x) > this.viewport.w || Math.abs(p.y - this.player.y) > this.viewport.h) {
        p._alive = false;
        continue;
      }
      for (let j = 0; j < enemies.length; j++) {
        const e = enemies[j];
        if (!e._alive) continue;
        const r = e.radius + p.radius;
        if (distSq(p.x, p.y, e.x, e.y) < r * r) {
          const killed = damageEnemy(e, p.dmg);
          if (killed) this._onEnemyKilled(e);
          if (p.pierce > 0) { p.pierce -= 1; }
          else { p._alive = false; }
          break;
        }
      }
    }

    // Enemy shots vs player.
    const eshots = this.enemyShotPool.active;
    for (let i = 0; i < eshots.length; i++) {
      const s = eshots[i];
      if (!s._alive) continue;
      s.x += s.vx * sdt; s.y += s.vy * sdt; s.life -= sdt;
      if (s.life <= 0) { s._alive = false; continue; }
      const r = s.radius + this.player.radius;
      if (distSq(s.x, s.y, this.player.x, this.player.y) < r * r) {
        this.player.takeDamage(s.dmg);
        s._alive = false;
        this.shake = Math.max(this.shake, 4);
      }
    }

    // Gems — magnet to player, pickup.
    const gems = this.gemPool.active;
    const magnetRange = 90 * this.player.passives.magnet_mult;
    const magnetSq = magnetRange * magnetRange;
    for (let i = 0; i < gems.length; i++) {
      const g = gems[i];
      if (!g._alive) continue;
      const dSq = distSq(g.x, g.y, this.player.x, this.player.y);
      if (dSq < magnetSq) {
        const n = normalize(this.player.x - g.x, this.player.y - g.y);
        const speed = 280 + (1 - dSq / magnetSq) * 220;
        g.x += n.x * speed * sdt;
        g.y += n.y * speed * sdt;
      }
      const pickup = (this.player.radius + g.radius) * (this.player.radius + g.radius);
      if (dSq < pickup) {
        this._gainXP(g.value);
        g._alive = false;
      }
    }

    // Particles.
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * sdt;
      pt.y += pt.vy * sdt;
      pt.vx *= 0.92;
      pt.vy *= 0.92;
      pt.life -= sdt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    if (this.shake > 0) this.shake = Math.max(0, this.shake - sdt * 30);

    this.enemyPool.sweep();
    this.projPool.sweep();
    this.enemyShotPool.sweep();
    this.gemPool.sweep();

    // End conditions.
    if (this.player.hp <= 0) {
      events.emit("run:end", { won: false, kills: this.kills, time: this.runTime, hp: 0 });
    } else if (this.runTime >= RUN_DURATION) {
      events.emit("run:end", { won: true, kills: this.kills, time: this.runTime, hp: this.player.hp });
    }
  }

  _onEnemyKilled(e) {
    this.kills += 1;
    this.gemPool.acquire(e.x, e.y, e.xp);
    // Burst.
    for (let k = 0; k < 6; k++) {
      const a = Math.random() * Math.PI * 2;
      const s = 80 + Math.random() * 100;
      this.particles.push({
        x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 0.4, color: e.color
      });
    }
    if (e.type === "elite") this.shake = Math.max(this.shake, 10);
  }

  _gainXP(value) {
    const p = this.player;
    p.xp += value;
    while (p.xp >= p.xpToNext) {
      p.xp -= p.xpToNext;
      p.level += 1;
      p.xpToNext = Math.round(5 + p.level * 4 + Math.pow(p.level, 1.4));
      this.pendingLevelUps += 1;
      this.timeScale = 0.15; // Brief slow-mo on level up.
    }
    if (this.pendingLevelUps > 0) {
      events.emit("levelup");
    }
  }

  draw(ctx, viewportW, viewportH) {
    this.viewport.w = viewportW;
    this.viewport.h = viewportH;

    ctx.save();

    // Camera follows player; apply screen shake.
    const sx = (Math.random() - 0.5) * this.shake;
    const sy = (Math.random() - 0.5) * this.shake;
    ctx.translate(viewportW / 2 - this.player.x + sx, viewportH / 2 - this.player.y + sy);

    // Grid floor.
    this._drawGrid(ctx);

    // Pools.
    this.abilities.drawPools(ctx);

    // Gems.
    for (const g of this.gemPool.active) if (g._alive) drawGem(ctx, g);

    // Enemies.
    for (const e of this.enemyPool.active) if (e._alive) drawEnemy(ctx, e);

    // Particles.
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const pt of this.particles) {
      const alpha = Math.max(0, pt.life / 0.4);
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Projectiles.
    for (const p of this.projPool.active) if (p._alive) drawProjectile(ctx, p);
    for (const s of this.enemyShotPool.active) if (s._alive) drawEnemyShot(ctx, s);

    // Player + orbit shields.
    this.abilities.drawShields(ctx);
    this.player.draw(ctx);

    // Lightning overlay (last, so it's on top).
    this.abilities.drawLightning(ctx);

    ctx.restore();
  }

  _drawGrid(ctx) {
    const gridSize = 64;
    const camLeft = this.player.x - this.viewport.w / 2 - gridSize;
    const camTop = this.player.y - this.viewport.h / 2 - gridSize;
    const camRight = this.player.x + this.viewport.w / 2 + gridSize;
    const camBot = this.player.y + this.viewport.h / 2 + gridSize;
    const startX = Math.floor(camLeft / gridSize) * gridSize;
    const startY = Math.floor(camTop / gridSize) * gridSize;
    ctx.strokeStyle = "rgba(95,255,224,0.06)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = startX; x <= camRight; x += gridSize) {
      ctx.moveTo(x, camTop);
      ctx.lineTo(x, camBot);
    }
    for (let y = startY; y <= camBot; y += gridSize) {
      ctx.moveTo(camLeft, y);
      ctx.lineTo(camRight, y);
    }
    ctx.stroke();
  }
}

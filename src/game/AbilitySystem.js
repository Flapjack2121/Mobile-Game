// Drives the player's owned weapons each tick: basic shot, chain lightning,
// orbital shields, alchemical pools. Also handles drawing for the latter two.
import { distSq, normalize } from "../core/Vec2.js";
import { nearestEnemy } from "./Player.js";
import { resetProjectile } from "./Projectile.js";
import { damageEnemy } from "./Enemy.js";

export class AbilitySystem {
  constructor(player, enemyPool, projPool) {
    this.player = player;
    this.enemyPool = enemyPool;
    this.projPool = projPool;
    this.pools = []; // alchemical pools on the ground
    this.lightningStrikes = []; // visual flashes
  }

  reset() {
    this.pools.length = 0;
    this.lightningStrikes.length = 0;
  }

  update(dt) {
    const p = this.player;
    const cdr = p.passives.cdr;
    const dmgMult = p.passives.dmg_mult * p.spiritModifiers.dmg_mult;
    const fireRate = p.basic.fireRate * p.spiritModifiers.fire_rate_mult;
    const enemies = this.enemyPool.active;

    // ---- Basic auto-shot ----
    p.basic.cooldown -= dt;
    if (p.basic.cooldown <= 0) {
      const target = nearestEnemy(p, enemies, p.basic.range);
      if (target) {
        const aim = normalize(target.x - p.x, target.y - p.y);
        const proj = this.projPool.acquire(
          p.x, p.y,
          aim.x * p.basic.projSpeed,
          aim.y * p.basic.projSpeed,
          p.basic.dmg * dmgMult,
          "#5fffe0",
          "rgba(95,255,224,0.6)"
        );
        p.basic.cooldown = (1 / fireRate) * cdr;
      } else {
        p.basic.cooldown = 0.1;
      }
    }

    // ---- Chain Lightning ----
    if (p.weapons.chain_lightning) {
      const w = p.weapons.chain_lightning;
      p.lightningTimer -= dt;
      if (p.lightningTimer <= 0) {
        const first = nearestEnemy(p, enemies, w.range);
        if (first) {
          this._chainLightning(first, w, dmgMult);
          p.lightningTimer = w.cooldown * cdr;
        } else {
          p.lightningTimer = 0.2;
        }
      }
    }

    // ---- Orbital Shields ----
    if (p.weapons.orbital_shields) {
      const w = p.weapons.orbital_shields;
      p.orbital.angle += dt * w.speed;
      const dmg = w.dmg * dmgMult * dt; // continuous-tick damage on contact
      for (let i = 0; i < w.count; i++) {
        const a = p.orbital.angle + (i * Math.PI * 2) / w.count;
        const ox = p.x + Math.cos(a) * w.radius;
        const oy = p.y + Math.sin(a) * w.radius;
        const r = 14;
        const rSq = (r + 12) * (r + 12);
        for (let j = 0; j < enemies.length; j++) {
          const e = enemies[j];
          if (!e._alive) continue;
          if (distSq(ox, oy, e.x, e.y) < rSq) {
            damageEnemy(e, dmg);
          }
        }
      }
    }

    // ---- Alchemical Pools ----
    if (p.weapons.alchemical_pools) {
      const w = p.weapons.alchemical_pools;
      p.poolTimer -= dt;
      if (p.poolTimer <= 0) {
        this.pools.push({ x: p.x, y: p.y, radius: w.radius, dps: w.dps * dmgMult, life: w.duration });
        p.poolTimer = w.cooldown * cdr;
      }
    }
    // Tick existing pools.
    for (let i = this.pools.length - 1; i >= 0; i--) {
      const pool = this.pools[i];
      pool.life -= dt;
      const rSq = pool.radius * pool.radius;
      for (let j = 0; j < enemies.length; j++) {
        const e = enemies[j];
        if (!e._alive) continue;
        if (distSq(pool.x, pool.y, e.x, e.y) < rSq) {
          damageEnemy(e, pool.dps * dt);
        }
      }
      if (pool.life <= 0) this.pools.splice(i, 1);
    }

    // Decay lightning visuals.
    for (let i = this.lightningStrikes.length - 1; i >= 0; i--) {
      this.lightningStrikes[i].life -= dt;
      if (this.lightningStrikes[i].life <= 0) this.lightningStrikes.splice(i, 1);
    }
  }

  _chainLightning(first, w, dmgMult) {
    const enemies = this.enemyPool.active;
    const visited = new Set();
    let current = first;
    const points = [{ x: this.player.x, y: this.player.y }];
    for (let jump = 0; jump <= w.jumps; jump++) {
      if (!current || !current._alive) break;
      visited.add(current);
      damageEnemy(current, w.dmg * dmgMult);
      points.push({ x: current.x, y: current.y });
      // Find next nearest unvisited within 160px.
      let bestSq = 160 * 160;
      let next = null;
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (!e._alive || visited.has(e)) continue;
        const dSq = distSq(current.x, current.y, e.x, e.y);
        if (dSq < bestSq) { bestSq = dSq; next = e; }
      }
      current = next;
    }
    this.lightningStrikes.push({ points, life: 0.18 });
  }

  drawPools(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const pool of this.pools) {
      const alpha = Math.min(1, pool.life / 1.5);
      const grad = ctx.createRadialGradient(pool.x, pool.y, 0, pool.x, pool.y, pool.radius);
      grad.addColorStop(0, `rgba(255,138,61,${0.45 * alpha})`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pool.x, pool.y, pool.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawShields(ctx) {
    const p = this.player;
    if (!p.weapons.orbital_shields) return;
    const w = p.weapons.orbital_shields;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < w.count; i++) {
      const a = p.orbital.angle + (i * Math.PI * 2) / w.count;
      const ox = p.x + Math.cos(a) * w.radius;
      const oy = p.y + Math.sin(a) * w.radius;
      const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, 26);
      grad.addColorStop(0, "rgba(157,107,255,0.9)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ox, oy, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#d6c1ff";
      ctx.beginPath();
      ctx.arc(ox, oy, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawLightning(ctx) {
    if (this.lightningStrikes.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const strike of this.lightningStrikes) {
      const alpha = Math.min(1, strike.life / 0.18);
      ctx.strokeStyle = `rgba(95,255,224,${alpha})`;
      ctx.lineWidth = 3;
      ctx.shadowColor = "#5fffe0";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(strike.points[0].x, strike.points[0].y);
      for (let i = 1; i < strike.points.length; i++) {
        const prev = strike.points[i - 1];
        const cur = strike.points[i];
        const mx = (prev.x + cur.x) / 2 + (Math.random() - 0.5) * 18;
        const my = (prev.y + cur.y) / 2 + (Math.random() - 0.5) * 18;
        ctx.lineTo(mx, my);
        ctx.lineTo(cur.x, cur.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

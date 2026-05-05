// Player entity. Holds combat stats, equipped abilities, and weapon timers.
import { input } from "../core/Input.js";
import { distSq, normalize } from "../core/Vec2.js";

export class Player {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.radius = 14;
    this.maxHp = 100;
    this.hp = 100;
    this.baseSpeed = 220;
    this.invuln = 0;

    // XP / level state
    this.xp = 0;
    this.level = 1;
    this.xpToNext = 5;

    // Weapons & passives
    this.basic = { cooldown: 0, fireRate: 2.4, dmg: 12, projSpeed: 520, range: 460 };
    this.weapons = {};   // populated by AbilitySystem
    this.passives = { dmg_mult: 1, move_mult: 1, magnet_mult: 1, cdr: 1 };

    this.spiritModifiers = { dmg_mult: 1, hp_mult: 1, fire_rate_mult: 1 };

    this.takenAbilities = {}; // id -> level
    this.orbital = { angle: 0 };
    this.poolTimer = 0;
    this.lightningTimer = 0;
  }

  applySpirit(spirit) {
    this.spiritModifiers = { ...spirit.modifiers };
    this.maxHp = Math.round(spirit.base_stats.hp * this.spiritModifiers.hp_mult);
    this.hp = this.maxHp;
  }

  takeDamage(dmg) {
    if (this.invuln > 0) return;
    this.hp -= dmg;
    this.invuln = 0.5;
  }

  update(dt) {
    const speed = this.baseSpeed * this.passives.move_mult;
    this.x += input.direction.x * input.magnitude * speed * dt;
    this.y += input.direction.y * input.magnitude * speed * dt;
    if (this.invuln > 0) this.invuln -= dt;
  }

  draw(ctx) {
    const flicker = this.invuln > 0 && Math.floor(performance.now() / 60) % 2 === 0;
    if (flicker) return;
    ctx.save();
    // Aura.
    ctx.globalCompositeOperation = "lighter";
    const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius * 3);
    grad.addColorStop(0, "rgba(95,255,224,0.55)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#f4f1ff";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#5fffe0";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Find the nearest live enemy using squared distance (FastDistance).
export function nearestEnemy(player, enemies, maxRange) {
  const maxSq = maxRange * maxRange;
  let bestSq = maxSq;
  let best = null;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (!e._alive) continue;
    const dSq = distSq(player.x, player.y, e.x, e.y);
    if (dSq < bestSq) { bestSq = dSq; best = e; }
  }
  return best;
}

// Pooled enemy entity with three behaviors: swarm, circle, elite.
import { ENEMIES } from "../data/enemies.js";
import { distSq, normalize } from "../core/Vec2.js";

export function createEnemy() {
  return {
    type: "swarmer",
    x: 0, y: 0, vx: 0, vy: 0,
    hp: 0, maxHp: 0,
    radius: 12, speed: 90, damage: 8, contactCooldown: 0.5,
    contactTimer: 0,
    color: "#ff5dbe", glow: "rgba(255,93,190,0.45)",
    behavior: "swarm",
    xp: 1,
    state: "idle",          // for elite: idle | telegraph | dash
    stateTimer: 0,
    dashDir: { x: 0, y: 0 },
    dashSpeed: 0,
    rangedTimer: 0,
    rangedConfig: null,
    angle: 0,
    _alive: false,
    _hitFlash: 0
  };
}

export function resetEnemy(e, type, x, y) {
  const def = ENEMIES[type];
  e.type = type;
  e.x = x; e.y = y; e.vx = 0; e.vy = 0;
  e.hp = def.hp; e.maxHp = def.hp;
  e.radius = def.radius; e.speed = def.speed;
  e.damage = def.damage; e.contactCooldown = def.contactCooldown;
  e.contactTimer = 0;
  e.color = def.color; e.glow = def.glow;
  e.behavior = def.behavior;
  e.xp = def.xp;
  e.state = "idle";
  e.stateTimer = 0;
  e.rangedTimer = def.rangedAttack ? Math.random() * 1.2 : 0;
  e.rangedConfig = def.rangedAttack || null;
  e.dashSpeed = def.dashSpeed || 0;
  e.angle = Math.random() * Math.PI * 2;
  e._hitFlash = 0;
}

export function damageEnemy(e, dmg) {
  e.hp -= dmg;
  e._hitFlash = 0.08;
  if (e.hp <= 0) {
    e._alive = false;
    return true;
  }
  return false;
}

export function updateEnemy(e, dt, player, enemyShotPool) {
  if (e._hitFlash > 0) e._hitFlash -= dt;
  e.contactTimer -= dt;

  switch (e.behavior) {
    case "swarm": {
      const n = normalize(player.x - e.x, player.y - e.y);
      e.vx = n.x * e.speed;
      e.vy = n.y * e.speed;
      break;
    }
    case "circle": {
      // Maintain distance ~220px from player while orbiting.
      const desired = 220;
      const dx = player.x - e.x, dy = player.y - e.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const radial = (d - desired) / 80; // approach if too far, retreat if too close
      const tx = dx / d * radial;
      const ty = dy / d * radial;
      // Tangent component for the orbit.
      const ox = -dy / d;
      const oy = dx / d;
      e.vx = (tx + ox * 0.7) * e.speed;
      e.vy = (ty + oy * 0.7) * e.speed;
      // Ranged shot.
      if (e.rangedConfig) {
        e.rangedTimer -= dt;
        if (e.rangedTimer <= 0) {
          const cfg = e.rangedConfig;
          const aim = normalize(player.x - e.x, player.y - e.y);
          const shot = enemyShotPool.acquire(
            e.x, e.y,
            aim.x * cfg.projectileSpeed,
            aim.y * cfg.projectileSpeed,
            cfg.projectileDmg,
            cfg.projectileRadius
          );
          e.rangedTimer = cfg.cooldown;
        }
      }
      break;
    }
    case "elite": {
      e.stateTimer -= dt;
      if (e.state === "idle") {
        const n = normalize(player.x - e.x, player.y - e.y);
        e.vx = n.x * e.speed * 0.6;
        e.vy = n.y * e.speed * 0.6;
        if (distSq(e.x, e.y, player.x, player.y) < 320 * 320) {
          e.state = "telegraph";
          e.stateTimer = ENEMIES.elite.dashTelegraph;
          e.dashDir = normalize(player.x - e.x, player.y - e.y);
          e.vx = 0; e.vy = 0;
        }
      } else if (e.state === "telegraph") {
        e.vx = 0; e.vy = 0;
        if (e.stateTimer <= 0) {
          e.state = "dash";
          e.stateTimer = 0.45;
        }
      } else if (e.state === "dash") {
        e.vx = e.dashDir.x * e.dashSpeed;
        e.vy = e.dashDir.y * e.dashSpeed;
        if (e.stateTimer <= 0) {
          e.state = "idle";
          e.stateTimer = 1.0;
        }
      }
      break;
    }
  }

  e.x += e.vx * dt;
  e.y += e.vy * dt;
  e.angle += dt * 2;
}

export function drawEnemy(ctx, e) {
  ctx.save();
  // Glow.
  ctx.globalCompositeOperation = "lighter";
  const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.radius * 2.4);
  grad.addColorStop(0, e.glow);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(e.x, e.y, e.radius * 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalCompositeOperation = "source-over";
  // Telegraph indicator for elite dash.
  if (e.behavior === "elite" && e.state === "telegraph") {
    ctx.strokeStyle = "rgba(255,90,90,0.9)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.lineTo(e.x + e.dashDir.x * 240, e.y + e.dashDir.y * 240);
    ctx.stroke();
  }

  // Body — silhouette with glowing eyes.
  ctx.fillStyle = e._hitFlash > 0 ? "#ffffff" : "#0a0816";
  ctx.beginPath();
  ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
  ctx.fill();

  if (e._hitFlash <= 0) {
    ctx.fillStyle = e.color;
    const eyeR = Math.max(1.5, e.radius * 0.18);
    const off = e.radius * 0.35;
    ctx.beginPath();
    ctx.arc(e.x - off, e.y - off * 0.4, eyeR, 0, Math.PI * 2);
    ctx.arc(e.x + off, e.y - off * 0.4, eyeR, 0, Math.PI * 2);
    ctx.fill();
  }

  // HP bar for tougher enemies.
  if (e.maxHp > 30) {
    const w = e.radius * 2;
    const h = 3;
    const ratio = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(e.x - w / 2, e.y - e.radius - 8, w, h);
    ctx.fillStyle = "#ff5b6b";
    ctx.fillRect(e.x - w / 2, e.y - e.radius - 8, w * ratio, h);
  }
  ctx.restore();
}

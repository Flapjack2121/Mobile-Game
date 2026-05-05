// Player projectile (basic auto-shot). Pooled.
export function createProjectile() {
  return {
    x: 0, y: 0, vx: 0, vy: 0,
    radius: 5, dmg: 10, speed: 480, life: 1.6,
    color: "#5fffe0", glow: "rgba(95,255,224,0.6)",
    pierce: 0, _alive: false
  };
}

export function resetProjectile(p, x, y, vx, vy, dmg, color, glow) {
  p.x = x; p.y = y; p.vx = vx; p.vy = vy;
  p.dmg = dmg; p.life = 1.6; p.pierce = 0;
  p.color = color || "#5fffe0";
  p.glow = glow || "rgba(95,255,224,0.6)";
}

export function updateProjectile(p, dt) {
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.life -= dt;
  if (p.life <= 0) p._alive = false;
}

export function drawProjectile(ctx, p) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3);
  grad.addColorStop(0, p.color);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Enemy projectile.
export function createEnemyShot() {
  return { x: 0, y: 0, vx: 0, vy: 0, radius: 6, dmg: 10, life: 3.5, _alive: false };
}
export function resetEnemyShot(p, x, y, vx, vy, dmg, radius) {
  p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.dmg = dmg; p.radius = radius; p.life = 3.5;
}
export function drawEnemyShot(ctx, p) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3);
  grad.addColorStop(0, "#ff8a3d");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffd1a3";
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// XP pickups dropped by slain enemies. They drift toward the player when in magnet range.
export function createGem() {
  return { x: 0, y: 0, value: 1, radius: 6, _alive: false };
}
export function resetGem(g, x, y, value) {
  g.x = x; g.y = y; g.value = value;
  g.radius = value >= 5 ? 9 : 6;
}
export function drawGem(ctx, g) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const color = g.value >= 5 ? "#ff8a3d" : "#5fffe0";
  const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.radius * 2.5);
  grad.addColorStop(0, color);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(g.x, g.y, g.radius * 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  const r = g.radius;
  ctx.moveTo(g.x, g.y - r);
  ctx.lineTo(g.x + r, g.y);
  ctx.lineTo(g.x, g.y + r);
  ctx.lineTo(g.x - r, g.y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

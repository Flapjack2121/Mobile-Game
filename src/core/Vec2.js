// Tiny vector helpers. Game logic uses plain {x,y} objects; these are stateless utilities.

export function distSq(ax, ay, bx, by) {
  const dx = ax - bx, dy = ay - by;
  return dx * dx + dy * dy;
}

// "FastDistance" — squared comparison helper. Avoid sqrt unless you need the actual distance.
export function withinRange(ax, ay, bx, by, range) {
  const dx = ax - bx, dy = ay - by;
  return dx * dx + dy * dy <= range * range;
}

export function dist(ax, ay, bx, by) {
  const dx = ax - bx, dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

export function normalize(dx, dy) {
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  return { x: dx / len, y: dy / len };
}

export function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function rand(lo, hi) { return lo + Math.random() * (hi - lo); }
export function randInt(lo, hi) { return Math.floor(lo + Math.random() * (hi - lo + 1)); }

export function angleBetween(ax, ay, bx, by) {
  return Math.atan2(by - ay, bx - ax);
}

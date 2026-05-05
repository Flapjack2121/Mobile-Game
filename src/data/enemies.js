// Enemy archetypes — combat difficulty escalates by mixing types in waves.
export const ENEMIES = {
  swarmer: {
    id: "swarmer",
    hp: 14,
    speed: 95,
    radius: 11,
    damage: 8,
    contactCooldown: 0.6,
    xp: 1,
    color: "#ff5dbe",
    glow: "rgba(255,93,190,0.45)",
    behavior: "swarm"
  },
  tank: {
    id: "tank",
    hp: 90,
    speed: 50,
    radius: 20,
    damage: 18,
    contactCooldown: 0.8,
    xp: 5,
    color: "#9d6bff",
    glow: "rgba(157,107,255,0.45)",
    behavior: "swarm"
  },
  spitter: {
    id: "spitter",
    hp: 28,
    speed: 60,
    radius: 13,
    damage: 12,
    contactCooldown: 0.8,
    xp: 3,
    color: "#ff8a3d",
    glow: "rgba(255,138,61,0.45)",
    behavior: "circle",
    rangedAttack: { cooldown: 2.4, projectileSpeed: 220, projectileDmg: 10, projectileRadius: 6 }
  },
  elite: {
    id: "elite",
    hp: 220,
    speed: 70,
    radius: 26,
    damage: 30,
    contactCooldown: 1.0,
    xp: 25,
    color: "#5fffe0",
    glow: "rgba(95,255,224,0.55)",
    behavior: "elite",
    dashTelegraph: 0.9,
    dashSpeed: 380
  }
};

// Wave-by-wave spawn director. Time in seconds since run start.
// Each entry: { startTime, endTime, type, ratePerSec }
export const SPAWN_TIMELINE = [
  { startTime: 0,   endTime: 60,  type: "swarmer", ratePerSec: 1.5 },
  { startTime: 20,  endTime: 90,  type: "swarmer", ratePerSec: 1.0 },
  { startTime: 30,  endTime: 120, type: "spitter", ratePerSec: 0.4 },
  { startTime: 60,  endTime: 180, type: "swarmer", ratePerSec: 2.0 },
  { startTime: 75,  endTime: 180, type: "tank",    ratePerSec: 0.25 },
  { startTime: 110, endTime: 180, type: "spitter", ratePerSec: 0.7 },
  { startTime: 140, endTime: 240, type: "swarmer", ratePerSec: 3.0 },
  { startTime: 150, endTime: 240, type: "tank",    ratePerSec: 0.45 }
];

// Boss spawn schedule: { time, type }
export const BOSS_TIMELINE = [
  { time: 90,  type: "elite" },
  { time: 180, type: "elite" }
];

export const RUN_DURATION = 240; // 4 minutes for the vertical slice

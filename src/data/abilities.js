// Ability/upgrade pool — picked at level-up. Add new entries to extend the build variety.
// Each entry: id, name, element, type (active|passive), maxLevel, description(level), apply(player, level)
export const ABILITIES = [
  // ----- Active weapons -----
  {
    id: "chain_lightning",
    name: "Chain Lightning",
    element: "air",
    type: "active",
    maxLevel: 5,
    description: lvl => `Arc to ${1 + lvl} extra targets. ${15 + lvl * 5} dmg.`,
    apply: (player, lvl) => {
      player.weapons.chain_lightning = { level: lvl, cooldown: 1.4 - lvl * 0.10, jumps: 1 + lvl, dmg: 15 + lvl * 5, range: 220 };
    }
  },
  {
    id: "orbital_shields",
    name: "Orbital Shields",
    element: "earth",
    type: "active",
    maxLevel: 5,
    description: lvl => `${2 + Math.floor(lvl / 2)} crystal shards orbit you. ${10 + lvl * 4} dmg.`,
    apply: (player, lvl) => {
      player.weapons.orbital_shields = { level: lvl, count: 2 + Math.floor(lvl / 2), dmg: 10 + lvl * 4, radius: 70 + lvl * 4, speed: 2.4 };
    }
  },
  {
    id: "alchemical_pools",
    name: "Alchemical Pools",
    element: "fire",
    type: "active",
    maxLevel: 5,
    description: lvl => `Drop a corrosive pool every ${(2.5 - lvl * 0.25).toFixed(1)}s. ${4 + lvl} dps.`,
    apply: (player, lvl) => {
      player.weapons.alchemical_pools = { level: lvl, cooldown: 2.5 - lvl * 0.25, dps: 4 + lvl, radius: 60 + lvl * 6, duration: 4 };
    }
  },
  // ----- Passive upgrades -----
  {
    id: "haste",
    name: "Haste",
    element: "air",
    type: "passive",
    maxLevel: 5,
    description: lvl => `+${lvl * 8}% move speed.`,
    apply: (player, lvl) => { player.passives.move_mult = 1 + lvl * 0.08; }
  },
  {
    id: "vitality",
    name: "Vitality",
    element: "water",
    type: "passive",
    maxLevel: 5,
    description: lvl => `+${lvl * 20} max HP. Heal to full.`,
    apply: (player, lvl) => {
      const inc = 20;
      player.maxHp = 100 + lvl * inc;
      player.hp = player.maxHp;
    }
  },
  {
    id: "magnet",
    name: "Soul Magnet",
    element: "earth",
    type: "passive",
    maxLevel: 5,
    description: lvl => `+${lvl * 30}% pickup range.`,
    apply: (player, lvl) => { player.passives.magnet_mult = 1 + lvl * 0.30; }
  },
  {
    id: "ferocity",
    name: "Ferocity",
    element: "fire",
    type: "passive",
    maxLevel: 5,
    description: lvl => `+${lvl * 10}% all damage.`,
    apply: (player, lvl) => { player.passives.dmg_mult = 1 + lvl * 0.10; }
  },
  {
    id: "rapid",
    name: "Rapid Casting",
    element: "air",
    type: "passive",
    maxLevel: 5,
    description: lvl => `-${lvl * 8}% all cooldowns.`,
    apply: (player, lvl) => { player.passives.cdr = 1 - lvl * 0.08; }
  }
];

export function getAbility(id) {
  return ABILITIES.find(a => a.id === id);
}

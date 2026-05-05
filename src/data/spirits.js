// Spirit roster — extend this list to add new gacha-pull characters.
export const SPIRITS = [
  {
    id: "ember",
    name: "Ember",
    element: "fire",
    rarity: "common",
    personality: "Cheerful",
    emblem: "🔥",
    base_stats: { atk: 12, spd: 5, luck: 2, hp: 100 },
    modifiers: { dmg_mult: 1.10, hp_mult: 1.00, fire_rate_mult: 1.00 },
    flavor: "Burns brightest when she's smiling. Brighter still when she's not.",
    starting_unlocked: true
  },
  {
    id: "tide",
    name: "Tide",
    element: "water",
    rarity: "common",
    personality: "Stoic",
    emblem: "💧",
    base_stats: { atk: 9, spd: 6, luck: 3, hp: 120 },
    modifiers: { dmg_mult: 0.95, hp_mult: 1.20, fire_rate_mult: 1.00 },
    flavor: "Speaks only when the tide must turn.",
    starting_unlocked: true
  },
  {
    id: "verdant",
    name: "Verdant",
    element: "earth",
    rarity: "rare",
    personality: "Tsundere",
    emblem: "🌿",
    base_stats: { atk: 13, spd: 4, luck: 2, hp: 95 },
    modifiers: { dmg_mult: 1.15, hp_mult: 0.95, fire_rate_mult: 1.05 },
    flavor: "It's not like she planted those flowers for you or anything.",
    starting_unlocked: false
  },
  {
    id: "zephyr",
    name: "Zephyr",
    element: "air",
    rarity: "rare",
    personality: "Cheerful",
    emblem: "🌬️",
    base_stats: { atk: 10, spd: 8, luck: 4, hp: 90 },
    modifiers: { dmg_mult: 1.00, hp_mult: 0.90, fire_rate_mult: 1.20 },
    flavor: "Always somewhere else, somehow always exactly here.",
    starting_unlocked: false
  },
  {
    id: "obsidia",
    name: "Obsidia",
    element: "earth",
    rarity: "legendary",
    personality: "Stoic",
    emblem: "🜨",
    base_stats: { atk: 18, spd: 5, luck: 6, hp: 130 },
    modifiers: { dmg_mult: 1.30, hp_mult: 1.15, fire_rate_mult: 1.10 },
    flavor: "Forged once. Forged forever.",
    starting_unlocked: false
  }
];

export function getSpirit(id) {
  return SPIRITS.find(s => s.id === id);
}

// Picks 3 upgrade choices on level-up. Filters out maxed abilities, mixes actives and passives.
import { ABILITIES } from "../data/abilities.js";

export function pickUpgradeChoices(player, count = 3) {
  const owned = player.takenAbilities;
  const candidates = ABILITIES
    .map(a => ({
      ability: a,
      currentLevel: owned[a.id] || 0
    }))
    .filter(c => c.currentLevel < c.ability.maxLevel);

  // Prefer offering at least one new ability if the player has fewer than 3 actives.
  const ownedActiveCount = ABILITIES.filter(a => a.type === "active" && owned[a.id]).length;
  const newOnes = candidates.filter(c => c.currentLevel === 0);
  const owns = candidates.filter(c => c.currentLevel > 0);

  const choices = [];
  if (ownedActiveCount < 3 && newOnes.length > 0) {
    choices.push(pop(newOnes));
  }
  while (choices.length < count) {
    const pool = (owns.length > 0 && Math.random() < 0.6) ? owns : (newOnes.length > 0 ? newOnes : owns);
    if (pool.length === 0) break;
    choices.push(pop(pool));
  }
  return choices.map(c => ({ id: c.ability.id, ability: c.ability, nextLevel: c.currentLevel + 1 }));
}

function pop(arr) {
  const idx = Math.floor(Math.random() * arr.length);
  return arr.splice(idx, 1)[0];
}

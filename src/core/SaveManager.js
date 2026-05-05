// Persistent save via localStorage with light obfuscation.
// NOTE: client-side obfuscation is not security — it just deters casual save editing.
// For real anti-cheat, validate on a server.

const KEY = "soulbound.save.v1";
const XOR_KEY = "soul-bound-2026"; // rotate to invalidate older saves on schema break

const DEFAULT_SAVE = {
  schemaVersion: 1,
  soulShards: 0,
  highScoreKills: 0,
  bestRunTime: 0,
  unlockedSpirits: ["ember", "tide"],
  selectedSpirit: "ember",
  bondLevels: { ember: 1, tide: 1 },
  havenLevel: 1,
  lifetimeKills: 0,
  runsCompleted: 0
};

function xor(str, key) {
  let out = "";
  for (let i = 0; i < str.length; i++) {
    out += String.fromCharCode(str.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  }
  return out;
}

function encode(obj) {
  return btoa(unescape(encodeURIComponent(xor(JSON.stringify(obj), XOR_KEY))));
}

function decode(str) {
  return JSON.parse(decodeURIComponent(escape(xor(atob(str), XOR_KEY))));
}

class SaveManager {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = decode(raw);
      // Schema migration shim: spread defaults for any new fields.
      return { ...structuredClone(DEFAULT_SAVE), ...parsed };
    } catch (e) {
      console.warn("Save corrupt, resetting.", e);
      return structuredClone(DEFAULT_SAVE);
    }
  }

  save() {
    try {
      localStorage.setItem(KEY, encode(this.data));
    } catch (e) {
      console.warn("Save failed.", e);
    }
  }

  reset() {
    this.data = structuredClone(DEFAULT_SAVE);
    this.save();
  }

  awardRunRewards({ kills, timeSurvived, won }) {
    const shards = Math.floor(kills * 0.5 + (won ? 50 : 10) + Math.floor(timeSurvived / 10));
    this.data.soulShards += shards;
    this.data.lifetimeKills += kills;
    if (kills > this.data.highScoreKills) this.data.highScoreKills = kills;
    if (timeSurvived > this.data.bestRunTime) this.data.bestRunTime = timeSurvived;
    if (won) this.data.runsCompleted += 1;
    // Bond level grows with the selected spirit.
    const sid = this.data.selectedSpirit;
    this.data.bondLevels[sid] = (this.data.bondLevels[sid] ?? 1) + (won ? 2 : 1);
    this.save();
    return shards;
  }

  unlockSpirit(id) {
    if (!this.data.unlockedSpirits.includes(id)) {
      this.data.unlockedSpirits.push(id);
      this.data.bondLevels[id] = this.data.bondLevels[id] ?? 1;
      this.save();
      return true;
    }
    return false;
  }

  selectSpirit(id) {
    if (this.data.unlockedSpirits.includes(id)) {
      this.data.selectedSpirit = id;
      this.save();
    }
  }

  spendShards(amount) {
    if (this.data.soulShards < amount) return false;
    this.data.soulShards -= amount;
    this.save();
    return true;
  }
}

export const saveManager = new SaveManager();

// Soul Haven: pick your active Spirit, see locked Spirits, summon with Soul Shards.
import { SPIRITS } from "../data/spirits.js";
import { saveManager } from "../core/SaveManager.js";

const SUMMON_COST = 200;

export class HavenMenu {
  constructor({ onBack, onSelect }) {
    this.root = document.getElementById("haven-menu");
    this.list = document.getElementById("haven-spirits");
    this.onSelect = onSelect;
    document.getElementById("btn-haven-back").addEventListener("click", () => {
      this.hide();
      onBack();
    });
  }

  show() {
    this._render();
    this.root.classList.remove("hidden");
  }
  hide() { this.root.classList.add("hidden"); }

  _render() {
    const data = saveManager.data;
    this.list.innerHTML = "";

    for (const s of SPIRITS) {
      const unlocked = data.unlockedSpirits.includes(s.id);
      const selected = data.selectedSpirit === s.id;
      const bond = data.bondLevels[s.id] || 0;
      const card = document.createElement("button");
      card.className = `spirit-card ${s.element}` + (selected ? " selected" : "") + (unlocked ? "" : " locked");
      const meta = unlocked
        ? `Bond LV ${bond} · ${s.personality}`
        : `Locked · ${s.rarity}`;
      card.innerHTML = `
        <div class="spirit-emblem">${s.emblem}</div>
        <div class="spirit-name">${s.name}</div>
        <div class="spirit-meta">${meta}</div>
      `;
      card.addEventListener("click", () => {
        if (unlocked) {
          saveManager.selectSpirit(s.id);
          this._render();
          this.onSelect?.(s.id);
        } else {
          this._tryUnlock(s.id);
        }
      });
      this.list.appendChild(card);
    }

    const summon = document.createElement("button");
    summon.className = "spirit-card";
    summon.style.gridColumn = "1 / -1";
    summon.innerHTML = `
      <div class="spirit-emblem">✨</div>
      <div class="spirit-name">Summon Random Spirit</div>
      <div class="spirit-meta">Cost: ${SUMMON_COST} Soul Shards</div>
    `;
    summon.addEventListener("click", () => this._summonRandom());
    this.list.appendChild(summon);
  }

  _tryUnlock(id) {
    if (saveManager.spendShards(SUMMON_COST)) {
      saveManager.unlockSpirit(id);
      this._render();
    } else {
      this._flashFooter(`Need ${SUMMON_COST} Soul Shards`);
    }
  }

  _summonRandom() {
    const data = saveManager.data;
    const lockedIds = SPIRITS.filter(s => !data.unlockedSpirits.includes(s.id)).map(s => s.id);
    if (lockedIds.length === 0) {
      this._flashFooter("All Spirits already bonded.");
      return;
    }
    if (!saveManager.spendShards(SUMMON_COST)) {
      this._flashFooter(`Need ${SUMMON_COST} Soul Shards`);
      return;
    }
    const pick = lockedIds[Math.floor(Math.random() * lockedIds.length)];
    saveManager.unlockSpirit(pick);
    this._render();
  }

  _flashFooter(msg) {
    const footer = document.getElementById("footer-currency");
    if (!footer) return;
    const original = footer.textContent;
    footer.textContent = msg;
    footer.style.color = "#ff5b6b";
    setTimeout(() => {
      footer.textContent = original;
      footer.style.color = "";
    }, 1400);
  }
}

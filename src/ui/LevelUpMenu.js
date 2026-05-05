// Level up modal — picks 3 random upgrades and applies the chosen one.
import { pickUpgradeChoices } from "../game/UpgradePicker.js";

export class LevelUpMenu {
  constructor() {
    this.root = document.getElementById("levelup-menu");
    this.list = document.getElementById("levelup-choices");
  }
  show(player, onPick) {
    const choices = pickUpgradeChoices(player, 3);
    this.list.innerHTML = "";
    if (choices.length === 0) {
      // Nothing left to offer — auto-resume with a small heal.
      player.hp = Math.min(player.maxHp, player.hp + 25);
      onPick();
      return;
    }
    for (const c of choices) {
      const btn = document.createElement("button");
      btn.className = "upgrade-card " + c.ability.element;
      const tier = c.nextLevel > 1 ? `LV ${c.nextLevel}` : `NEW`;
      btn.innerHTML = `
        <div class="upgrade-name">${c.ability.name} <span class="muted">${tier}</span></div>
        <div class="upgrade-desc">${c.ability.description(c.nextLevel)}</div>
      `;
      btn.addEventListener("click", () => {
        c.ability.apply(player, c.nextLevel);
        player.takenAbilities[c.id] = c.nextLevel;
        this.hide();
        onPick();
      }, { once: true });
      this.list.appendChild(btn);
    }
    this.root.classList.remove("hidden");
  }
  hide() { this.root.classList.add("hidden"); }
}

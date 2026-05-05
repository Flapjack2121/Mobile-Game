// HUD updates: HP, XP, kill counter, run timer.
export class HUD {
  constructor() {
    this.root = document.getElementById("hud");
    this.hpFill = document.querySelector("#hp-bar .bar-fill");
    this.xpFill = document.querySelector("#xp-bar .bar-fill");
    this.xpLabel = document.querySelector("#xp-bar .bar-label");
    this.timeEl = document.getElementById("hud-time");
    this.killsEl = document.getElementById("hud-kills");
  }
  show() { this.root.classList.remove("hidden"); }
  hide() { this.root.classList.add("hidden"); }
  update(player, runTime, kills) {
    const hpPct = Math.max(0, (player.hp / player.maxHp) * 100);
    const xpPct = Math.max(0, (player.xp / player.xpToNext) * 100);
    this.hpFill.style.width = hpPct + "%";
    this.xpFill.style.width = xpPct + "%";
    this.xpLabel.textContent = "LV " + player.level;
    const m = Math.floor(runTime / 60);
    const s = Math.floor(runTime % 60);
    this.timeEl.textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    this.killsEl.textContent = "Kills: " + kills;
  }
}

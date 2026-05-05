// Run end screen — shows stats, supports rewarded-ad bonus, share, return to haven.
import { saveManager } from "../core/SaveManager.js";
import { monetization } from "../monetization/MonetizationManager.js";
import { shareController } from "../monetization/ShareController.js";

export class ResultMenu {
  constructor({ onReturn }) {
    this.root = document.getElementById("result-menu");
    this.title = document.getElementById("result-title");
    this.stats = document.getElementById("result-stats");
    this.btnDouble = document.getElementById("btn-double");
    this.btnShare = document.getElementById("btn-share");
    this.btnReturn = document.getElementById("btn-return");
    this.btnReturn.addEventListener("click", () => {
      this.hide();
      onReturn();
    });
  }

  show({ won, kills, time, hp }, spirit) {
    this.title.textContent = won ? "Victory!" : "Defeat";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    let earnedShards = saveManager.awardRunRewards({ kills, timeSurvived: time, won });

    const renderStats = () => {
      this.stats.innerHTML = `
        <div class="label">Spirit</div><div class="val">${spirit.name}</div>
        <div class="label">Kills</div><div class="val">${kills}</div>
        <div class="label">Time</div><div class="val">${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}</div>
        <div class="label">HP Left</div><div class="val">${Math.max(0, Math.round(hp))}</div>
        <div class="label">Soul Shards</div><div class="val">+${earnedShards}</div>
      `;
    };
    renderStats();

    // 2x loot via rewarded ad (one-time per result screen).
    this.btnDouble.disabled = false;
    this.btnDouble.textContent = "Watch Ad: 2x Loot";
    this.btnDouble.onclick = async () => {
      this.btnDouble.disabled = true;
      this.btnDouble.textContent = "Loading ad…";
      const reward = await monetization.showRewardedAd("double_loot");
      if (reward) {
        const bonus = earnedShards;
        saveManager.data.soulShards += bonus;
        saveManager.save();
        earnedShards += bonus;
        renderStats();
        this.btnDouble.textContent = "Bonus claimed!";
      } else {
        this.btnDouble.disabled = false;
        this.btnDouble.textContent = "Ad unavailable — try again";
      }
    };

    this.btnShare.onclick = () => {
      shareController.shareResult({ won, kills, time, spirit });
    };

    this.root.classList.remove("hidden");
  }

  hide() { this.root.classList.add("hidden"); }
}

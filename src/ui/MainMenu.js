// Title screen — handles Begin Run / Haven / Summon buttons.
import { saveManager } from "../core/SaveManager.js";

export class MainMenu {
  constructor({ onPlay, onHaven, onSummon }) {
    this.root = document.getElementById("main-menu");
    this.footer = document.getElementById("footer-currency");
    document.getElementById("btn-play").addEventListener("click", () => {
      this.hide();
      onPlay();
    });
    document.getElementById("btn-haven").addEventListener("click", () => {
      this.hide();
      onHaven();
    });
    document.getElementById("btn-summon").addEventListener("click", () => {
      this.hide();
      onSummon();
    });
  }
  show() {
    this.refresh();
    this.root.classList.remove("hidden");
  }
  hide() { this.root.classList.add("hidden"); }
  refresh() {
    this.footer.textContent = `${saveManager.data.soulShards} Soul Shards`;
    this.footer.style.color = "";
  }
}

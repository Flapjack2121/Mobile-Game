// Entry point — owns the canvas, the game loop, and the scene state machine.
import { input } from "./core/Input.js";
import { events } from "./core/EventBus.js";
import { saveManager } from "./core/SaveManager.js";
import { CombatScene } from "./game/CombatScene.js";
import { HUD } from "./ui/HUD.js";
import { MainMenu } from "./ui/MainMenu.js";
import { LevelUpMenu } from "./ui/LevelUpMenu.js";
import { PauseMenu } from "./ui/PauseMenu.js";
import { ResultMenu } from "./ui/ResultMenu.js";
import { HavenMenu } from "./ui/HavenMenu.js";
import { getSpirit } from "./data/spirits.js";
import { monetization } from "./monetization/MonetizationManager.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d", { alpha: false });

const STATE = { Menu: "menu", Haven: "haven", Combat: "combat", Paused: "paused", LevelUp: "levelup", Result: "result" };

const game = {
  state: STATE.Menu,
  combat: new CombatScene(),
  hud: new HUD(),
  dpr: 1,
  width: 0,
  height: 0
};

const mainMenu = new MainMenu({
  onPlay: startRun,
  onHaven: () => { havenMenu.show(); game.state = STATE.Haven; },
  onSummon: () => { havenMenu.show(); game.state = STATE.Haven; }
});

const havenMenu = new HavenMenu({
  onBack: () => { mainMenu.show(); game.state = STATE.Menu; }
});

const pauseMenu = new PauseMenu({
  onPause: () => {
    if (game.state !== STATE.Combat) return;
    game.state = STATE.Paused;
    pauseMenu.show();
    input.setEnabled(false);
  },
  onResume: () => {
    if (game.state !== STATE.Paused) return;
    pauseMenu.hide();
    game.state = STATE.Combat;
    input.setEnabled(true);
  },
  onQuit: () => {
    pauseMenu.hide();
    endRun({ won: false, kills: game.combat.kills, time: game.combat.runTime, hp: 0 });
  }
});

const levelUpMenu = new LevelUpMenu();

const resultMenu = new ResultMenu({
  onReturn: () => {
    game.hud.hide();
    mainMenu.show();
    game.state = STATE.Menu;
  }
});

function showNextLevelUp() {
  if (!game.combat.consumePendingLevelUp()) {
    game.state = STATE.Combat;
    input.setEnabled(true);
    return;
  }
  game.state = STATE.LevelUp;
  input.setEnabled(false);
  levelUpMenu.show(game.combat.player, showNextLevelUp);
}

events.on("levelup", () => {
  if (game.state !== STATE.Combat) return;
  showNextLevelUp();
});

events.on("run:end", (payload) => {
  endRun(payload);
});

function startRun() {
  const spirit = getSpirit(saveManager.data.selectedSpirit) || getSpirit("ember");
  game.combat.begin(spirit);
  game.state = STATE.Combat;
  game.hud.show();
  input.setEnabled(true);
  monetization.showInterstitial("run_start"); // no-op on web
}

function endRun(payload) {
  if (game.state === STATE.Result) return;
  game.state = STATE.Result;
  game.hud.hide();
  input.setEnabled(false);
  const spirit = getSpirit(saveManager.data.selectedSpirit) || getSpirit("ember");
  resultMenu.show(payload, spirit);
  monetization.showInterstitial("run_end");
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  game.dpr = dpr;
  game.width = w;
  game.height = h;
}
window.addEventListener("resize", resize);
resize();

// Boot — show main menu.
mainMenu.show();

// Main loop.
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); // clamp big stalls
  last = now;

  ctx.fillStyle = "#0b0a1a";
  ctx.fillRect(0, 0, game.width, game.height);

  if (game.state === STATE.Combat) {
    game.combat.update(dt);
    game.combat.draw(ctx, game.width, game.height);
    game.hud.update(game.combat.player, game.combat.runTime, game.combat.kills);
  } else if (game.state === STATE.LevelUp || game.state === STATE.Paused) {
    // Draw a frozen frame.
    game.combat.draw(ctx, game.width, game.height);
    game.hud.update(game.combat.player, game.combat.runTime, game.combat.kills);
  }

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Register service worker for PWA (Play Store via TWA / installable web).
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(err => {
      console.warn("SW registration failed:", err);
    });
  });
}

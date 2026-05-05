// SoulBound — basic offline cache. Cache-first for shell; network-first for everything else.
const VERSION = "soulbound-v1";
const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.json",
  "./src/main.js",
  "./src/core/Vec2.js",
  "./src/core/ObjectPool.js",
  "./src/core/EventBus.js",
  "./src/core/SaveManager.js",
  "./src/core/Input.js",
  "./src/data/spirits.js",
  "./src/data/abilities.js",
  "./src/data/enemies.js",
  "./src/game/CombatScene.js",
  "./src/game/Player.js",
  "./src/game/Enemy.js",
  "./src/game/Projectile.js",
  "./src/game/XPGem.js",
  "./src/game/Spawner.js",
  "./src/game/AbilitySystem.js",
  "./src/game/UpgradePicker.js",
  "./src/ui/HUD.js",
  "./src/ui/MainMenu.js",
  "./src/ui/LevelUpMenu.js",
  "./src/ui/PauseMenu.js",
  "./src/ui/ResultMenu.js",
  "./src/ui/HavenMenu.js",
  "./src/monetization/MonetizationManager.js",
  "./src/monetization/ShareController.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(SHELL).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req).then((res) => {
        // Cache same-origin successful GETs.
        if (res.ok && new URL(req.url).origin === self.location.origin) {
          const clone = res.clone();
          caches.open(VERSION).then((cache) => cache.put(req, clone));
        }
        return res;
      }).catch(() => cached);
      return cached || fetchPromise;
    })
  );
});

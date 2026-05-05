# SoulBound: Alchemy Survivors

A cozy-competitive roguelike auto-shooter for the web — built mobile-first with vanilla JS + HTML5 Canvas, ready to ship to Google Play as a Trusted Web Activity (TWA) via Bubblewrap.

## Run locally

The game uses native ES modules, so it must be served over HTTP (not opened as a `file://` URL).

```bash
# from the project root
python3 -m http.server 8000
# or:  npx serve .
```

Then open http://localhost:8000 on your phone (same Wi-Fi) or in your desktop browser. WASD/arrow keys work on desktop; touch the screen anywhere to bring up the joystick on mobile.

## Project layout

```
index.html               # Shell + overlay UI (menus, HUD, joystick base)
styles.css               # Mobile-first styling, neon-alchemist theme
manifest.json            # PWA manifest (installable + Play Store TWA)
service-worker.js        # Offline shell cache
assets/icon.svg          # Master vector logo
tools/generate-icons.html# Open in browser → exports 192/512/1024 PNGs

src/
  main.js                # Entry point, scene state machine, game loop
  core/
    Vec2.js              # Math helpers (FastDistance squared comparisons)
    ObjectPool.js        # Pool with active/free split + sweep()
    EventBus.js          # Tiny pub/sub
    SaveManager.js       # localStorage save w/ XOR obfuscation
    Input.js             # Virtual joystick + WASD/arrow fallback
  data/
    spirits.js           # Roster of bondable Spirits (gacha pool)
    abilities.js         # Active + passive level-up choices
    enemies.js           # Enemy archetypes + wave/boss timeline
  game/
    CombatScene.js       # In-run orchestrator
    Player.js            # Player entity + nearestEnemy() helper
    Enemy.js             # 3 behaviors: swarm, circle, elite
    Spawner.js           # Wave director reading the timeline
    Projectile.js        # Player + enemy projectiles
    XPGem.js             # Pickups w/ magnet behavior
    AbilitySystem.js     # Chain Lightning, Orbital Shields, Alchemical Pools
    UpgradePicker.js     # Picks 3 random level-up choices
  ui/
    HUD.js, MainMenu.js, LevelUpMenu.js, PauseMenu.js,
    ResultMenu.js, HavenMenu.js
  monetization/
    MonetizationManager.js  # Rewarded/interstitial scaffold + dev ad fallback
    ShareController.js      # Highlight card renderer + Web Share API
```

## Extending the game

Everything game-balance-related is data-driven. To add a new Spirit, weapon, or enemy archetype, just edit the matching file in `src/data/`:

- **New Spirit:** add an entry to `SPIRITS` in `spirits.js`. Set `starting_unlocked: true` to make it available without a summon.
- **New Ability:** add an entry to `ABILITIES` in `abilities.js`. Each ability has an `apply(player, level)` hook that can mutate `player.weapons` (active) or `player.passives` (passive).
- **New Enemy:** add an entry to `ENEMIES` in `enemies.js`, then schedule it in `SPAWN_TIMELINE`.

## Shipping to Google Play

1. Generate the icon PNGs: open `tools/generate-icons.html` in a browser and click Download for each size. Drop the files into `assets/`.
2. Capture portrait screenshots (1080×1920). Drop them in `assets/` and update `manifest.json` `screenshots`.
3. Host the PWA on HTTPS (Firebase Hosting, Cloudflare Pages, GitHub Pages, etc.).
4. Wrap with [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap):
   ```bash
   npx @bubblewrap/cli init --manifest=https://your-domain/manifest.json
   npx @bubblewrap/cli build
   ```
5. Upload the generated `.aab` to Google Play Console. Use `play-store-listing.md` as the source for the store description, ASO keywords, and feature copy.

## Monetization wiring

`MonetizationManager` looks for a native bridge (`window.NativeAds`) injected by your Android wrapper. To plug in real ads:

- **AdMob via Capacitor:** install `@capacitor-community/admob` and have your wrapper post results back via `window.__onRewardedAdResult(true|false)`.
- **AppLovin / Unity LevelPlay:** same pattern — implement `window.NativeAds.showRewarded(adUnitId)` and call the result callback.

Until you wire a real network in, the dev fallback shows a 3-second placeholder ad.

## Performance notes

- All projectiles, enemies, enemy shots, and XP gems are pooled — no GC churn during a run.
- Distance checks use squared distances; `Math.sqrt` is only used when an actual length is needed.
- Camera is a single canvas translate; rendering uses 2D paths + radial gradients with `globalCompositeOperation = "lighter"` for the neon glow look.
- The render loop clamps `dt` to 50ms so a backgrounded tab doesn't catastrophically advance the simulation.

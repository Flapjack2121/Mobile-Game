// Ad mediator scaffold. Returns true on rewarded completion. Replace the body of each method
// with your real network when you ship: AdMob (via Capacitor plugin), Unity LevelPlay, AppLovin MAX, etc.
//
// Integration notes:
//   - For TWA + AdMob, expose a JS bridge from your Android wrapper that posts to window.NativeAds.
//   - The placeholder UI here gives you a clean fallback for the web build / dev mode.

class MonetizationManager {
  constructor() {
    this.adUnits = {
      rewarded_double_loot: "ca-app-pub-XXXXXXXXXXXXXXXX/REWARDED_DOUBLE_LOOT",
      rewarded_revive:      "ca-app-pub-XXXXXXXXXXXXXXXX/REWARDED_REVIVE",
      interstitial_run_end: "ca-app-pub-XXXXXXXXXXXXXXXX/INTERSTITIAL_RUN_END"
    };
  }

  // Show a rewarded ad. Returns a Promise<boolean> — true if the user earned the reward.
  showRewardedAd(reason) {
    return new Promise(resolve => {
      // If a native bridge is available (when running inside the Android wrapper), hand it off.
      if (window.NativeAds?.showRewarded) {
        window.NativeAds.showRewarded(this.adUnits["rewarded_" + reason] || "");
        window.__onRewardedAdResult = (success) => {
          delete window.__onRewardedAdResult;
          resolve(!!success);
        };
        return;
      }
      // Web fallback: fake the ad with a 2.5s "loading" overlay.
      this._showFakeAd(reason).then(success => resolve(success));
    });
  }

  showInterstitial(reason) {
    if (window.NativeAds?.showInterstitial) {
      window.NativeAds.showInterstitial(this.adUnits["interstitial_" + reason] || "");
    }
    // Otherwise: silently no-op in web builds.
  }

  _showFakeAd(reason) {
    return new Promise(resolve => {
      const overlay = document.createElement("div");
      overlay.style.cssText = `
        position:fixed; inset:0; background:#000; color:#fff; z-index:9999;
        display:flex; align-items:center; justify-content:center; flex-direction:column; gap:12px;
        font-family:inherit; font-size:18px; letter-spacing:1px;
      `;
      overlay.innerHTML = `
        <div style="opacity:0.6; font-size:12px;">[ DEV REWARDED AD ]</div>
        <div>Reward: ${reason}</div>
        <div id="ad-counter" style="font-size:48px; font-weight:900;">3</div>
        <button id="ad-skip" style="margin-top:24px; padding:10px 18px; border-radius:10px; border:1px solid #fff4; background:#222; color:#fff; cursor:pointer;">Skip</button>
      `;
      document.body.appendChild(overlay);
      let remaining = 3;
      const counter = overlay.querySelector("#ad-counter");
      const skipBtn = overlay.querySelector("#ad-skip");
      skipBtn.disabled = true;
      const tick = setInterval(() => {
        remaining -= 1;
        counter.textContent = String(Math.max(0, remaining));
        if (remaining <= 0) {
          clearInterval(tick);
          skipBtn.disabled = false;
          skipBtn.textContent = "Claim Reward";
        }
      }, 800);
      skipBtn.addEventListener("click", () => {
        clearInterval(tick);
        document.body.removeChild(overlay);
        resolve(remaining <= 0);
      });
    });
  }
}

export const monetization = new MonetizationManager();

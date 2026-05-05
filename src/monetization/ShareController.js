// Capture a "highlight" screenshot of the result screen and trigger Web Share API.
// On native wrappers, intercepts to call platform-native sharing.

class ShareController {
  async shareResult({ won, kills, time, spirit }) {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    const text = won
      ? `I bonded with ${spirit.name} and survived ${minutes}m${seconds}s — ${kills} kills in #SoulBoundGame`
      : `Got cooked by Shadow Corruptors at ${minutes}m${seconds}s — ${kills} kills before they got me. Try and beat me in #SoulBoundGame`;
    const url = location.href;

    const blob = await this._renderHighlightCard({ won, kills, time, spirit });

    // Native bridge if available.
    if (window.NativeShare?.share) {
      window.NativeShare.share({ text, url, image: await this._blobToDataURL(blob) });
      return;
    }

    // Web Share API with image (Android Chrome supports this).
    if (navigator.canShare && blob) {
      const file = new File([blob], "soulbound-highlight.png", { type: "image/png" });
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text, url });
          return;
        } catch (e) { /* user cancelled */ }
      }
    }

    // Plain text fallback.
    if (navigator.share) {
      try { await navigator.share({ text, url }); return; } catch (e) {}
    }

    // Last-ditch: open download.
    this._downloadBlob(blob, "soulbound-highlight.png");
  }

  async _renderHighlightCard({ won, kills, time, spirit }) {
    const w = 1080, h = 1080; // square — fits TikTok cover/IG/Reels overlays.
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");

    // Background gradient.
    const bg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w);
    bg.addColorStop(0, "#1d1840");
    bg.addColorStop(1, "#0b0a1a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Title.
    ctx.fillStyle = "#f4f1ff";
    ctx.font = "900 96px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(won ? "VICTORY" : "DEFEAT", w / 2, 200);

    ctx.fillStyle = "#9d6bff";
    ctx.font = "700 36px sans-serif";
    ctx.fillText("SoulBound: Alchemy Survivors", w / 2, 260);

    // Spirit emblem.
    ctx.font = "200px sans-serif";
    ctx.fillText(spirit.emblem || "✨", w / 2, 470);

    ctx.fillStyle = "#5fffe0";
    ctx.font = "700 56px sans-serif";
    ctx.fillText(spirit.name, w / 2, 540);

    // Stats.
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    ctx.fillStyle = "#f4f1ff";
    ctx.font = "800 72px sans-serif";
    ctx.fillText(`${kills} KILLS · ${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`, w / 2, 740);

    ctx.fillStyle = "#9a93b8";
    ctx.font = "500 32px sans-serif";
    ctx.fillText("#SoulBoundGame", w / 2, 820);

    return new Promise(resolve => canvas.toBlob(b => resolve(b), "image/png"));
  }

  _blobToDataURL(blob) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = reject;
      fr.readAsDataURL(blob);
    });
  }

  _downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export const shareController = new ShareController();

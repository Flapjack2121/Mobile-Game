export class PauseMenu {
  constructor({ onPause, onResume, onQuit }) {
    this.root = document.getElementById("pause-menu");
    document.getElementById("btn-resume").addEventListener("click", onResume);
    document.getElementById("btn-quit").addEventListener("click", onQuit);
    document.getElementById("btn-pause").addEventListener("click", onPause);
  }
  show() { this.root.classList.remove("hidden"); }
  hide() { this.root.classList.add("hidden"); }
}

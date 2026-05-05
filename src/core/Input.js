// Unified input: virtual joystick (touch) + keyboard fallback (WASD/Arrows) for desktop testing.
// Exposes a normalized `direction` vector with magnitude in [0,1].

const MAX_RADIUS = 56;

class Input {
  constructor() {
    this.direction = { x: 0, y: 0 };
    this.magnitude = 0;
    this.keys = new Set();
    this.touchId = null;
    this.origin = { x: 0, y: 0 };
    this.enabled = false;

    this.base = document.getElementById("joystick-base");
    this.stick = document.getElementById("joystick-stick");

    this._onTouchStart = this._onTouchStart.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onTouchEnd = this._onTouchEnd.bind(this);
    this._onMouseDown = this._onMouseDown.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onMouseUp = this._onMouseUp.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);

    window.addEventListener("touchstart", this._onTouchStart, { passive: false });
    window.addEventListener("touchmove", this._onTouchMove, { passive: false });
    window.addEventListener("touchend", this._onTouchEnd, { passive: false });
    window.addEventListener("touchcancel", this._onTouchEnd, { passive: false });
    window.addEventListener("mousedown", this._onMouseDown);
    window.addEventListener("mousemove", this._onMouseMove);
    window.addEventListener("mouseup", this._onMouseUp);
    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) {
      this.direction.x = 0;
      this.direction.y = 0;
      this.magnitude = 0;
      this._hideJoystick();
    }
  }

  _isUIEvent(target) {
    // Don't intercept presses on overlay buttons.
    return target.closest("button, .upgrade-card, .spirit-card, .overlay");
  }

  _showJoystickAt(x, y) {
    this.origin.x = x;
    this.origin.y = y;
    this.base.style.left = (x - 70) + "px";
    this.base.style.bottom = "auto";
    this.base.style.top = (y - 70) + "px";
    this.base.classList.remove("hidden");
    this.stick.style.transform = "translate(0,0)";
  }
  _hideJoystick() {
    this.base?.classList.add("hidden");
  }

  _updateStick(dx, dy) {
    const len = Math.sqrt(dx * dx + dy * dy);
    const clamped = Math.min(len, MAX_RADIUS);
    const nx = len > 0 ? dx / len : 0;
    const ny = len > 0 ? dy / len : 0;
    this.stick.style.transform = `translate(${nx * clamped}px, ${ny * clamped}px)`;
    this.direction.x = nx;
    this.direction.y = ny;
    this.magnitude = Math.min(1, len / MAX_RADIUS);
  }

  _onTouchStart(e) {
    if (!this.enabled) return;
    if (this._isUIEvent(e.target)) return;
    const t = e.changedTouches[0];
    if (this.touchId !== null) return;
    this.touchId = t.identifier;
    this._showJoystickAt(t.clientX, t.clientY);
    e.preventDefault();
  }
  _onTouchMove(e) {
    if (this.touchId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === this.touchId) {
        this._updateStick(t.clientX - this.origin.x, t.clientY - this.origin.y);
        e.preventDefault();
        return;
      }
    }
  }
  _onTouchEnd(e) {
    if (this.touchId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === this.touchId) {
        this.touchId = null;
        this._updateStick(0, 0);
        this._hideJoystick();
        return;
      }
    }
  }

  _onMouseDown(e) {
    if (!this.enabled) return;
    if (this._isUIEvent(e.target)) return;
    if (e.button !== 0) return;
    this.touchId = "mouse";
    this._showJoystickAt(e.clientX, e.clientY);
  }
  _onMouseMove(e) {
    if (this.touchId !== "mouse") return;
    this._updateStick(e.clientX - this.origin.x, e.clientY - this.origin.y);
  }
  _onMouseUp() {
    if (this.touchId !== "mouse") return;
    this.touchId = null;
    this._updateStick(0, 0);
    this._hideJoystick();
  }

  _onKeyDown(e) {
    this.keys.add(e.key.toLowerCase());
    this._applyKeyboard();
  }
  _onKeyUp(e) {
    this.keys.delete(e.key.toLowerCase());
    this._applyKeyboard();
  }
  _applyKeyboard() {
    if (this.touchId !== null) return;
    let dx = 0, dy = 0;
    if (this.keys.has("a") || this.keys.has("arrowleft")) dx -= 1;
    if (this.keys.has("d") || this.keys.has("arrowright")) dx += 1;
    if (this.keys.has("w") || this.keys.has("arrowup")) dy -= 1;
    if (this.keys.has("s") || this.keys.has("arrowdown")) dy += 1;
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len === 0) {
      this.direction.x = 0; this.direction.y = 0; this.magnitude = 0;
    } else {
      this.direction.x = dx / len; this.direction.y = dy / len; this.magnitude = 1;
    }
  }
}

export const input = new Input();

export class InputHandler {
  constructor(ui){
    this.down = new Set();
    this.pressed = new Set();

    const mapKey = (e) => {
      const k = e.key.toLowerCase();
      if (k === "a" || e.key === "ArrowLeft") return "left";
      if (k === "d" || e.key === "ArrowRight") return "right";
      if (k === "w" || e.key === "ArrowUp" || e.code === "Space") return "jump";
      return null;
    };

    window.addEventListener("keydown", (e) => {
      const key = mapKey(e);
      if (!key) return;
      if (!this.down.has(key)) this.pressed.add(key);
      this.down.add(key);
      // prevent scroll by arrows/space
      if (["left","right","jump"].includes(key)) e.preventDefault();
    }, { passive: false });

    window.addEventListener("keyup", (e) => {
      const key = mapKey(e);
      if (!key) return;
      this.down.delete(key);
    });

    // Mobile buttons (touch + mouse)
    const bindHold = (btn, key) => {
      const on = (e) => { e.preventDefault(); if (!this.down.has(key)) this.pressed.add(key); this.down.add(key); };
      const off = (e) => { e.preventDefault(); this.down.delete(key); };

      btn.addEventListener("pointerdown", on);
      btn.addEventListener("pointerup", off);
      btn.addEventListener("pointercancel", off);
      btn.addEventListener("pointerleave", off);
    };

    if (ui?.mcLeft) bindHold(ui.mcLeft, "left");
    if (ui?.mcRight) bindHold(ui.mcRight, "right");

    // jump is tap
    if (ui?.mcJump) {
      ui.mcJump.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (!this.down.has("jump")) this.pressed.add("jump");
        this.down.add("jump");
        setTimeout(() => this.down.delete("jump"), 60);
      });
    }
  }

  isDown(key){ return this.down.has(key); }
  wasPressed(key){ return this.pressed.has(key); }
  consume(key){ this.pressed.delete(key); }
}

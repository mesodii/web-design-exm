import { Game } from "./Game.js";
import { InputHandler } from "./InputHandler.js";
import { LEVELS } from "./Levels.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d", { alpha: false });

const ui = {
  overlay: document.getElementById("overlay"),
  modal: document.getElementById("modal"),
  toast: document.getElementById("toast"),
  hudLevel: document.getElementById("hudLevel"),
  hudScore: document.getElementById("hudScore"),
  hudCoins: document.getElementById("hudCoins"),
  hudHearts: document.getElementById("hudHearts"),
  hudProgress: document.getElementById("hudProgress"),
  btnPause: document.getElementById("btnPause"),
  btnRestart: document.getElementById("btnRestart"),
  btnHow: document.getElementById("btnHow"),
  btnCloseOverlay: document.getElementById("btnCloseOverlay"),
  btnModalClose: document.getElementById("btnModalClose"),
  mcLeft: document.getElementById("mcLeft"),
  mcRight: document.getElementById("mcRight"),
  mcJump: document.getElementById("mcJump"),
};

const input = new InputHandler(ui);
const game = new Game(canvas, ctx, input, ui, LEVELS);

let last = performance.now();

function loop(t){
  const dt = Math.min(0.033, (t - last) / 1000);
  last = t;

  game.update(dt);
  game.render();

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Overlay controls (level buttons)
document.querySelectorAll("[data-level]").forEach(btn => {
  btn.addEventListener("click", () => {
    const idx = Number(btn.dataset.level);
    game.start(idx);
    ui.overlay.classList.remove("isVisible");
  });
});

ui.btnCloseOverlay.addEventListener("click", () => ui.overlay.classList.remove("isVisible"));
ui.btnPause.addEventListener("click", () => game.togglePause());
ui.btnRestart.addEventListener("click", () => game.restart());

ui.btnHow.addEventListener("click", () => ui.modal.classList.add("isVisible"));
ui.btnModalClose.addEventListener("click", () => ui.modal.classList.remove("isVisible"));

// Escape: overlay/pause
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (ui.modal.classList.contains("isVisible")) ui.modal.classList.remove("isVisible");
    else ui.overlay.classList.toggle("isVisible");
  }
});

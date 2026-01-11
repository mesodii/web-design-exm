import { Player } from "./Player.js";
import { Platform } from "./Platform.js";
import { rectIntersect } from "./Collision.js";
import { Renderer } from "./Renderer.js";
import { Coin, Spike, Drone, Portal } from "./Entities.js";
import { ParticleSystem } from "./Particles.js";

export class Game {
  constructor(canvas, ctx, input, ui, levels){
    this.canvas = canvas;
    this.ctx = ctx;
    this.input = input;
    this.ui = ui;
    this.levels = levels;

    this.renderer = new Renderer(canvas, ctx);
    this.particles = new ParticleSystem();

    this.state = "menu"; // menu | playing | paused | win | lose
    this.levelIndex = 0;

    this.camera = { x: 0, y: 0 };
    this.gravity = 2200;

    this.world = {
      width: 2400,
      height: 1200,
      platforms: [],
      coins: [],
      spikes: [],
      drones: [],
      portal: null
    };

    this.player = new Player(120, 200);
    this.score = 0;
    this.coins = 0;
    this.maxHearts = 3;

    this.toastT = 0;
    this.toastMsg = "";

    this._initHUD();
    this.loadLevel(0);
  }

  _initHUD(){
    // hearts in DOM
    this.ui.hudHearts.innerHTML = "";
    for (let i=0;i<this.maxHearts;i++){
      const h = document.createElement("div");
      h.className = "heart";
      this.ui.hudHearts.appendChild(h);
    }
  }

  showToast(msg){
    this.toastMsg = msg;
    this.toastT = 1.6;
    this.ui.toast.textContent = msg;
    this.ui.toast.classList.add("isShow");
  }

  start(levelIndex=0){
    this.state = "playing";
    this.levelIndex = levelIndex;
    this.loadLevel(levelIndex);
    this.showToast("Удачи! Собирай монеты и дойди до портала ✦");
  }

  togglePause(){
    if (this.state === "playing") {
      this.state = "paused";
      this.showToast("Пауза");
    } else if (this.state === "paused") {
      this.state = "playing";
      this.showToast("Продолжаем");
    }
  }

  restart(){
    if (this.state === "menu") return;
    this.loadLevel(this.levelIndex);
    this.state = "playing";
    this.showToast("Рестарт уровня");
  }

  loadLevel(index){
    const L = this.levels[index];
    this.world.width = L.worldWidth;
    this.world.height = L.worldHeight;

    this.world.platforms = L.platforms.map(p => new Platform(p.x, p.y, p.w, p.h, p.kind));
    this.world.coins = L.coins.map(c => new Coin(c.x, c.y));
    this.world.spikes = L.spikes.map(s => new Spike(s.x, s.y, s.w, s.h));
    this.world.drones = L.drones.map(d => new Drone(d.x, d.y, d.w, d.h, d.range, d.speed));
    this.world.portal = new Portal(L.portal.x, L.portal.y, L.portal.w, L.portal.h);

    this.player.reset(L.spawn.x, L.spawn.y);
    this.player.hearts = this.maxHearts;

    this.score = 0;
    this.coins = 0;

    this.camera.x = 0;
    this.camera.y = 0;

    this.particles.clear();

    this._syncHUD();
  }

  _syncHUD(){
    this.ui.hudLevel.textContent = `Уровень: ${this.levelIndex + 1}`;
    this.ui.hudScore.textContent = `Очки: ${this.score}`;
    this.ui.hudCoins.textContent = `Монеты: ${this.coins}`;

    const hearts = [...this.ui.hudHearts.children];
    hearts.forEach((h, i) => {
      h.classList.toggle("isOff", i >= this.player.hearts);
    });
  }

  update(dt){
    // toast timer
    if (this.toastT > 0) {
      this.toastT -= dt;
      if (this.toastT <= 0) this.ui.toast.classList.remove("isShow");
    }

    if (this.state !== "playing") {
      // keep some ambient animations
      this.renderer.update(dt);
      return;
    }

    // update input and player physics
    this.player.update(dt, this.input, this.gravity);

    // Drones move
    for (const d of this.world.drones) d.update(dt);

    // Collisions with platforms (solid)
    this.player.onGround = false;
    for (const p of this.world.platforms) {
      this.player.resolvePlatformCollision(p);
    }

    // Hazards (spikes + drones)
    for (const s of this.world.spikes) {
      if (rectIntersect(this.player.hitbox(), s.rect())) this._damage("Шипы!");
    }
    for (const d of this.world.drones) {
      if (rectIntersect(this.player.hitbox(), d.rect())) this._damage("Дрон ударил!");
    }

    // Coins
    for (const c of this.world.coins) {
      c.update(dt);
      if (!c.collected && rectIntersect(this.player.hitbox(), c.rect())) {
        c.collected = true;
        this.coins += 1;
        this.score += 10;
        this.showToast("+10 очков");
        this.particles.burst(c.x + c.r, c.y + c.r, 18);
      }
    }

    // Portal / win
    const portal = this.world.portal;
    portal.update(dt);
    if (rectIntersect(this.player.hitbox(), portal.rect())) {
      this.state = "win";
      this.showToast("Уровень пройден! ✨");
      // show overlay after short delay
      setTimeout(() => {
        this.ui.overlay.classList.add("isVisible");
      }, 450);
    }

    // Fall death
    if (this.player.y > this.canvas.height + 300) {
      this._damage("Падение!");
      this.player.y = 80;
      this.player.vy = 0;
    }

    // Camera follow
    const targetX = this.player.x - this.canvas.width * 0.35;
    this.camera.x += (targetX - this.camera.x) * Math.min(1, dt * 6);
    this.camera.x = Math.max(0, Math.min(this.camera.x, this.world.width - this.canvas.width));

    // progress bar to portal
    const progress = Math.max(0, Math.min(1, (this.player.x) / (portal.x)));
    this.ui.hudProgress.style.width = `${Math.round(progress * 100)}%`;

    // particles
    this.particles.update(dt);

    // hud
    this._syncHUD();

    // renderer time
    this.renderer.update(dt);
  }

  _damage(reason){
    if (this.player.invulnT > 0) return;

    this.player.hearts -= 1;
    this.player.invulnT = 1.0;
    this.showToast(`-1 HP: ${reason}`);
    this.particles.burst(this.player.x + this.player.w/2, this.player.y + this.player.h/2, 26);

    if (this.player.hearts <= 0) {
      this.state = "lose";
      this.showToast("Game Over 😵");
      setTimeout(() => this.ui.overlay.classList.add("isVisible"), 500);
    }
  }

  render(){
    this.renderer.drawBackground(this.camera, this.world, this.state);

    // world objects
    this.renderer.drawPlatforms(this.world.platforms, this.camera);
    this.renderer.drawCoins(this.world.coins, this.camera);
    this.renderer.drawSpikes(this.world.spikes, this.camera);
    this.renderer.drawDrones(this.world.drones, this.camera);
    this.renderer.drawPortal(this.world.portal, this.camera);

    // particles behind player a bit
    this.renderer.drawParticles(this.particles, this.camera);

    // player
    this.renderer.drawPlayer(this.player, this.camera);

    // state labels
    this.renderer.drawStateLabel(this.state);
  }
}

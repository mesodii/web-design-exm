import { roundRect } from "./Utils.js";

export class Renderer {
  constructor(canvas, ctx){
    this.canvas = canvas;
    this.ctx = ctx;
    this.t = 0;

    // parallax starfield
    this.stars = Array.from({ length: 90 }, () => ({
      x: Math.random()*2600,
      y: Math.random()*540,
      r: 0.6 + Math.random()*1.8,
      s: 10 + Math.random()*30
    }));
  }

  update(dt){ this.t += dt; }

  drawBackground(camera, world, state){
    const { ctx } = this;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // gradient sky
    const g = ctx.createLinearGradient(0,0,0,h);
    g.addColorStop(0, "#0b0e24");
    g.addColorStop(1, "#070912");
    ctx.fillStyle = g;
    ctx.fillRect(0,0,w,h);

    // soft glow blobs
    ctx.globalAlpha = 0.9;
    this._blob(160, 120, 260, "rgba(124,92,255,.18)");
    this._blob(w-140, 90, 240, "rgba(46,229,157,.12)");
    this._blob(w*0.55, h+40, 320, "rgba(124,92,255,.10)");
    ctx.globalAlpha = 1;

    // parallax stars
    ctx.save();
    ctx.globalAlpha = 0.95;
    for (const s of this.stars){
      const px = (s.x - camera.x*0.25) % (world.width + 400);
      const x = (px < -100) ? px + world.width + 400 : px;
      const y = s.y + Math.sin(this.t*0.7 + s.s) * 0.8;
      ctx.fillStyle = "rgba(255,255,255,.85)";
      ctx.beginPath();
      ctx.arc(x, y, s.r, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.restore();

    // distant fog line
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = "rgba(255,255,255,.14)";
    ctx.fillRect(0, h-130, w, 1);
    ctx.globalAlpha = 1;

    // paused overlay hint
    if (state === "paused"){
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = "black";
      ctx.fillRect(0,0,w,h);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.font = "800 28px ui-sans-serif, system-ui";
      ctx.fillText("ПАУЗА", 24, 56);
      ctx.font = "500 14px ui-sans-serif, system-ui";
      ctx.fillStyle = "rgba(255,255,255,.70)";
      ctx.fillText("Нажми кнопку «Пауза», чтобы продолжить", 24, 80);
      ctx.restore();
    }
  }

  drawPlatforms(platforms, camera){
    const { ctx } = this;
    for (const p of platforms){
      const x = Math.round(p.x - camera.x);
      const y = Math.round(p.y - camera.y);

      // base
      ctx.save();
      ctx.shadowColor = "rgba(124,92,255,.15)";
      ctx.shadowBlur = 18;

      if (p.kind === "glass"){
        ctx.fillStyle = "rgba(255,255,255,.07)";
        ctx.strokeStyle = "rgba(255,255,255,.16)";
      } else if (p.kind === "moss"){
        ctx.fillStyle = "rgba(46,229,157,.10)";
        ctx.strokeStyle = "rgba(46,229,157,.22)";
      } else {
        ctx.fillStyle = "rgba(255,255,255,.05)";
        ctx.strokeStyle = "rgba(255,255,255,.14)";
      }

      roundRect(ctx, x, y, p.w, p.h, 12);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.stroke();

      // neon edge line
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = "rgba(46,229,157,.25)";
      ctx.beginPath();
      ctx.moveTo(x+10, y+2);
      ctx.lineTo(x+p.w-10, y+2);
      ctx.stroke();

      ctx.restore();
    }
  }

  drawCoins(coins, camera){
    const { ctx } = this;
    for (const c of coins){
      if (c.collected) continue;
      const x = Math.round(c.x - camera.x);
      const y = Math.round(c.y - camera.y);

      const pulse = 0.6 + 0.4*Math.sin(c.t*6);
      ctx.save();
      ctx.shadowColor = "rgba(46,229,157,.35)";
      ctx.shadowBlur = 16;
      ctx.fillStyle = `rgba(46,229,157,${0.35 + 0.35*pulse})`;
      ctx.beginPath();
      ctx.arc(x + c.r, y + c.r, c.r, 0, Math.PI*2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,255,255,.28)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + c.r, y + c.r, c.r-3, 0, Math.PI*2);
      ctx.stroke();

      // inner diamond
      ctx.fillStyle = "rgba(255,255,255,.75)";
      ctx.beginPath();
      ctx.moveTo(x+c.r, y+6);
      ctx.lineTo(x+c.r+6, y+c.r);
      ctx.lineTo(x+c.r, y+c.r+6);
      ctx.lineTo(x+c.r-6, y+c.r);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  drawSpikes(spikes, camera){
    const { ctx } = this;
    for (const s of spikes){
      const x = Math.round(s.x - camera.x);
      const y = Math.round(s.y - camera.y);

      ctx.save();
      ctx.shadowColor = "rgba(255,90,141,.30)";
      ctx.shadowBlur = 14;

      ctx.fillStyle = "rgba(255,90,141,.20)";
      roundRect(ctx, x, y, s.w, s.h, 10);
      ctx.fill();

      // triangles
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,90,141,.78)";
      const n = Math.max(2, Math.floor(s.w / 18));
      const step = s.w / n;
      for (let i=0;i<n;i++){
        const sx = x + i*step;
        ctx.beginPath();
        ctx.moveTo(sx, y+s.h);
        ctx.lineTo(sx + step*0.5, y+4);
        ctx.lineTo(sx + step, y+s.h);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }
  }

  drawDrones(drones, camera){
    const { ctx } = this;
    for (const d of drones){
      const x = Math.round(d.x - camera.x);
      const y = Math.round(d.y - camera.y);

      ctx.save();
      ctx.shadowColor = "rgba(124,92,255,.30)";
      ctx.shadowBlur = 18;

      // body
      ctx.fillStyle = "rgba(124,92,255,.22)";
      roundRect(ctx, x, y, d.w, d.h, 12);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255,255,255,.16)";
      ctx.stroke();

      // eye
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(46,229,157,.85)";
      ctx.beginPath();
      ctx.arc(x + d.w*0.62, y + d.h*0.52, 4 + 1.2*Math.sin(d.t*8), 0, Math.PI*2);
      ctx.fill();

      // wings (lines)
      ctx.strokeStyle = "rgba(255,255,255,.22)";
      ctx.beginPath();
      ctx.moveTo(x + 6, y + d.h*0.5);
      ctx.lineTo(x - 10, y + d.h*0.3);
      ctx.moveTo(x + 6, y + d.h*0.5);
      ctx.lineTo(x - 10, y + d.h*0.7);
      ctx.stroke();

      ctx.restore();
    }
  }

  drawPortal(portal, camera){
    const { ctx } = this;
    const x = Math.round(portal.x - camera.x);
    const y = Math.round(portal.y - camera.y);

    ctx.save();
    ctx.shadowColor = "rgba(46,229,157,.35)";
    ctx.shadowBlur = 26;

    // ring
    ctx.strokeStyle = "rgba(46,229,157,.85)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x + portal.w/2, y + portal.h/2, portal.w/2 - 6, 0, Math.PI*2);
    ctx.stroke();

    // swirl
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = "rgba(124,92,255,.85)";
    ctx.lineWidth = 2;
    for (let i=0;i<6;i++){
      const r = (portal.w/2 - 12) - i*3;
      const a = portal.t*2 + i*0.6;
      ctx.beginPath();
      ctx.arc(x + portal.w/2, y + portal.h/2, r, a, a + Math.PI*1.3);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawParticles(ps, camera){
    const { ctx } = this;
    for (const p of ps.items){
      const x = p.x - camera.x;
      const y = p.y - camera.y;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.kind === "hit" ? "rgba(255,90,141,.85)" : "rgba(46,229,157,.85)";
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawPlayer(player, camera){
    const { ctx } = this;
    const x = Math.round(player.x - camera.x);
    const y = Math.round(player.y - camera.y);

    const blink = player.invulnT > 0 ? (Math.sin(player.animT*24) > 0) : true;
    if (!blink) return;

    // animated legs
    const walk = Math.abs(player.vx) > 1 ? Math.sin(player.animT*16) : 0;

    ctx.save();
    ctx.shadowColor = "rgba(46,229,157,.22)";
    ctx.shadowBlur = 18;

    // body
    ctx.fillStyle = "rgba(255,255,255,.08)";
    roundRect(ctx, x, y, player.w, player.h, 14);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255,255,255,.18)";
    ctx.stroke();

    // neon core
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(46,229,157,.16)";
    roundRect(ctx, x+6, y+10, player.w-12, player.h-18, 12);
    ctx.fill();

    // visor
    ctx.fillStyle = "rgba(124,92,255,.70)";
    roundRect(ctx, x + (player.facing>0 ? 14 : 6), y+14, 14, 10, 8);
    ctx.fill();

    // legs
    ctx.strokeStyle = "rgba(255,255,255,.35)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x+12, y+player.h-6);
    ctx.lineTo(x+10, y+player.h-6 + walk*4);
    ctx.moveTo(x+22, y+player.h-6);
    ctx.lineTo(x+24, y+player.h-6 - walk*4);
    ctx.stroke();

    ctx.restore();
  }

  drawStateLabel(state){
    const { ctx } = this;
    if (state !== "win" && state !== "lose") return;

    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = "black";
    ctx.fillRect(0,0,this.canvas.width,this.canvas.height);
    ctx.globalAlpha = 1;

    ctx.fillStyle = "rgba(255,255,255,.92)";
    ctx.font = "900 34px ui-sans-serif, system-ui";
    ctx.fillText(state === "win" ? "ПОБЕДА" : "ПОРАЖЕНИЕ", 24, 66);

    ctx.font = "500 14px ui-sans-serif, system-ui";
    ctx.fillStyle = "rgba(255,255,255,.70)";
    ctx.fillText("Открой меню (Esc) и выбери уровень или рестарт", 24, 90);
    ctx.restore();
  }

  _blob(cx, cy, r, color){
    const { ctx } = this;
    const g = ctx.createRadialGradient(cx,cy,0,cx,cy,r);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx,cy,r,0,Math.PI*2);
    ctx.fill();
  }
}

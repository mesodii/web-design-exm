import { clamp } from "./Utils.js";
import { rectIntersect } from "./Collision.js";

export class Player {
  constructor(x,y){
    this.w = 34;
    this.h = 46;
    this.reset(x,y);
    this.hearts = 3;
  }

  reset(x,y){
    this.x = x; this.y = y;
    this.vx = 0; this.vy = 0;
    this.speed = 420;
    this.jumpVel = 860;
    this.onGround = false;

    this.invulnT = 0;
    this.animT = 0;
    this.facing = 1;
  }

  hitbox(){
    // slightly inset for nicer collisions
    return { x: this.x+4, y: this.y+2, w: this.w-8, h: this.h-4 };
  }

  update(dt, input, gravity){
    this.animT += dt;
    if (this.invulnT > 0) this.invulnT -= dt;

    const left = input.isDown("left");
    const right = input.isDown("right");
    const jump = input.wasPressed("jump");

    // horizontal
    let ax = 0;
    if (left) ax -= 1;
    if (right) ax += 1;

    if (ax !== 0) this.facing = ax;

    this.vx = ax * this.speed;

    // jump
    if (jump && this.onGround) {
      this.vy = -this.jumpVel;
      this.onGround = false;
      input.consume("jump");
    }

    // gravity
    this.vy += gravity * dt;

    // integrate
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // keep some bounds (world bounds handled by camera/world)
    this.x = clamp(this.x, -1000, 100000);
  }

  resolvePlatformCollision(platform){
    const hb = this.hitbox();
    const pr = platform.rect();

    if (!rectIntersect(hb, pr)) return;

    // previous position estimate (for axis separation)
    // We approximate by backing out velocity per frame later? We'll do simple axis resolve:
    // Decide smallest overlap axis
    const overlapX = (hb.x < pr.x)
      ? (hb.x + hb.w - pr.x)
      : (pr.x + pr.w - hb.x);

    const overlapY = (hb.y < pr.y)
      ? (hb.y + hb.h - pr.y)
      : (pr.y + pr.h - hb.y);

    if (overlapX < overlapY) {
      // resolve X
      if (hb.x < pr.x) this.x -= overlapX;
      else this.x += overlapX;
      this.vx = 0;
    } else {
      // resolve Y
      if (hb.y < pr.y) {
        // landing on platform
        this.y -= overlapY;
        this.vy = 0;
        this.onGround = true;
      } else {
        // hitting head
        this.y += overlapY;
        this.vy = Math.max(0, this.vy);
      }
    }
  }
}

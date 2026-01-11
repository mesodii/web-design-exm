export class Coin {
  constructor(x,y){
    this.x=x; this.y=y;
    this.r = 10;
    this.t = 0;
    this.collected = false;
  }
  update(dt){ this.t += dt; }
  rect(){ return { x:this.x, y:this.y, w:this.r*2, h:this.r*2 }; }
}

export class Spike {
  constructor(x,y,w,h){
    this.x=x; this.y=y; this.w=w; this.h=h;
  }
  rect(){ return { x:this.x, y:this.y, w:this.w, h:this.h }; }
}

export class Drone {
  constructor(x,y,w,h,range=160,speed=120){
    this.x=x; this.y=y; this.w=w; this.h=h;
    this.baseX = x;
    this.range = range;
    this.speed = speed;
    this.dir = 1;
    this.t = 0;
  }
  update(dt){
    this.t += dt;
    this.x += this.dir * this.speed * dt;
    if (this.x > this.baseX + this.range) this.dir = -1;
    if (this.x < this.baseX - this.range) this.dir = 1;
    // slight float
    this.y += Math.sin(this.t*3) * 0.15;
  }
  rect(){ return { x:this.x, y:this.y, w:this.w, h:this.h }; }
}

export class Portal {
  constructor(x,y,w,h){
    this.x=x; this.y=y; this.w=w; this.h=h;
    this.t = 0;
  }
  update(dt){ this.t += dt; }
  rect(){ return { x:this.x, y:this.y, w:this.w, h:this.h }; }
}

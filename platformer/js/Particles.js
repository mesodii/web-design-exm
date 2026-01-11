export class ParticleSystem {
  constructor(){
    this.items = [];
  }

  clear(){ this.items.length = 0; }

  burst(x,y,count=16){
    for (let i=0;i<count;i++){
      const a = Math.random()*Math.PI*2;
      const sp = 90 + Math.random()*220;
      const kind = (Math.random() < 0.35) ? "hit" : "coin";
      this.items.push({
        x, y,
        vx: Math.cos(a)*sp,
        vy: Math.sin(a)*sp - 60,
        r: 1.5 + Math.random()*2.6,
        life: 0.6 + Math.random()*0.6,
        maxLife: 0.6 + Math.random()*0.6,
        kind
      });
    }
  }

  update(dt){
    const g = 800;
    for (const p of this.items){
      p.vy += g*dt;
      p.x += p.vx*dt;
      p.y += p.vy*dt;
      p.life -= dt;
    }
    this.items = this.items.filter(p => p.life > 0);
  }
}

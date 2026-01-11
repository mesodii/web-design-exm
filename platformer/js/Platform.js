export class Platform {
  constructor(x,y,w,h,kind="steel"){
    this.x=x; this.y=y; this.w=w; this.h=h;
    this.kind = kind; // steel | glass | moss
  }
  rect(){ return { x:this.x, y:this.y, w:this.w, h:this.h }; }
}

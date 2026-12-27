// A fast sweep can blur all five tips. Only the small moving region's centre
// and spread leave this class. These samples can extend a turn, never a load.
const width=64,height=48,size=width*height;
export class MotionBand {
  constructor(){
    this.a=new Uint8Array(size);
    this.b=new Uint8Array(size);
  }
  sample(image,t){
    if(this.disabled)return null;
    try{
      if(!this.ctx){
        const canvas=typeof OffscreenCanvas!=='undefined'?
          new OffscreenCanvas(width,height):document.createElement('canvas');
        canvas.width=width;canvas.height=height;
        this.ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
        this.ctx.imageSmoothingQuality='high';
      }
      const ctx=this.ctx;
      ctx.drawImage(image,0,0,width,height);
      const rgba=ctx.getImageData(0,0,width,height).data;
      for(let i=0,j=0;i<size;i++,j+=4)this.b[i]=(rgba[j]*3+rgba[j+1]*6+rgba[j+2])*.1;
      // The source video isn't mirrored. Put the centroid in landmark coordinates.
      return this.compare(t,true);
    }catch{
      this.disabled=true;
      return null;
    }
  }
  compare(t,mirror){
    const dt=t-this.last;this.last=t;
    const a=this.a,b=this.b;this.a=b;this.b=a;
    if(!dt||dt<0||dt>190)return null;
    let n=0,x=0,y=0,u=0,v=0;
    for(let i=0;i<size;i++){
      const d=Math.min(30,Math.abs(a[i]-b[i])-15);
      if(d<=0)continue;
      const col=i%width,row=i>>>6;
      n+=d;x+=d*col;y+=d*row;u+=d*col*col;v+=d*row*row;
    }
    // Whole-frame movement, exposure changes and tiny noise aren't a hand.
    if(n<size*.23||n>size*11.5)return null;
    x/=n;y/=n;
    const sx=Math.sqrt(Math.max(0,u/n-x*x))/width,sy=Math.sqrt(Math.max(0,v/n-y*y))/height;
    if(sx>.265||sy>.305||sx+sy>.416)return null;
    return {x:mirror?1-(x+.5)/width:(x+.5)/width,y:(y+.5)/height,sx,sy,mass:n/(size*30)};
  }
}

import type { Block, Material, Model, Point } from "./models";

// Faces are sorted once per viewing quadrant. Two disjoint boxes can
// overlap in projection only if their separating axes agree on depth.
function backToFront(blocks: Block[], sx: number, sy: number) {
  const axes = [sx, sy, 1];
  const result: Block[] = [];
  const seen = new Set<Block>();
  function visit(a: Block) {
    if (seen.has(a)) return;
    seen.add(a);
    for (const b of blocks) {
      if (seen.has(b)) continue;
      let behind = false, ahead = false;
      for (let k = 0; k < 3; k++) {
        if (axes[k] > 0 ? b.hi[k] <= a.lo[k] : b.lo[k] >= a.hi[k]) behind = true;
        if (axes[k] > 0 ? b.lo[k] >= a.hi[k] : b.hi[k] <= a.lo[k]) ahead = true;
      }
      if (behind && !ahead) visit(b);
    }
    result.push(a);
  }
  blocks.forEach(visit);
  return result;
}

const tones: Record<Material, [number,number]> = {
  stone:[24,83], slab:[14,93], glass:[32,73], screen:[44,79],
  wood:[22,79], water:[21,74], wall:[21,86], fabric:[28,80], brass:[42,61], rug:[12,90]
};

export function renderer(ctx: CanvasRenderingContext2D, model: Model) {
  const {width:w,depth:d,height:h,blocks,lamps}=model;
  const orders = [[1,1],[-1,1],[-1,-1],[1,-1]].map(([x,y])=>backToFront(blocks,x,y));
  const diagonal = Math.hypot(w,d);
  return (angle:number, pitch:number, dark:boolean) => {
    const {width,height}=ctx.canvas;
    const co=Math.cos(angle), si=Math.sin(angle), rise=Math.sin(pitch), up=Math.cos(pitch);
    const scale=Math.min(width*.92/diagonal,height*.9/(diagonal*rise+h*up));
    const sx=co>=0, sy=si>=0;
    const order=orders[sx ? (sy ? 0 : 3) : (sy ? 1 : 2)];
    const ink=dark?"#f2e2bc":"#574631";
    const unit=Math.max(1,Math.min(width/590,height/488));
    const project=(x:number,y:number,z:number): [number,number] => [
      width/2+((x-w/2)*si-(y-d/2)*co)*scale,
      height*.5+(((x-w/2)*co+(y-d/2)*si)*rise-(z-h/2)*up)*scale,
    ];

    ctx.clearRect(0,0,width,height);
    ctx.strokeStyle=ink;
    ctx.lineJoin="round";
    ctx.lineCap="round";
    function line(a:Point,b:Point,factor=1) {
      ctx.beginPath();ctx.lineWidth=unit*factor;
      ctx.moveTo(...project(...a));ctx.lineTo(...project(...b));ctx.stroke();
    }
    function face(points:Point[], shade:number,material:Material) {
      ctx.beginPath();
      ctx.moveTo(...project(...points[0]));
      for(let i=1;i<4;i++) ctx.lineTo(...project(...points[i]));
      ctx.closePath();
      ctx.fillStyle="hsl(38 "+(material==="brass"?36:material==="wood"?19:9)+"% "+(tones[material][dark?0:1]+shade)+"%)";
      if(material!=="screen")ctx.fill();
      ctx.lineWidth=unit*.96;ctx.stroke();
    }

    ctx.globalAlpha=.26;
    ctx.lineWidth=.74*unit;
    ctx.setLineDash([3*unit,5*unit]);
    ctx.beginPath();ctx.arc(width/2,height/2,height*.46,0,2*Math.PI);ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha=.18;
    for(let i=0;i<=10;i++){
      line([w*i/10,-55,0],[w*i/10,d+55,0],.7);
      line([-55,d*i/10,0],[w+55,d*i/10,0],.7);
    }
    for (const x of [0,w]) for(const y of [0,d]){
      line([x,y,-15],[x,y,h+13],.68);
      line([x-5,y,-10],[x+5,y,-10],.9);
    }
    ctx.globalAlpha=1;

    for(const b of order){
      const [x,y,z]=b.lo, [X,Y,Z]=b.hi;
      const a=sx?X:x, v=sy?Y:y, n=b.divisions, m=b.material;
      const cut=b.cutaway==="x"?co:b.cutaway==="y"?si:1;
      ctx.globalAlpha=.075+.925*Math.min(1,Math.max(0,(cut+.19)/.34));
      face([[x,v,z],[X,v,z],[X,v,Z],[x,v,Z]],3*si,m);
      face([[a,y,z],[a,Y,z],[a,Y,Z],[a,y,Z]],-4*co,m);
      face([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],dark?-8:5,m);
      if(m==="water") {
        ctx.globalAlpha=.58;
        for(let j=0;j<64;j++){
          const u=x+j*3.7, r=y+2+j*7%20;
          line([u,r,Z],[u+8+j%12,r,Z],.6);
        }
      }
      if(m==="glass"&&n&&Z-z>8) {
        for(let k=5;k<=7;k+=2){
          line([x,v,Z-k],[X,v,Z-k],.68);line([a,y,Z-k],[a,Y,Z-k],.68);
        }
      }
      for(let j=1;j<n;j++){
        const u=x+(X-x)*j/n,r=y+(Y-y)*j/n;
        if(m==="slab"||Z-z<4){
          ctx.globalAlpha=m==="slab"?.18:.72;
          line([u,y,Z],[u,Y,Z],.76);
          if(m==="slab")line([x,r,Z],[X,r,Z],.76);
        }else{
          if(X-x>Y-y||m==="glass")line([u,v,z],[u,v,Z],.85);
          if(X-x<Y-y||m==="glass")line([a,r,z],[a,r,Z],.85);
        }
      }
    }
    ctx.globalAlpha=1;
    for (const [x,y,z] of lamps){
      line([x,y,h],[x,y,z],1);
      const [u,v]=project(x,y,z);
      ctx.beginPath();ctx.arc(u,v,scale*11,0,Math.PI*2);
      ctx.fillStyle=dark?"#39342a":"#f7f1e6";ctx.fill();ctx.stroke();
    }
  };
}

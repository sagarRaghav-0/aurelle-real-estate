// Coordinates are metres. The lens faces +Z. Only the camera moves.
export const route = { end: 20.6, bays: 8, pitch: 2.65, first: .71 };
export const surfaces = [
  "/contact/neem-wide.webp",
  "/contact/limestone.webp",
  "/contact/neem-garden.webp",
  "/projects/loft.webp", // Shared with the carousel so the lounge texture is downloaded once.
];

type Point = [number, number, number];
const vertex = `#version 300 es
  in vec3 position;
  in vec2 local;
  in float surface;
  in float light;
  uniform vec3 eye;
  uniform vec2 lens;
  out vec2 uv;
  out vec3 world;
  out float gain;
  flat out int kind;
  void main(){
    vec3 p = position - eye;
    gl_Position = vec4(p.xy*lens,1.001*p.z-.065,p.z);
    world = position;
    uv = local;
    kind = int(surface);
    gain = light;
  }`;

const fragment = `#version 300 es
  precision highp float;
  in vec2 uv;
  in vec3 world;
  in float gain;
  flat in int kind;
  uniform vec3 eye;
  uniform sampler2D stone;
  uniform sampler2D paving;
  uniform sampler2D garden;
  uniform sampler2D lounge;
  out vec4 pixel;

  // The front and the reveal of each pier use separate regions of the wide photograph.
  vec3 limestone(vec2 q, float face) {
    vec2 pos = vec2(mix(.081,.231,q.x),mix(.011,.694,q.y));
    vec2 side = vec2(mix(.235,.265,q.x),mix(.015,.9,q.y));
    return texture(stone,mix(pos,side,face)).rgb;
  }
  float line(float x, float width) {
    float a=max(.0001,fwidth(x));
    return 1.-smoothstep(max(0.,width-a),width+a,abs(x));
  }
  void main(){
    float x=world.x, y=world.y, z=world.z;
    float bay=mod(z-1.12+1.325,2.65)-1.325;
    float top=3.45;
    float height=min(y,top-y);
    vec3 col;
    if(kind==0) {
      col=texture(garden,uv).rgb;
      col*=1.-.22*exp(-max(0.,y)*14.);
    } else if(kind==1) {
      // Daylight, alternating bands cast by the piers and grounded contact shadows.
      col=texture(paving,vec2((x+1.5)/3.,(z+.37)/4.5)).rgb;
      float beam=abs(mod(z-1.12-.43*(x+1.5)+1.325,2.65)-1.325);
      float shade=(1.-smoothstep(.4,.57,beam))*(1.-smoothstep(19.6,21.1,z));
      col *= mix(vec3(1.10,1.055,.97),vec3(.69,.71,.77),shade);
      float pier=length(max(vec2(abs(x+2.0)-.51,abs(bay)-.415),vec2(0.)));
      float ao=.46*exp(-pier*6.)+.32*exp(-abs(x-1.55)*6.);
      col*=1.-ao*(1.-smoothstep(19.9,20.6,z));
      col*=1.-.38*exp(-abs(24.6-z)*3.);
      col*=1.+.095*smoothstep(18.7,22.,z);
    } else if(kind==2) {
      vec2 tile=vec2(x*.21,z*.23);
      vec2 folded=1.-abs(mod(tile,2.)-1.);
      col=texture(stone,vec2(.405,.003)+folded*vec2(.081,.117)).rgb;
      col*=vec3(.93,.913,.94)*(1.-.23*exp(-abs(x-1.5)*4.)-.13*exp(-abs(x+1.5)*4.));
      col*=1.-.13*line(mod(z+.6,1.2)-.6,.003);
      float spot=length(vec2(x,mod(z-.15,2.65)-1.325));
      col+=vec3(.34,.19,.065)*exp(-spot*8.);
      col=mix(col,vec3(.32,.19,.1),line(spot,.077));
      col=mix(col,vec3(1.,.956,.75),line(spot,.057));
    } else if(kind==3 || kind==4) {
      col=limestone(uv,kind==3 ? 0. : 1.);
      col*=1.-.34*exp(-height*9.)-.12*exp(-height*2.);
      col*=1.-.1*line(mod(y+.43,.86)-.43,.0018);
      if(kind==3) col+=vec3(.045,.034,.02)*line(uv.x-.99,.005);
    } else if(kind==5) {
      // Reflections are sampled along the reflected view ray, not painted on the glass.
      vec3 ray=normalize(world-eye);
      vec3 mirrored=vec3(-ray.x,ray.y,ray.z);
      float k=min(8.0/max(.001,ray.x),(24.6-z)/max(.001,ray.z));
      vec3 hit=world+k*mirrored;
      vec3 trees=texture(garden,vec2(.5+(hit.x+hit.z)*.087,.874-hit.y*.156)).rgb;
      vec3 room=texture(lounge,vec2((z+.5)/7.,.99-y/3.48)).rgb;
      float fresnel=pow(1.-max(0.,ray.x),2.);
      float reflection=.27+.57*fresnel;
      col=mix(room*vec3(.94,.88,.78),trees*vec3(.90,.84,.77),reflection);
      col*=1.-.43*exp(-max(0.,height)*3.);
      col+=vec3(.33,.195,.075)*line(y-2.92,.012);
      col+=vec3(.10,.052,.018)*exp(-abs(y-2.92)*10.);
    } else if(kind==6) {
      col=vec3(.26,.17,.105);
      col+=vec3(.42,.32,.18)*line(uv.x-.1,.025);
      col+=vec3(.1,.055,.018)*pow(max(0.,1.-abs(uv.x-.35)),5.);
      col*=.9+.13*sin(y*5.+z);
    } else {
      col=vec3(.15,.107,.07);
    }
    col*=gain;
    col+=vec3(.055,.042,.029)*smoothstep(6.,24.,world.z-eye.z);
    pixel=vec4(col,1.);
  }`;

function structure() {
  const out:number[]=[];
  function quad(kind:number, a:Point,b:Point,c:Point,d:Point,light=1,flip=false) {
    const push=(p:Point,u:number,v:number)=>out.push(...p,flip?1-u:u,v,kind,light);
    push(a,0,0);push(b,1,0);push(c,1,1);
    push(a,0,0);push(c,1,1);push(d,0,1);
  }
  function upright(kind:number, x:number,z:number, x2:number,z2:number, light=1,
                    flip=false, bottom=0, top=3.45) {
    quad(kind,[x,top,z],[x2,top,z2],[x2,bottom,z2],[x,bottom,z],light,flip);
  }
  function horizontal(kind:number,x:number,z:number,x2:number,z2:number,y:number) {
    quad(kind,[x,y,z],[x2,y,z],[x2,y,z2],[x,y,z2]);
  }
  function post(z:number, w:number, depth:number) {
    const x=1.55-depth;
    upright(6,x,z,1.56,z,1.55);
    upright(6,x,z,x,z+w,.64);
    upright(7,1.56,z+w,x,z+w);
  }
  const last=20.4;
  for(let i=0;i<route.bays;i++){
    const z=route.first+i*route.pitch;
    const light=[.91,1,.94,1.06,.96,.99,.9,1.04][i];
    upright(3,-2.54,z,-1.5,z,light,i%3===2);
    upright(4,-1.5,z,-1.5,z+.82,light*1.1);
    upright(4,-2.54,z,-2.54,z+.82);
    upright(7,-2.54,z+.82,-1.5,z+.82);
    // Bronze storefront posts, recessed glazing and limestone dividers.
    upright(6,1.43,z,1.62,z,1.14);
    upright(3,1.43,z,1.43,z+.32,.88);
    post(z+.33,.065,.066);
    post(z+1.46,.056,.047);
    if(i<route.bays-1)post(z+2.56,.06,.06);
  }
  upright(7,1.41,20.21,1.69,20.21);
  upright(6,1.41,20.21,1.41,last);
  upright(6,1.485,0,1.485,last,1.2,false,0,.104);
  upright(7,1.485,0,1.485,last,1,false,3.33,3.45);
  horizontal(6,1.485,0,1.55,last,.104);
  upright(5,1.55,0,1.55,last);
  horizontal(2,-2.7,0,1.68,last,3.45);
  horizontal(1,-9.,0,9.,24.6,0);
  // The planting behind the columns is several metres beyond them.
  for(let i=0;i<3;i++) {
    const z=i*9.;
    upright(0,-6,z,-6,z+9,.92,i%2===1,-.69,4.8);
    upright(0,6,z,6,z+9,.9,i%2!==1,-.69,4.8);
  }
  upright(0,-6.2,24.6,6.2,24.6,1,false,-.78,5.42);
  return new Float32Array(out);
}

export type ArcadeCamera = {
  draw:(width:number,height:number,position:number)=>void;
  dispose:()=>void;
};

export function buildArcade(canvas:HTMLCanvasElement, images:HTMLImageElement[]):ArcadeCamera | undefined {
  const gl=canvas.getContext("webgl2",{alpha:false,antialias:true,depth:true});
  if(!gl || gl.isContextLost()) return;
  const program=gl.createProgram();
  if(!program) return;
  const buffer=gl.createBuffer();
  const textures:WebGLTexture[]=[];
  const dispose=()=>{
    for(const texture of textures) gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
  for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(type);
    if(!shader) {dispose();return;}
    gl.shaderSource(shader,code);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) {dispose();return;}
  gl.useProgram(program);
  const mesh=structure();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
  for(const [attribute,offset,count] of [["position",0,3],["local",3,2],["surface",5,1],["light",6,1]] as const){
    const id=gl.getAttribLocation(program,attribute);
    gl.enableVertexAttribArray(id);
    gl.vertexAttribPointer(id,count,gl.FLOAT,false,28,offset*4);
  }
  const eye=gl.getUniformLocation(program,"eye");
  const lens=gl.getUniformLocation(program,"lens");
  const anisotropic=gl.getExtension("EXT_texture_filter_anisotropic");
  try {
    for(const [i,image] of images.entries()) {
      const tex=gl.createTexture();
      if(!tex) {dispose();return;}
      textures.push(tex);
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);
      gl.generateMipmap(gl.TEXTURE_2D);
      if(anisotropic) gl.texParameterf(gl.TEXTURE_2D,anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(4,gl.getParameter(anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      gl.uniform1i(gl.getUniformLocation(program,["stone","paving","garden","lounge"][i]),i);
    }
  } catch {dispose();return;}
  if(gl.getError()!==gl.NO_ERROR) {dispose();return;}
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(.67,.61,.43,1);
  return {
    dispose,
    draw(w,h,t) {
      const dpi=Math.min(devicePixelRatio,2.5,Math.sqrt(3600000/(w*h)),2800/Math.max(w,h));
      const width=Math.round(w*dpi),height=Math.round(h*dpi);
      if(canvas.width!==width || canvas.height!==height) {
        canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);
      }
      const focal=Math.max(w*.56,h*.76);
      gl.uniform2f(lens,2*focal/w,2*focal/h);
      gl.uniform3f(eye,.065*Math.sin(t*6.283),1.69+.018*Math.sin(t*9.425),.095+(route.end-.095)*t);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES,0,mesh.length/7);
    }
  };
}

// For devices with WebGL disabled, project the same bays with the Canvas 2D
// painter's algorithm. Scanlines on the ground follow the moving camera.
export function softwareArcade(host: HTMLElement, images: HTMLImageElement[]):ArcadeCamera {
  const canvas=document.createElement("canvas");
  const ctx=canvas.getContext("2d",{alpha:false})!;
  const [stone,paving,garden,room]=images;
  const repeat=(v:number)=>1-Math.abs((v%2)-1);
  host.replaceChildren(canvas);
  return {
    dispose(){canvas.remove();},
    draw(width,height,t) {
      const d=Math.min(devicePixelRatio,1440/Math.max(width,height),Math.sqrt(1260000/(width*height)));
      const w=Math.round(width*d),h=Math.round(height*d);
      if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
      const f=Math.max(w*.56,h*.76),cx=w*.5,cy=h*.5;
      const x=.065*Math.sin(t*6.283),y=1.69+.018*Math.sin(t*9.425),z=.095+(route.end-.095)*t;
      const s=(v:number)=>f/Math.max(.05,v-z);
      const sky=(k:number)=>cy-(3.45-y)*k;
      const base=(k:number)=>cy+y*k;
      const wall=(k:number)=>cx+(1.55-x)*k;
      const scale=s(24.6), far=s(20.4);
      const border=Math.round(base(scale));
      const opening=scale*12.4;
      const start=cx-opening*.5-x*scale;
      ctx.drawImage(garden,0,0,w,h);
      ctx.drawImage(garden,start,cy-(5.42-y)*scale,opening,opening/2);
      ctx.fillStyle="#c7a27e";
      ctx.fillRect(0,border,w,h-border);
      for(let v=border;v<h;v+=2){
        const k=(v-cy)/y, at=z+f/k;
        const strip=Math.min(paving.height-3,repeat((at+.37)/4.5)*paving.height);
        const span=k*3.45;
        const ox=cx-x*k-span/2;
        ctx.drawImage(paving,0,strip,paving.width,3,ox,v,span+1,2);
        if(ox>0)ctx.drawImage(paving,0,strip,paving.width,3,ox-span,v,span+1,2);
        if(ox+span<w)ctx.drawImage(paving,0,strip,paving.width,3,ox+span,v,span+1,2);
      }
      function polygon(color:string|CanvasGradient,...points:number[]){
        ctx.beginPath();
        ctx.moveTo(points[0],points[1]);
        for(let j=2;j<points.length;j+=2)ctx.lineTo(points[j],points[j+1]);
        ctx.closePath();ctx.fillStyle=color;ctx.fill();
      }
      const a=cx-(2.7+x)*far,b=wall(far),top=sky(far);
      if(top>0){
        const wood=ctx.createLinearGradient(0,0,0,top);
        wood.addColorStop(0,"#c79b71");wood.addColorStop(1,"#a3744d");
        const k=cy/(3.45-y);
        polygon(wood,a,top,b,top,wall(k),0,cx-(2.7+x)*k,0);
        for(let j=0;j<route.bays;j++){
          const l=s(j*route.pitch+1.475);
          if(sky(l)<0)continue;
          ctx.beginPath();ctx.ellipse(cx-x*l,sky(l),.06*l,.02*l,0,0,Math.PI*2);
          ctx.fillStyle="#fff2c1";ctx.fill();ctx.strokeStyle="#604328";ctx.stroke();
        }
      }
      for(let u=Math.max(0,Math.floor(b));u<w;u+=2){
        const k=(u-cx)/(1.55-x),at=z+f/k;
        const p=repeat((at+.5)/7.);
        ctx.drawImage(room,p*(room.width-3),0,3,room.height,u,sky(k),2,3.45*k);
      }
      if(b<w){
        const r=(w-cx)/(1.55-x);
        polygon("#40250544",b,top,w,sky(r),w,base(r),b,base(far));
      }
      for(let j=route.bays-1;j>=0;j--){
        const v=route.first+j*route.pitch;
        for(const dz of [2.56,1.46,.33,0]){
          if(v+dz>20.4)continue;
          const depth=s(v+dz),u=cx+(1.48-x)*depth;
          if(u>w) continue;
          const l=dz===0?.13:.043;
          ctx.fillStyle="#392111";ctx.fillRect(u,sky(depth),l*depth,3.45*depth);
          ctx.fillStyle="#b58955";ctx.fillRect(u,sky(depth),.012*depth,3.45*depth);
        }
        const near=s(v),back=s(v+.82);
        const u=cx-(1.5+x)*near,right=cx-(1.5+x)*back;
        if(right<0)continue;
        const shade=ctx.createLinearGradient(u,0,right,0);
        shade.addColorStop(0,"#956d4b");shade.addColorStop(1,"#65472e");
        polygon(shade,u,sky(near),right,sky(back),right,base(back),u,base(near));
        if(u>0)ctx.drawImage(stone,156,10,288,558,u-near*1.04,sky(near),near*1.04+1,3.45*near);
      }
    }
  };
}

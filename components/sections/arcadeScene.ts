// Coordinates are metres. The lens faces +Z. Only the camera moves.
// Stop inside the final bay so its pillars frame the garden, even in portrait.
export const route = { end: 16.35, bays: 8, pitch: 2.65, first: .71 };
function depth(t: number, aspect: number) {
  const lastColumn = route.first + (route.bays - 1) * route.pitch;
  const end = Math.min(route.end, lastColumn - 3.26 / Math.max(.36, aspect));
  return .095 + (end - .095) * t;
}
export const compactSurfaces = [
  "/compact/stone.webp", "/compact/paving.webp", "/compact/garden.webp", "/compact/glass.webp",
];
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

export function buildArcade(canvas:HTMLCanvasElement, images:HTMLImageElement[], compact:boolean):ArcadeCamera | undefined {
  const gl=canvas.getContext("webgl2",{alpha:false,antialias:!compact,depth:true, powerPreference:compact?"low-power":"default"});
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
  const anisotropic=!compact && gl.getExtension("EXT_texture_filter_anisotropic");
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
      // High-DPI touch screens can otherwise shade several million samples
      // for every scroll event. Keep the CSS size and camera projection intact.
      const dpi=compact
        ? Math.min(devicePixelRatio,1.45,Math.sqrt(760000/(w*h)))
        : Math.min(devicePixelRatio,2,Math.sqrt(3000000/(w*h)),2600/Math.max(w,h));
      const width=Math.round(w*dpi),height=Math.round(h*dpi);
      if(canvas.width!==width || canvas.height!==height) {
        canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);
      }
      const focal=Math.max(w*.56,h*.76);
      gl.uniform2f(lens,2*focal/w,2*focal/h);
      gl.uniform3f(eye,.065*Math.sin(t*6.283),1.69+.018*Math.sin(t*9.425),depth(t,w/h));
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES,0,mesh.length/7);
    }
  };
}

// Low-power fallback. Assemble the same bays once as textured planes. Moving
// one parent replaces hundreds of CPU canvas crops and repaints per frame.
export function softwareArcade(host: HTMLElement, images: HTMLImageElement[]): ArcadeCamera {
  const world=document.createElement("div");
  const [stone, tile, garden, room]=images.map(image=>'url("'+image.src+'")');
  const scale=64;
  const px=(n:number)=>n*scale+"px";
  Object.assign(world.style,{position:"absolute",left:"50%",top:"50%",transformStyle:"preserve-3d",
    transformOrigin:"0 0",width:"0px",height:"0px",willChange:"transform"});
  function surface(x:number,y:number,z:number,w:number,h:number,rotation:string,background:string) {
    const plane=document.createElement("div");
    Object.assign(plane.style,{
      position:"absolute",left:"0px",top:"0px",width:px(w),height:px(h),background,
      transformOrigin:"0 0",transform:"translate3d("+px(x)+","+px(-y)+","+px(-z)+") "+rotation
    });
    world.appendChild(plane);
  }
  const across="rotateX(-90deg)", side="rotateY(90deg)";
  const trees=garden+" center / 100% 100% no-repeat #8d8849";
  surface(-6.25,5.42,24.6,12.5,6.2,"",trees);
  for (let j=0;j<6;j++) {
    surface(-6,5.8,4.5*j,4.55,6.5,side,trees);
  }
  // Keep each panel shorter than its near clipping distance. A single plane
  // crossing the eye can disappear in browsers with software compositing.
  for (let j=0;j<20;j++) {
    const shade="linear-gradient(90deg,#33251177,transparent 45% 89%,#2111055e)";
    // One continuous stone texture across the walking path. Alternate the
    // direction of the panels so their adjoining edges match.
    const flipped = j%2 === 1;
    const edge=1.25*(flipped ? j+1 : j);
    surface(-6.1,0,edge,8.3,1.26,flipped ? "rotateX(90deg)" : across,
      shade+", "+tile+" right center / 56% 100% repeat-x #cba885");
  }
  // A return wall closes the wing beyond the final glass bay.
  surface(1.55,3.45,20.41,4.8,3.46,"","linear-gradient(90deg,#39251a,#684635)");
  for(let j=0;j<16;j++) {
    surface(-2.72,3.45,1.275*j,4.42,1.3,across,
      (j%2?"radial-gradient(circle at 61% 50%,#fffad6 0 1.5%,#76512f 2%,#ffc98260 2.6%,transparent 10%), ":"")+
      "linear-gradient(90deg,#7d4d2f,#d8b48b 55%,#93603d)");
    surface(1.55,3.45,1.275*j,1.3,3.465,side,
      "linear-gradient(180deg,#2c1b0fe6,transparent 12%,#2c1b0f66 88%,#2c1b0fe6), "+
      room+" "+j%4*33.333+"% 50% / 400% 100% no-repeat #422a1a");
  }
  for(let i=0;i<route.bays;i++) {
    const z=route.first+i*route.pitch;
    surface(-2.54,3.45,z,1.065,3.46,"",stone+" 9.5% 3.5% / 666% 146% no-repeat #c4a48a");
    surface(-2.54,3.45,z+.83,1.065,3.46,"","linear-gradient(#3e2b1966,#26120955), "+stone+" 9.5% 3.5% / 666% 146% no-repeat #c4a48a");
    surface(-1.49,3.45,z,.84,3.46,side,"linear-gradient(#351f0d55,#4a2c1855), "+stone+" 24.3% 16% / 3300% 112% no-repeat #947555");
    surface(1.43,3.45,z,.16,3.46,"","linear-gradient(90deg,#533320,#b8905c 30%,#36241a 40%)");
    surface(1.43,3.45,z,.345,3.46,side,"linear-gradient(90deg,#341f10,#755237 40%,#3c2819)");
    if(i<route.bays-1) surface(1.48,3.45,z+1.46,.09,3.46,"","#392413");
  }
  host.replaceChildren(world);
  let focal=0;
  return {
    draw(width,height,t) {
      const f=Math.max(width*.56,height*.76);
      if (f!==focal) { host.style.perspective=f+"px"; focal=f; }
      const z=f+depth(t,width/height)*scale;
      world.style.transform="translate3d("+px(-.065*Math.sin(t*6.283))+","+
        px(1.69+.018*Math.sin(t*9.425))+","+z+"px)";
    },
    dispose(){world.remove();host.style.removeProperty("perspective");},
  };
}

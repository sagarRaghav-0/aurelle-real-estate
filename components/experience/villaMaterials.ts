import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
// A single texture supplies the grain of timber, stone and water.
export function noiseTile() {
  const bytes = new Uint8Array(65536);
  let seed = 51;
  for (let i = 0; i < bytes.length; i++) {
    seed = (seed * 16807) % 2147483647;
    bytes[i] = seed % 256;
  }
  const t = new T.DataTexture(bytes, 256, 256, T.RedFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
export function villaMaterial(night: T.IUniform<number>, tile: T.Texture) {
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { night, noiseTex: { value: tile } },
    // The model has a custom _BAKE attribute for sky, sun, lamps and finish ID.
    vertexShader: `
 attribute vec4 _bake;
 attribute vec3 color;
 varying vec3 p,n,base;
 varying vec4 lighting;
 void main(){
 p=(modelMatrix*vec4(position,1.)).xyz;
 n=normal; base=color; lighting=_bake;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
    fragmentShader: `
 varying vec3 p,n,base;
 varying vec4 lighting;
 uniform float night;
 uniform sampler2D noiseTex;
 float noiseAt(vec2 a){return texture2D(noiseTex,a/256.).r-.5;}
 float seam(float a){
  float w=max(.001,fwidth(a));
  return (1.-smoothstep(.002,.002+w,abs(fract(a+.5)-.5)))*clamp(.04/w,0.,1.);
 }
 void main(){
  vec3 norm=normalize(n),axis=abs(norm),v=normalize(cameraPosition-p);
  vec2 st=axis.y>.7?p.xz:(axis.x>axis.z?p.zy:p.xy);
  float occ=lighting.x,sun=lighting.y,lamp=lighting.z;
  float mat=floor(lighting.w*255.+.5);
  float grain=noiseAt(st*210.);
  float detail=1.+grain*.05;
  if(mat==2.){
   float bend=noiseAt(st*2.)*.035;
   vec2 uv=vec2(st.x+bend,st.y);
   detail+=.165*noiseAt(uv*vec2(44.,.93))+.09*noiseAt(uv*vec2(220.,3.))-.25*seam(st.x*6.);
  }else if(mat==1.||mat==6.){
   detail+=.07*noiseAt(st*vec2(9.,104.))+.105*noiseAt(st*vec2(2.5,23.))+.07*noiseAt(st*2.)+.03*grain;
   if(mat==6.)detail-=.24*max(seam(st.x/1.5),seam(st.y/.94));
  }else if(mat==3.)detail+=.12*grain;
  float outdoor=smoothstep(-5.,2.,p.z);
  float bounce=pow(max(0.,occ),.62);
  vec3 sky=mix(vec3(.94,.91,.88),vec3(.31,.345,.448),night);
  vec3 ambient=(.13+.72*bounce)*sky+vec3(.127,.085,.053)*(1.-outdoor);
  vec3 daylight=vec3(1.,.85,.65)*sun*mix(.54,.045,night);
  vec3 pools=vec3(1.,.726,.436)*lamp*mix(.45,.99,night);
  vec3 c=base*detail*(ambient+daylight+pools);
  if(mat==4.)c+=base*(.13+.25*pow(max(0.,1.-abs(dot(v,norm))),2.));
  if(mat==5.)c=base*vec3(1.27,1.09,.92);
  if(mat==7.)c*=.87;
  vec3 haze=mix(vec3(.99,.815,.63),vec3(.28,.27,.38),night);
  c=mix(c,haze,.34*smoothstep(22.,54.,length(cameraPosition-p)));
  vec3 d=max(c-.78,vec3(0.));c=min(c,vec3(.78))+.22*(1.-exp(-d/.22)); gl_FragColor=vec4(c,1.);
 }`,
  });
}
export function skyDome(night: T.IUniform<number>) {
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { night },
    vertexShader: `varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float night;
 varying vec3 dir;
 void main(){
 vec3 v=normalize(dir);
 float t=smoothstep(-.06,.55,v.y);
 vec3 sky=mix(mix(vec3(1.,.872,.711),vec3(.39,.605,.757),t),mix(vec3(.92,.57,.40),vec3(.075,.114,.221),pow(t,.53)),night);
 float highlight=pow(max(dot(v,normalize(vec3(-.61,.14,-1.))),0.),24.);
 gl_FragColor=vec4(sky+vec3(1.,.58,.24)*highlight*.34,1.);
 }`,
  });
  return new T.Mesh(new T.SphereGeometry(75, 32, 18), mat);
}
export function reflectingPool(tile: T.Texture, night: T.IUniform<number>) {
  const water = new Reflector(new T.PlaneGeometry(16.2, 13.6), {
    textureWidth: 640,
    textureHeight: 384,
    multisample: 0,
    clipBias: 0.001,
    shader: {
      uniforms: {
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        color: { value: null },
        noiseTex: { value: null },
        night: { value: 0 },
      },
      vertexShader: `
 uniform mat4 textureMatrix;
 varying vec4 projected;
 varying vec3 pt;
 void main(){
  projected=textureMatrix*vec4(position,1.);
  pt=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
 }`,
      fragmentShader: `
 varying vec4 projected;
 varying vec3 pt;
 uniform sampler2D tDiffuse,noiseTex;
 uniform float night;
 void main(){
  vec2 uv=projected.xy/projected.w;
  float ripple=texture2D(noiseTex,pt.xz*vec2(.016,.15)).r-.5;
  ripple+=.6*texture2D(noiseTex,pt.xz*vec2(.033,.37)).r-.3;
  vec3 reflected=texture2D(tDiffuse,uv+vec2(.002,.048)*ripple).rgb;
  float facing=normalize(cameraPosition-pt).y;
  vec3 depth=mix(vec3(.055,.34,.34),vec3(.015,.108,.138),night);
  vec3 c=mix(reflected*vec3(.93,.99,1.),depth,.12+facing*.76);
  gl_FragColor=vec4(c+ripple*.037,1.);
 }`,
    },
  });
  const shader = water.material as T.ShaderMaterial;
  shader.uniforms.noiseTex.value = tile;
  shader.uniforms.night = night;
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -0.493, 11.02);
  water.getRenderTarget().texture.type = T.UnsignedByteType;
  return water;
}

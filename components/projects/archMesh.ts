// Camera looks through a recessed arch. Project the texture onto the facade,
// the curved inner surface and the floor at their respective distances.
export function buildArch(canvas: HTMLCanvasElement, texture: HTMLImageElement, tall: boolean, slug: string) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl || gl.isContextLost()) return;
  const program = gl.createProgram();
  if (!program) return;
  const vertex = `
    attribute vec3 point;
    varying vec2 uv;
    uniform float advance;
    uniform vec2 lens;
    void main(){
      uv = point.xy;
      float depth = point.z;
      vec2 plane = (uv - vec2(.5)) * vec2(2.,-2.) * lens;
      gl_Position = vec4(plane * depth, 0.0, depth - advance);
    }`;
  const fragment = `
    precision mediump float;
    uniform sampler2D surface;
    varying vec2 uv;
    void main() { gl_FragColor = texture2D(surface,uv); }`;
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader=gl.createShader(type);
    if (!shader) { gl.deleteProgram(program); return; }
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) { gl.deleteProgram(program); return; }
  gl.useProgram(program);

  // Centre, half span, crown, spring line and sill in texture coordinates.
  const arcade = slug === "neem-arcade";
  const suite = slug === "walnut-suite";
  const [cx,r,top,spring,sill] = tall
    ? arcade ? [.488,.273,.234,.383,.876] : suite ? [.497,.249,.26,.398,.847] : [.495,.273,.247,.389,.865]
    : arcade ? [.49,.305,.147,.45,.859] : suite ? [.498,.292,.149,.402,.863] : [.495,.295,.167,.389,.844];
  const points:number[]=[], triangles:number[]=[];
  const compact = matchMedia("(pointer:coarse), (max-width: 900px)").matches;
  const nx=compact ? 54 : tall ? 100 : 176, ny=compact ? 84 : tall ? 176 : 100;
  for (let j=0;j<=ny;j++) for (let i=0;i<=nx;i++) {
    const u=i/nx,v=j/ny;
    const radial = Math.hypot((u-cx)/r,Math.min(0,v-spring)/(spring-top));
    const wall=1-.095*Math.max(0,Math.min(1,(radial-1)*5));
    const floor=(sill-.5)/Math.max(.01,v-.5);
    points.push(u,v,Math.min(wall,floor));
    if(i<nx && j<ny) {
      const a=j*(nx+1)+i,b=a+nx+1;
      triangles.push(a,b,a+1,a+1,b,b+1);
    }
  }
  const mesh=gl.createBuffer(), indices=gl.createBuffer(), tex=gl.createTexture();
  gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(triangles),gl.STATIC_DRAW);
  const location=gl.getAttribLocation(program,"point");
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location,3,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,1);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const lens=gl.getUniformLocation(program,"lens");
  const advance=gl.getUniformLocation(program,"advance");
  return {
    draw(z:number, width:number, height:number, x:number) {
      const ratio=Math.min(compact ? 1.5 : 2,devicePixelRatio,(compact ? 1440 : 2400)/Math.max(1,width,height));
      const w=Math.round(width*ratio), h=Math.round(height*ratio);
      if (canvas.width!==w || canvas.height!==h) {
        canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(advance,z);
      gl.uniform2f(lens,x,1);
      gl.drawElements(gl.TRIANGLES,triangles.length,gl.UNSIGNED_SHORT,0);
    },
    dispose(){
      gl.deleteBuffer(mesh);gl.deleteBuffer(indices);gl.deleteTexture(tex);gl.deleteProgram(program);
    }
  };
}

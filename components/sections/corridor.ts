// Both views have a different vanishing point and opening size.
// Intersect each camera ray with the ceiling, floor, side walls or end wall.
// The same source photograph is projected onto all five surfaces.
function makeCamera(canvas: HTMLCanvasElement, photo: HTMLImageElement) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false });
  if (!gl || gl.isContextLost()) return;
  const program = gl.createProgram();
  if (!program) return;
  const vertex = `
    attribute vec2 corner;
    varying vec2 screen;
    void main() {
      screen = corner * vec2(.5, -.5) + .5;
      gl_Position = vec4(corner, 0., 1.);
    }`;
  const fragment = `
    precision highp float;
    varying vec2 screen;
    uniform sampler2D photo;
    uniform vec2 span;
    uniform vec2 origin;
    uniform float forward;
    uniform vec2 centre;
    uniform vec2 aperture;
    void main() {
      vec2 ray = (screen - origin) * span;
      vec2 slope = abs(ray) / aperture;
      float side = 1.0 / max(.0001, max(slope.x, slope.y));
      float distance = min(1.0 - forward, side);
      vec2 uv = centre + ray * distance / (distance + forward);
      gl_FragColor = texture2D(photo, uv);
    }`;
  for (const [kind, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader = gl.createShader(kind);
    if (!shader) { gl.deleteProgram(program); return; }
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) { gl.deleteProgram(program); return; }
  gl.useProgram(program);
  const vertices = gl.createBuffer();
  const texture = gl.createTexture();
  gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const attr = gl.getAttribLocation(program,"corner");
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
  const span = gl.getUniformLocation(program,"span");
  const origin = gl.getUniformLocation(program,"origin");
  const forward = gl.getUniformLocation(program,"forward");
  const wide = photo.naturalWidth > photo.naturalHeight;
  const cx = wide ? .499 : .546;
  const cy = wide ? .505 : .529;
  gl.uniform2f(gl.getUniformLocation(program,"centre"),cx,cy);
  gl.uniform2f(gl.getUniformLocation(program,"aperture"),wide ? .035 : .045,wide ? .094 : .053);
  const dispose = () => {
    gl.deleteTexture(texture);
    gl.deleteBuffer(vertices);
    gl.deleteProgram(program);
  };
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  try {
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);
  } catch { dispose(); return; }
  if (gl.getError() !== gl.NO_ERROR) { dispose(); return; }
  return {
    dispose,
    render(w: number, h: number, width: number, height: number, glide: number, offset: number) {
      // Respect high-density screens without drawing a huge offscreen canvas.
      const dpr = Math.min(devicePixelRatio, 3, 3840/Math.max(w,h), Math.sqrt(8300000/(w*h)));
      const x = Math.round(w*dpr), y = Math.round(h*dpr);
      if (x !== canvas.width || y !== canvas.height) {
        canvas.width = x;
        canvas.height = y;
        gl.viewport(0,0,x,y);
      }
      gl.uniform2f(span,w/width,h/height);
      gl.uniform2f(origin,.5+(cx-.5)*width/w,.5+offset/h+(cy-.5)*height/h);
      gl.uniform1f(forward,glide);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
  };
}

export function bindCorridor(root: HTMLElement) {
  const element = root.querySelector<HTMLElement>(".ac-stage");
  if (!element) return;
  const stage = element;
  const frame = stage.querySelector<HTMLElement>(".ac-frame")!;
  const photo = stage.querySelector("img")!;
  const canvas = stage.querySelector("canvas")!;
  const skip = stage.querySelector<HTMLAnchorElement>(".ac-skip")!;
  const gap = root.querySelector<HTMLElement>(".ac-distance")!;
  const motion = matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 480px)");
  const range = (n: number) => Math.min(1,Math.max(0,n));
  const ease = (n: number) => { const t = range(n); return t*t*(3-2*t); };
  let camera: ReturnType<typeof makeCamera>;
  let raf = 0, last = -1;
  let failed = false;
  let w = 0, h = 0, distance = 0;

  function paint() {
    raf = 0;
    if (!motion.matches || failed || !w || !h || !distance) return;
    // p=1 is where the enquiry section reaches the top of the viewport.
    const p = range(-root.getBoundingClientRect().top/distance);
    if (last === p) return;
    last = p;
    const open = ease(p/.43);
    const walk = ease((p-.22)/.46);
    const settle = ease((p-.63)/.15);
    const initialH = Math.min(h*.66, w, Math.max(200,h-206));
    const initialW = initialH*.8;
    const width = initialW+(w-initialW)*open;
    const height = initialH+(h-initialH)*open;
    const offset = Math.min(22,h*.023)*(1-open);
    const x = (w-width)/2, y = (h-height)/2+offset;
    const radius = initialW*.5*(1-ease((p-.17)/.26));
    const edge = radius + "px " + radius + "px 0 0";
    const clip = "inset("+y+"px "+x+"px "+(h-y-height)+"px "+x+"px round "+edge+")";
    frame.style.clipPath = clip;
    stage.style.setProperty("--ac-veil",String(settle));
    stage.style.setProperty("--ac-cue",String(1-ease(p/.14)));
    stage.style.setProperty("--ac-rim",String(1-ease((p-.15)/.18)));
    stage.style.setProperty("--ac-x",x+"px");
    stage.style.setProperty("--ac-y",y+"px");
    stage.style.setProperty("--ac-bottom",(h-y-height)+"px");
    stage.style.setProperty("--ac-curve",radius+"px");
    skip.hidden = p > .61;
    // The arch is a crop of the original lens. Let it open before moving the
    // camera. Limit the optical push to keep detail in the outer columns.
    const ratio = photo.naturalWidth / photo.naturalHeight || .8;
    const fitted = Math.max(width, height*ratio);
    const resolution = photo.naturalWidth / (fitted*devicePixelRatio);
    const budget = Math.min(1, Math.max(.45, resolution));
    if (camera) {
      const advance = ratio > 1 ? .013 : .020;
      camera.render(w,h,fitted,fitted/ratio,walk*advance*budget,offset);
    } else {
      const size = fitted*(1+.065*walk*budget);
      photo.style.width = size+"px";
      photo.style.height = size/ratio+"px";
      photo.style.transform = "translate(-50%,calc(-50% + "+offset+"px))";
    }
  }
  function schedule() { if (!raf && !failed && motion.matches) raf = requestAnimationFrame(paint); }
  function measure() {
    w = stage.clientWidth;
    h = stage.clientHeight;
    distance = h + gap.offsetHeight;
    last = -1;
    schedule();
  }
  function prepare() {
    camera?.dispose();
    camera = undefined;
    if (motion.matches && photo.complete && photo.naturalWidth && !failed && root.dataset.scene === "neem-arcade") {
      camera = makeCamera(canvas,photo);
    }
    stage.toggleAttribute("data-camera",Boolean(camera));
    measure();
  }
  function lost(event: Event) {
    event.preventDefault();
    camera = undefined;
    stage.removeAttribute("data-camera");
    measure();
  }
  function fail() {
    // A missing optional wide file should still allow the original portrait.
    const source = stage.querySelector("source");
    if (source && source.media !== "not all" && matchMedia(source.media).matches) {
      source.media = "not all";
      return;
    }
    failed = true;
    root.setAttribute("data-no-image","");
    prepare();
  }
  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  observer.observe(gap);
  photo.addEventListener("load",prepare);
  photo.addEventListener("error",fail);
  motion.addEventListener("change",prepare);
  canvas.addEventListener("webglcontextlost",lost);
  canvas.addEventListener("webglcontextrestored",prepare);
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("pageshow",measure);
  prepare();
  if (photo.complete && !photo.naturalWidth && photo.currentSrc) fail();
  return () => {
    observer.disconnect();
    photo.removeEventListener("load",prepare);
    photo.removeEventListener("error",fail);
    motion.removeEventListener("change",prepare);
    canvas.removeEventListener("webglcontextlost",lost);
    canvas.removeEventListener("webglcontextrestored",prepare);
    window.removeEventListener("scroll",schedule);
    window.removeEventListener("pageshow",measure);
    cancelAnimationFrame(raf);
    camera?.dispose();
  };
}

// If the final screen is too short for both the fixed navbar and the
// enquiry, let the navbar scroll out with the page. Restore it on reverse.
export function keepEnquiryClear(root: HTMLElement) {
  const bar = document.querySelector(".site-nav")?.closest("header");
  const intro = root.querySelector<HTMLElement>(".ac-intro");
  const finish = root.querySelector<HTMLElement>(".ac-finish");
  if (!bar || !intro || !finish) return;

  let limit = 0;
  let short = false;
  let previous = 0;
  const update = () => {
    const y = short ? Math.min(0, Math.max(-limit,
      intro.getBoundingClientRect().top - 2 * limit)) : 0;
    if (previous === y) return;
    previous = y;
    if (y) {
      bar.style.setProperty("--ac-lift", y + "px");
      bar.setAttribute("data-ac-lift", "");
    } else {
      bar.style.removeProperty("--ac-lift");
      bar.removeAttribute("data-ac-lift");
    }
  };
  const measure = () => {
    limit = bar.offsetTop + bar.offsetHeight + 12;
    const required = finish.getBoundingClientRect().bottom - intro.getBoundingClientRect().top;
    short = innerHeight < required + limit;
    update();
  };
  const observer = new ResizeObserver(measure);
  [bar, intro, finish].forEach(element => observer.observe(element));
  window.addEventListener("resize", measure);
  window.addEventListener("scroll", update, { passive:true });
  measure();
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", measure);
    window.removeEventListener("scroll", update);
    bar.removeAttribute("data-ac-lift");
    bar.style.removeProperty("--ac-lift");
  };
}

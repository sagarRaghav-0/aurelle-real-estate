import type { ArcadeCamera } from "./arcadeScene";

function texture(src:string) {
  const image = new Image();
  image.decoding = "async";
  image.src = src;
  return image.decode().then(() => image);
}

export function bindCorridor(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>(".ac-stage");
  if (!stage) return;
  const canvas = stage.querySelector("canvas")!;
  const scene = stage.querySelector<HTMLElement>(".ac-geometry")!;
  const skip = stage.querySelector<HTMLAnchorElement>(".ac-skip")!;
  const gap = root.querySelector<HTMLElement>(".ac-distance")!;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const clamp = (n:number) => Math.min(1,Math.max(0,n));
  const smooth = (n:number) => {const t=clamp(n); return t*t*(3-2*t);};
  let camera:ArcadeCamera | undefined;
  let renderer: typeof import("./arcadeScene") | undefined;
  let assets:HTMLImageElement[] | undefined;
  let raf=0, alive=true, loading=false, near=false, last=-1, previous=-1;
  let w=0,h=0,distance=0;

  const paint=()=>{
    raf=0;
    if(!motion.matches || !w || !h || !distance) return;
    const travelled=-root.getBoundingClientRect().top;
    // Only the spacer moves the camera. After it, the user scrolls the
    // actual, accessible form over the stationary garden view.
    const position=clamp(travelled/(distance-.12*h));
    const veil=smooth((travelled-distance+.018*h)/(.185*h));
    if(previous!==veil) {
      stage.style.setProperty("--ac-veil",String(veil));
      previous=veil;
    }
    if(last===position) return;
    last=position;
    const t=.62*position+.38*smooth(position);
    stage.style.setProperty("--ac-cue",String(1-smooth(position/.095)));
    stage.style.setProperty("--ac-progress",String(t));
    skip.hidden=position>=.998;
    if(camera) {
      camera.draw(w,h,t);
      stage.dataset.camera=cameraMode;
    }
  };
  const schedule=()=>{
    if (!raf && motion.matches && near) raf=requestAnimationFrame(paint);
  };
  const measure=()=>{
    w=stage.clientWidth;
    h=stage.clientHeight;
    distance=gap.offsetHeight;
    last=-1;
    schedule();
  };
  let cameraMode="webgl";
  const connect=(hardware:boolean)=>{
    if (!renderer || !assets || !alive || !motion.matches) return;
    camera?.dispose();
    camera=undefined;
    if (hardware) {
      try { camera=renderer.buildArcade(canvas,assets); }
      catch { camera=undefined; }
    }
    cameraMode=camera?"webgl":"software";
    camera ??= renderer.softwareArcade(scene,assets);
    measure();
  };
  const load=()=>{
    if (!alive || !motion.matches || !near) return;
    if (camera) { measure(); return; }
    if (assets) { connect(true); return; }
    if (loading) return;
    loading=true;
    import("./arcadeScene").then(module => {
      renderer = module;
      return Promise.all(module.surfaces.map(texture));
    }).then(images=>{
      if (!alive) return;
      assets=images;
      connect(true);
    }).catch(()=>{
      // No long empty scroll if an asset is missing.
      if (alive) root.setAttribute("data-no-image","");
    });
  };
  const lost=(e:Event)=>{e.preventDefault();connect(false);};
  const restored=()=>connect(true);
  const change=()=>{
    if (motion.matches) load();
    else {
      camera?.dispose();
      camera=undefined;
      delete stage.dataset.camera;
    }
  };
  const visible=new IntersectionObserver(entries=>{
    near=entries[entries.length-1].isIntersecting;
    if (near) load();
  },{rootMargin:"1200px 0px"});
  visible.observe(root);
  const observer=new ResizeObserver(measure);
  observer.observe(stage);
  observer.observe(gap);
  canvas.addEventListener("webglcontextlost",lost);
  canvas.addEventListener("webglcontextrestored",restored);
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("pageshow",measure);
  motion.addEventListener("change",change);
  measure();
  return ()=>{
    alive=false;
    visible.disconnect();
    observer.disconnect();
    cancelAnimationFrame(raf);
    camera?.dispose();
    canvas.removeEventListener("webglcontextlost",lost);
    canvas.removeEventListener("webglcontextrestored",restored);
    window.removeEventListener("scroll",schedule);
    window.removeEventListener("pageshow",measure);
    motion.removeEventListener("change",change);
    delete stage.dataset.camera;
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
      intro.getBoundingClientRect().top - limit)) : 0;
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

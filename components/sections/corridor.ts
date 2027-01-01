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
  const bar = stage.querySelector<HTMLElement>(".ac-travel")!;
  const cue = stage.querySelector<HTMLElement>(".ac-cue")!;
  const compact = matchMedia("(pointer: coarse), (hover: none), (max-width: 900px)").matches;
  const skip = stage.querySelector<HTMLAnchorElement>(".ac-skip")!;
  const gap = root.querySelector<HTMLElement>(".ac-distance")!;
  const finish = root.querySelector<HTMLElement>(".ac-finish")!;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const clamp = (n:number) => Math.min(1,Math.max(0,n));
  const smooth = (n:number) => {const t=clamp(n); return t*t*(3-2*t);};
  let camera:ArcadeCamera | undefined;
  let renderer: typeof import("./arcadeScene") | undefined;
  let assets:HTMLImageElement[] | undefined;
  let raf=0, alive=true, loading=false, near=false, last=-1;
  let w=0,h=0,distance=0;

  const paint=()=>{
    raf=0;
    if(!motion.matches || !w || !h || !distance) return;
    const travelled=-root.getBoundingClientRect().top;
    // The form occupies the last frame. No extra screen of scrolling is needed.
    // Allow for fractional pixels at the bottom and a little reverse travel.
    const arrived = travelled >= distance - (root.hasAttribute("data-arrived") ? 36 : 2);
    root.toggleAttribute("data-arrived", arrived);
    if (!arrived && root.hasAttribute("data-direct")) {
      root.removeAttribute("data-direct");
      if (!camera) load();
    }
    const position=arrived ? 1 : clamp(travelled/distance);
    if(last===position) return;
    last=position;
    const t=.62*position+.38*smooth(position);
    if(position < .1 || cue.style.opacity !== "0") cue.style.opacity=String(1-smooth(position/.095));
    bar.style.transform="scaleX("+t+")";
    if (skip.hidden !== arrived) skip.hidden=arrived;
    if(camera) {
      camera.draw(w,h,t);
      if (stage.dataset.camera!==cameraMode) stage.dataset.camera=cameraMode;
    }
  };
  const jump = () => {
    // Synchronise the view before the anchor receives keyboard focus.
    root.setAttribute("data-direct", "");
    cancelAnimationFrame(raf);
    paint();
  };
  const schedule=()=>{
    if (!raf && motion.matches && (near || root.hasAttribute("data-arrived"))) raf=requestAnimationFrame(paint);
  };
  const measure=()=>{
    const width=stage.clientWidth;
    const length=gap.offsetHeight;
    // The walk is measured in viewport heights. A taller window must
    // not send someone composing a message back into the corridor.
    if (length && (width!==w || length!==distance) && root.hasAttribute("data-arrived")) {
      const offset=finish.getBoundingClientRect().top;
      if (offset > 1) window.scrollBy({top:offset,behavior:"instant"});
    }
    w=width;
    h=stage.clientHeight;
    distance=length;
    last=-1;
    schedule();
  };
  let cameraMode="webgl";
  const connect=(hardware:boolean)=>{
    if (!renderer || !assets || !alive || !motion.matches) return;
    camera?.dispose();
    camera=undefined;
    if (hardware) {
      try { camera=renderer.buildArcade(canvas,assets,compact); }
      catch { camera=undefined; }
    }
    cameraMode=camera?"webgl":"software";
    camera ??= renderer.softwareArcade(scene,assets);
    measure();
  };
  const load=()=>{
    // Direct enquiries only need the still photo. Build 3D on a return
    // scroll into the lobby, keeping contact fast on constrained phones.
    if (!alive || !motion.matches || !near || root.hasAttribute("data-direct")) return;
    if (camera) { measure(); return; }
    if (assets) { connect(true); return; }
    if (loading) return;
    loading=true;
    import("./arcadeScene").then(module => {
      renderer = module;
      return Promise.all((compact?module.compactSurfaces:module.surfaces).map(texture));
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
    if (motion.matches) { measure(); load(); }
    else {
      camera?.dispose();
      camera=undefined;
      delete stage.dataset.camera;
    }
  };
  const visible=new IntersectionObserver(entries=>{
    near=entries[entries.length-1].isIntersecting;
    if (near) { measure(); load(); }
  },{rootMargin:compact?"600px 0px":"1050px 0px"});
  visible.observe(root);
  root.setAttribute("data-walk","");
  root.addEventListener("aurelle:contact", jump);
  const observer=new ResizeObserver(measure);
  observer.observe(stage);
  observer.observe(gap);
  canvas.addEventListener("webglcontextlost",lost);
  canvas.addEventListener("webglcontextrestored",restored);
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("resize",measure);
  window.addEventListener("pageshow",measure);
  motion.addEventListener("change",change);
  measure();
  paint();
  return ()=>{
    root.removeEventListener("aurelle:contact", jump);
    root.removeAttribute("data-direct");
    root.removeAttribute("data-walk");
    root.removeAttribute("data-arrived");
    alive=false;
    visible.disconnect();
    observer.disconnect();
    cancelAnimationFrame(raf);
    camera?.dispose();
    canvas.removeEventListener("webglcontextlost",lost);
    canvas.removeEventListener("webglcontextrestored",restored);
    window.removeEventListener("scroll",schedule);
    window.removeEventListener("resize",measure);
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
  let travel = 0;
  let previous = 0;
  const reduced=matchMedia("(prefers-reduced-motion:reduce)");
  const update = () => {
    // Slide the entire bar out by the last pixel, even when only a few
    // lines of the form extend below the fold.
    const active = previous || root.hasAttribute("data-arrived") ||
      !root.hasAttribute("data-walk") || root.hasAttribute("data-no-image") || reduced.matches;
    const y = travel && active
      ? -limit * Math.min(1, Math.max(0, -finish.getBoundingClientRect().top / travel))
      : 0;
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
    // Layout offsets exclude the temporary entrance animation on the heading.
    limit = parseFloat(getComputedStyle(bar).top) + bar.offsetHeight + 12;
    const inset = intro.offsetTop + (intro.offsetParent === finish ? 0 : intro.parentElement!.offsetTop);
    const required = finish.offsetHeight - inset;
    travel = innerHeight < required + limit
      ? Math.min(limit, Math.max(1, finish.offsetHeight - innerHeight - 1)) : 0;
    update();
  };
  const observer = new ResizeObserver(measure);
  const arrival=new MutationObserver(update);
  arrival.observe(root,{attributes:true,attributeFilter:["data-arrived","data-no-image"]});
  [bar, intro, finish].forEach(element => observer.observe(element));
  window.addEventListener("resize", measure);
  window.addEventListener("scroll", update, { passive:true });
  measure();
  return () => {
    observer.disconnect();
    arrival.disconnect();
    window.removeEventListener("resize", measure);
    window.removeEventListener("scroll", update);
    bar.removeAttribute("data-ac-lift");
    bar.style.removeProperty("--ac-lift");
  };
}

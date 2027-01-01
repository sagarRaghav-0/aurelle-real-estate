"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { buildArch } from "./archMesh";
import "./entrance.css";

const arches: Record<string,string> = {
  "neem-arcade":"neem-arcade",
  "courtyard-house":"courtyard-house",
  "walnut-suite":"walnut-suite",
};
type Props = { slug:string; title:string; image:string; children:ReactNode };

export function bindEntrance(root: HTMLElement) {
  const stage=root.querySelector<HTMLElement>(".ae-stage")!;
  const canvas=root.querySelector<HTMLCanvasElement>("canvas")!;
  const frame=stage.querySelector<HTMLElement>(".ae-arch")!;
  const hero=stage.querySelector("header")!;
  const skip=stage.querySelector<HTMLButtonElement>(".ae-skip")!;
  const motion=matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 440px)");
  const portrait=matchMedia("(max-aspect-ratio: 1/1)");
  const clamp=(n:number)=>Math.min(1,Math.max(n,0));
  const range=(p:number,start:number,end:number)=>clamp((p-start)/(end-start));
  const ease=(t:number)=>t*t*(3-2*t);
  const distance=()=>root.offsetHeight-stage.offsetHeight;
  let mesh:ReturnType<typeof buildArch>;
  let raf=0, generation=0, lastZ=-1, lastP=-1;
  let failed=false;
  function draw() {
    raf=0;
    const length=distance();
    const p=length>0?clamp(-root.getBoundingClientRect().top/length):1;
    if (p === lastP) return;
    lastP = p;
    // One uninterrupted camera move. All movement is complete before copy enters.
    const t=range(p,0,.61);
    const u=t*(1.32-.32*t);
    // A slightly faster foreground projection keeps the portal moving past
    // the viewer. Ease the background to a complete stop without changing crops.
    const z=.355*u+.335*Math.pow(u,5);
    const glide=range(u,.58,.94);
    const travel=Math.min(.58,u)+.18*glide*(2-glide);
    const scale=.81/(1-.31*travel);
    const w=stage.clientWidth, h=stage.clientHeight;
    const x=Math.min(1.14, Math.max(1, (portrait.matches ? .56 : 1.55)*h/w));
    const style=stage.style;
    style.setProperty("--photo-scale",String(scale));
    style.setProperty("--entry-hint",String(1-ease(range(p,0,.13))));
    style.setProperty("--entry-shade",String(ease(range(p,.73,.9))));
    const text=ease(range(p,.76,.965));
    style.setProperty("--entry-text",String(text));
    style.setProperty("--rise",(1-text)*86+"px");
    frame.hidden=t>=1;
    if (t<1 && z!==lastZ) {
      if (mesh) mesh.draw(z,w,h,x);
      else frame.style.transform="scale("+x/(1-z)+","+1/(1-z)+")";
      lastZ=z;
    }
    if(t>=1) lastZ=-1;
    skip.hidden=p>.59;
    hero.inert=p<.86;
  }
  function schedule(){
    if(!raf && motion.matches && !failed) raf=requestAnimationFrame(draw);
  }
  function load() {
    const id=++generation;
    mesh?.dispose();mesh=undefined;lastZ=-1;lastP=-1;
    frame.removeAttribute("data-rendered");frame.style.transform="";
    root.toggleAttribute("data-active",motion.matches && !failed);
    if(!motion.matches || failed){ draw();return; }
    const tall=portrait.matches;
    const source=tall?root.dataset.tall!:root.dataset.wide!;
    const asset=new window.Image();
    frame.style.backgroundImage='url("'+source+'")';
    asset.onerror=()=>{if(id===generation){failed=true;load();}};
    asset.onload=()=>{
      if(id!==generation)return;
      try {mesh=buildArch(canvas,asset,tall,root.dataset.arch!);} catch {mesh=undefined;}
      root.setAttribute("data-ready","");
      if(mesh) {frame.setAttribute("data-rendered","");frame.style.transform="";}
      lastZ=-1;lastP=-1;draw();
    };
    root.removeAttribute("data-ready");
    asset.src=source;
    draw();
  }
  function contextLost(e:Event){
    e.preventDefault();
    frame.removeAttribute("data-rendered");mesh=undefined;lastZ=-1;lastP=-1;schedule();
  }
  function jump(){
    window.scrollTo({ top:window.scrollY+root.getBoundingClientRect().top+distance(), behavior:"instant" });
    draw();
    hero.querySelector("a")?.focus({preventScroll:true});
  }
  skip.addEventListener("click",jump);
  motion.addEventListener("change",load);
  portrait.addEventListener("change",load);
  canvas.addEventListener("webglcontextlost",contextLost);
  canvas.addEventListener("webglcontextrestored",load);
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("pageshow",schedule);
  const resize=new ResizeObserver(()=>{lastZ=-1;lastP=-1;schedule();});
  resize.observe(stage);
  load();
  return ()=>{
    generation++;
    cancelAnimationFrame(raf);
    mesh?.dispose();resize.disconnect();
    window.removeEventListener("scroll",schedule);
    window.removeEventListener("pageshow",schedule);
    motion.removeEventListener("change",load);
    portrait.removeEventListener("change",load);
    canvas.removeEventListener("webglcontextlost",contextLost);
    canvas.removeEventListener("webglcontextrestored",load);
    skip.removeEventListener("click",jump);
    hero.inert=false;
  };
}

export default function Entrance({slug,children}: Props) {
  const root=useRef<HTMLDivElement>(null);
  const arch=arches[slug];
  useLayoutEffect(()=>{
    if(root.current && arch) return bindEntrance(root.current);
  },[arch]);
  if(!arch)return <>{children}</>;
  return (
    <div className="ae-entry" ref={root} data-active="" data-arch={arch}
      data-wide={`/arches/${arch}.webp`} data-tall={`/arches/${arch}-tall.webp`}>
      <div className="ae-stage">
        {children}
        <div className="ae-arch" aria-hidden="true">
          <canvas/>
        </div>
        <div className="ae-hint" aria-hidden="true">
          <span>Scroll to enter</span>
          <svg width="14" height="21" viewBox="0 0 14 21" fill="none" stroke="currentColor"><path d="M7 0v19M1 13l6 6 6-6"/></svg>
        </div>
        <button type="button" className="ae-skip">Skip intro <span aria-hidden="true">↘</span></button>
      </div>
    </div>
  );
}

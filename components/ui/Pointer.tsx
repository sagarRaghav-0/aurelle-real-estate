"use client";

import { useEffect, useRef } from "react";

export default function Pointer() {
  const follower = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const house = follower.current;
    if (!house) return;
    const motion = matchMedia("(prefers-reduced-motion: no-preference) and (forced-colors: none)");
    const listeners = new AbortController();
    const opts = { passive:true, signal:listeners.signal };
    let x=0, y=0, targetX=0, targetY=0, frame=0, previous=0;
    let visible=false;
    const hide = () => {
      cancelAnimationFrame(frame);
      frame=0;
      visible=false;
      house.removeAttribute("data-visible");
    };
    const draw = (now:number) => {
      const amount=1-Math.exp(-Math.max(1,now-previous)/48);
      previous=now;
      x+=(targetX-x)*amount;
      y+=(targetY-y)*amount;
      const done=Math.abs(targetX-x)+Math.abs(targetY-y)<.25;
      if (done) { x=targetX; y=targetY; }
      house.style.transform="translate3d("+x+"px,"+y+"px,0)";
      if (!visible) { house.setAttribute("data-visible",""); visible=true; }
      frame=done?0:requestAnimationFrame(draw);
    };
    const move = (e:PointerEvent) => {
      if (e.pointerType!=="mouse" || e.buttons || !motion.matches ||
        !(e.target instanceof Element) ||
        e.target.closest("input,select,textarea,[contenteditable],dialog,nextjs-portal")) {
        if (visible || frame) hide();
        return;
      }
      // Leave the mouse hotspot unobstructed and turn inward at the edges.
      targetX=e.clientX+(e.clientX+46>innerWidth ? -43 : 15);
      targetY=e.clientY+(e.clientY+48>innerHeight ? -43 : 16);
      if (!visible) { x=targetX; y=targetY; }
      if (!frame) { previous=performance.now()-12; frame=requestAnimationFrame(draw); }
    };
    document.addEventListener("pointermove",move,opts);
    document.addEventListener("pointerup",move,opts);
    for (const event of ["pointerdown","pointercancel","pointerleave","keydown","visibilitychange"]) {
      document.addEventListener(event,hide,opts);
    }
    window.addEventListener("blur",hide,opts);
    window.addEventListener("pagehide",hide,opts);
    motion.addEventListener("change",hide,opts);
    return () => {listeners.abort();hide();};
  },[]);

  return (
    <svg ref={follower} className="au-house" viewBox="0 0 32 32" aria-hidden="true"
      focusable="false" width="28" height="28" strokeLinejoin="round" strokeLinecap="round">
      <g stroke="#f1d299" strokeWidth="1.55" fill="#211d19">
        <path d="M5 14v14h22V14L16 4Z"/>
        <path d="M21 8V4h3.7v7M2 16 16 3l14 13" fill="none"/>
        <path d="M13 28v-7a3 3 0 0 1 6 0v7M3.5 28h25" />
      </g>
      <path d="M8 17h2.6v5H8zm13.4 0H24v5h-2.6z" fill="#f6d699"/>
      <circle cx="16" cy="12" r="1.85" fill="#f6d699"/>
    </svg>
  );
}

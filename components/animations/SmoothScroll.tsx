"use client";

import { useEffect } from "react";
import type Lenis from "lenis";


export default function SmoothScroll() {
  useEffect(() => {
    // A narrow desktop window still has a wheel or trackpad.
    const full = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
    let scroller: Lenis | undefined;
    let version = 0;

    function update() {
      const id=++version;
      scroller?.destroy();
      scroller=undefined;
      if (!full.matches) return;
      import("lenis").then(({default: Smooth}) => {
        if (version !== id) return;
        scroller = new Smooth({
          autoRaf: true, anchors: false, lerp: .125, wheelMultiplier: .95, syncTouch: false,
          prevent: node => node.tagName === "DIALOG" || node.tagName === "TEXTAREA",
        });
      }).catch(()=>{ /* Native scrolling and anchors remain available. */ });
    }

    // The React menu has closed before the click reaches the document.
    // Use the same destination and keyboard focus with or without smooth scroll.
    const navigate = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || link.target || link.hasAttribute("download")) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      const direct = link.hash === "#contact" || link.hash === "#ac-enquiry";
      event.preventDefault();
      event.stopPropagation();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      if (scroller) {
        scroller.resize();
        scroller.scrollTo(target, { immediate:direct, lerp:.125 });
      } else {
        const smooth = !direct && matchMedia("(prefers-reduced-motion:no-preference)").matches;
        target.scrollIntoView({block:"start",behavior:smooth ? "smooth" : "instant"});
      }
      if (direct) target.dispatchEvent(new Event("aurelle:contact", { bubbles: true }));
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click",navigate);
    full.addEventListener("change", update);
    update();
    return () => {
      version++;
      document.removeEventListener("click",navigate);
      full.removeEventListener("change", update);
      scroller?.destroy();
    };
  }, []);
  return null;
}

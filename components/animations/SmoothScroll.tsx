"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SmoothScroll() {
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let stop: (() => void) | undefined;
    function update() {
      stop?.();
      stop = undefined;
      if (!motion.matches) return;
      const lenis = new Lenis({
        autoRaf: true,
        anchors: true,
        lerp: 0.09,
        syncTouch: false,
        prevent: node => node.tagName === "DIALOG" || node.tagName === "TEXTAREA",
      });
      const unsubscribe = lenis.on("scroll", () => ScrollTrigger.update());
      stop = () => { unsubscribe(); lenis.destroy(); };
    }
    update();
    motion.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      stop?.();
    };
  }, []);
  return null;
}

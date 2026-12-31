"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      anchors: true,
      lerp: 0.09,
      syncTouch: false,
      prevent: (node) => node.id === "mobile-menu",
    });

    // Keep the existing Lenis frame loop. No second requestAnimationFrame.
    const unsubscribe = lenis.on("scroll", () => ScrollTrigger.update());
    return () => {
      unsubscribe();
      lenis.destroy();
    };
  }, []);

  return null;
}

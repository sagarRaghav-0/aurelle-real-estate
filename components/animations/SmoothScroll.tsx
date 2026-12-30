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
    // Jump to About without animating the rest of the villa.
    const skip = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey ||
        !(event.target instanceof Element)
      )
        return;
      if (!event.target.closest("a[data-skip-tour]")) return;
      const about = document.getElementById("about");
      if (!about) return;
      event.stopPropagation();
      lenis.scrollTo(about, { immediate: true });
    };
    document.addEventListener("click", skip);
    return () => {
      document.removeEventListener("click", skip);
      unsubscribe();
      lenis.destroy();
    };
  }, []);

  return null;
}

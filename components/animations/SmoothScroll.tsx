"use client";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";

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

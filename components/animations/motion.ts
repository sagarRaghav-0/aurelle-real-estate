import { useLayoutEffect, type RefObject } from "react";

// Fine pointers on wide screens can afford the full line-by-line timeline.
// Touch devices use platform scrolling with compositor-friendly text reveals.
export const desktop = "(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const reduce = "(prefers-reduced-motion: reduce)";

function viewportReveal(root: HTMLElement) {
  if (!("IntersectionObserver" in window)) return;
  const nodes = root.querySelectorAll<HTMLElement>("[data-reveal]");
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const element = entry.target as HTMLElement;
      element.dataset.enter = entry.isIntersecting ? "shown" :
        entry.boundingClientRect.bottom <= 0 ? "above" : "below";
    }
  });
  nodes.forEach(element => observer.observe(element));
  return () => {
    observer.disconnect();
    nodes.forEach(element => { delete element.dataset.enter; });
  };
}

export function motionFor(root: HTMLElement, villa?: { image:HTMLElement; caption:HTMLElement }) {
  const full = matchMedia(desktop);
  const reduced = matchMedia(reduce);
  let remove: (()=>void) | undefined;
  let version=0;
  function light() {
    if (villa) {
      root.dataset.mobileReveal = "";
      remove = () => { delete root.dataset.mobileReveal; };
    } else remove = viewportReveal(root);
  }
  function setup() {
    const id=++version;
    remove?.();
    remove=undefined;
    if (reduced.matches) return;
    if (!full.matches) return light();
    import("./scrollText").then(api => {
      if (version !== id) return;
      remove = villa ? api.setupVilla(root, villa.image, villa.caption) : api.setupReading(root);
    }).catch(()=>{ if (version === id) light(); });
  }
  full.addEventListener("change", setup);
  reduced.addEventListener("change",setup);
  setup();
  return () => {
    version++;
    full.removeEventListener("change",setup);
    reduced.removeEventListener("change",setup);
    remove?.();
  };
}

export function useReading(ref:RefObject<HTMLElement|null>) {
  useLayoutEffect(() => {
    if (ref.current) return motionFor(ref.current);
  }, [ref]);
}

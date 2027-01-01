"use client";

import { useEffect, useRef } from "react";
import { MoveHorizontal, Rotate3D } from "lucide-react";

export default function Pointer() {
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ring.current;
    if (!node) return;
    const enabled = matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) and (forced-colors:none)");
    const root = document.documentElement;
    const controller = new AbortController();
    const opts = { passive:true, signal:controller.signal };
    let frame = 0, x = 0, y = 0;
    function hide() {
      cancelAnimationFrame(frame);
      frame = 0;
      root.removeAttribute("data-au-pointer");
    }
    const draw = () => {
      frame = 0;
      node.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    };
    const follow = (event: PointerEvent) => {
      const el = event.target;
      if (!enabled.matches || event.pointerType !== "mouse" || !(el instanceof Element) ||
          el.closest('dialog, input, textarea, select, [contenteditable], [aria-disabled=true], :disabled, nextjs-portal') ||
          document.querySelector('dialog[open]')) {
        hide();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      const mode = el.closest("a[href],button") ? "link" : el.closest("[data-orbit] canvas") ?
        "turn" : el.closest("#projects [data-held]") ? "drag" : "plain";
      if (node.dataset.mode !== mode) node.dataset.mode = mode;
      if (!root.hasAttribute("data-au-pointer")) {
        draw();
        root.setAttribute("data-au-pointer", "");
      } else if (!frame) frame = requestAnimationFrame(draw);
    };
    document.addEventListener("pointermove", follow, opts);
    document.addEventListener("pointerover", follow, opts);
    document.addEventListener("pointerdown", follow, opts);
    document.addEventListener("pointerleave", hide, opts);
    document.addEventListener("pointercancel", hide, opts);
    document.addEventListener("keydown", hide, opts);
    window.addEventListener("blur", hide, opts);
    window.addEventListener("pagehide", hide, opts);
    enabled.addEventListener("change", hide, opts);
    return () => { controller.abort(); hide(); };
  }, []);
  return <div className="au-pointer" aria-hidden="true" ref={ring}>
    <span><MoveHorizontal size={22}/><Rotate3D size={21}/></span>
  </div>;
}

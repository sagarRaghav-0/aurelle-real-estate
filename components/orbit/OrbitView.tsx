"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import styles from "./OrbitView.module.css";

export default function OrbitView({ title, drawing }: {title:string; drawing:string}) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let stopped = false;
    let dispose: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import("./controls").then(({ mountOrbit }) => {
        if (!stopped) dispose = mountOrbit(element, drawing);
      }).catch(() => {
        // If the chunk fails, keep the accessible architectural drawing.
        element.removeAttribute("data-ready");
      });
    }, { rootMargin: "900px 0px" });
    observer.observe(element);
    return () => { stopped = true; observer.disconnect(); dispose?.(); };
  }, [drawing]);

  return (
    <div ref={host} className={styles.viewer} data-orbit="" role="group" aria-label={title + " model"}>
      <div className={styles.stage}>
        <Image src={drawing} alt={title + " concept drawing"} unoptimized fill />
        <canvas tabIndex={0} aria-label={title + " 360 degree view. Use arrow keys to rotate or tilt, Home to reset."} />
      </div>
      <div className={styles.controls}>
        <button type="button" data-spin="-1" aria-label="Rotate left"><ChevronLeft size={17} /></button>
        <span data-reveal="" className={styles.hint}><b>360°</b> <span>Drag to rotate</span></span>
        <button type="button" data-spin="1" aria-label="Rotate right"><ChevronRight size={17} /></button>
        <button type="button" data-spin="0" title="Reset view" aria-label="Reset view"><RotateCcw size={15} /></button>
      </div>
    </div>
  );
}


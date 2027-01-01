"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, MoveHorizontal } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { setupReading } from "@/components/animations/scrollText";
import { projects, slideDelay } from "@/config/projects";
import styles from "./Projects.module.css";

const count = projects.length;
const wrap = (i: number) => (i + count) % count;
const number = (n: number) => String(n).padStart(2, "0");

export default function Projects() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; dx: number } | null>(null);
  const pending = useRef(0);
  const [index, select] = useState(0);
  const [nearby, setNearby] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [reading, setReading] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const [reduced, setReduced] = useState(false);
  const project = projects[index];
  const playing = count > 1 && visible && !paused && !held && !reading && !keyboard;

  useGSAP(() => {
    if (section.current) return setupReading(section.current);
  }, { scope: section });

  useEffect(() => {
    if (!stage.current) return;
    const preload = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearby(true);
        preload.disconnect();
      }
    }, { rootMargin: "1050px 0px" });
    preload.observe(stage.current);
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => { setReduced(mq.matches); setPaused(mq.matches); };
    motion();
    let onScreen = false;
    const visibility = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.intersectionRatio >= 0.35;
      visibility();
    }, { threshold: [0, 0.35] });
    observer.observe(stage.current);
    document.addEventListener("visibilitychange", visibility);
    mq.addEventListener("change", motion);
    return () => {
      preload.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      mq.removeEventListener("change", motion);
    };
  }, []);

  function go(destination: number, direction: number, offset = 0) {
    if (destination === index || drag.current) return;
    pending.current = direction * (stage.current?.clientWidth ?? 0) + offset;
    select(destination);
  }

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (drag.current || document.hidden) return;
      pending.current = stage.current?.clientWidth ?? 0;
      select(wrap(index + 1));
    }, slideDelay);
    return () => clearTimeout(timer);
  }, [index, playing]);

  function settle(from: number, duration: number) {
    const row = track.current;
    if (!row) return;
    row.style.transform = "";
    row.getAnimations().forEach(a => a.cancel());
    if (!from || reduced) return;
    row.animate([{ transform: `translateX(${from}px)` }, { transform: "translateX(0)" }],
      { duration, easing: "cubic-bezier(.2,.72,.22,1)" });
  }

  useLayoutEffect(() => {
    settle(pending.current, 580);
    pending.current = 0;
    const strip = stage.current?.querySelector<HTMLElement>('[role="group"]');
    const active = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (strip && active) strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.clientWidth) / 2;
    // Only move the slide track when the selected project changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  function start(e: PointerEvent<HTMLDivElement>) {
    if (count < 2 || !e.isPrimary || e.button !== 0 || (e.target as Element).closest("a,button,[role=group]")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, x:e.clientX, y:e.clientY, dx:0 };
    setHeld(true);
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !track.current) return;
    const dx = e.clientX - d.x;
    if (!d.dx && (Math.abs(dx)<5 || Math.abs(dx)<Math.abs(e.clientY-d.y))) return;
    const w = e.currentTarget.clientWidth;
    if (!d.dx) track.current.getAnimations().forEach(a => a.cancel());
    d.dx = Math.max(-w, Math.min(w, dx));
    track.current.style.transform = `translateX(${d.dx}px)`;
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setHeld(false);
    if (e.type === "pointerup" && Math.abs(d.dx) > Math.min(70, e.currentTarget.clientWidth * .12)) {
      const direction = d.dx < 0 ? 1 : -1;
      go(wrap(index + direction), direction, d.dx);
    } else if (d.dx) settle(d.dx, 280);
  }

  if (!project) return null;
  return (
    <section id="projects" ref={section} className={styles.section} aria-labelledby="project-heading"
      aria-roledescription="carousel"
      onFocus={e => setKeyboard(e.target.matches(":focus-visible") && !e.target.hasAttribute("data-play"))}
      onBlur={() => setKeyboard(false)}
      onKeyDown={e => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const dir = e.key === "ArrowRight" ? 1 : -1;
          go(wrap(index + dir), dir);
        }
      }}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <h2 id="project-heading" data-reveal="group"><span>Selected</span>{" "}<em>projects.</em></h2>
          {count > 1 && <div className={styles.arrows}>
            <span data-reveal="">{number(index+1)} <i>/</i> {number(count)}</span>
            <button type="button" aria-label="Previous project" onClick={() => go(wrap(index-1),-1)}><ArrowLeft size={21}/></button>
            <button type="button" aria-label="Next project" onClick={() => go(wrap(index+1),1)}><ArrowRight size={21}/></button>
          </div>}
        </div>
        <div ref={stage} className={styles.stage} data-held={held}
          onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
          <div className={styles.track} ref={track}>
            {(count > 1 ? [-1,0,1] : [0]).map(offset => {
              const item = projects[wrap(index + offset)];
              return <div key={offset} style={{transform:`translateX(${offset*100}%)`}} aria-hidden={offset!==0}>
                {nearby && <Image src={item.image} alt={item.alt} unoptimized loading="eager" fill draggable={false}/>}
              </div>;
            })}
          </div>
          <noscript><Image src={project.image} alt={project.alt} unoptimized fill /></noscript>
          <small data-reveal="" className={styles.credit}>{project.credit}</small>
          {count > 1 && <button type="button" data-play="" className={styles.play}
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            onClick={() => {setKeyboard(false);setPaused(p => !p);}}>
            {paused ? <Play size={16}/> : <Pause size={16}/>}
          </button>}
          <div className={styles.caption}>
            <div data-reveal="" aria-live={playing ? "off" : "polite"} aria-atomic="true">
              <div key={project.slug} className={styles.name}>
                <p>{project.category}{project.location && <><i/> {project.location}</>}</p>
                <h3>{project.title}</h3>
              </div>
            </div>
            <a data-reveal="" draggable={false} href={`/projects/${project.slug}`}
              onMouseEnter={() => setReading(true)} onMouseLeave={() => setReading(false)}>
              View project <ArrowUpRight size={19}/>
            </a>
          </div>
          {count > 1 && <div className={styles.strip} role="group" aria-label="Choose a project">
            {projects.map((item,i) => <button key={item.slug} type="button" aria-label={item.title}
              aria-pressed={index===i} onClick={() => go(i, i===wrap(index-1) ? -1 : 1)}>
              {nearby && <Image src={item.image} alt="" fill unoptimized draggable={false}/>}
            </button>)}
          </div>}
          {playing && !reduced && <div key={index} className={styles.progress} style={{animationDuration:slideDelay+"ms"}}/>}
        </div>
        {count>1 && <div className={styles.browse}>
          <span className={styles.hint}><MoveHorizontal size={16}/> Drag or swipe to explore</span>
          <details>
            <summary>All projects</summary>
            <nav aria-label="All projects">
              {projects.map(item =>
                <a key={item.slug} href={`/projects/${item.slug}`}>
                  {item.title} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
            </nav>
          </details>
        </div>}
      </div>
    </section>
  );
}

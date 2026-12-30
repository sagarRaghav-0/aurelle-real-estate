"use client";
import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { film } from "@/config/film";
import { setupFilm } from "./filmMotion";
import styles from "./VillaReveal.module.css";
import "./filmNav.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function VillaReveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (ref.current) return setupFilm(ref.current);
    },
    { scope: ref },
  );
  return (
    <div className={styles.story} ref={ref} data-film="">
      <div className={styles.stage} data-stage="">
        <video
          className={styles.movie}
          muted
          playsInline
          preload="none"
          poster={film.poster}
          disablePictureInPicture
          aria-hidden="true"
        />
        <p className="sr-only">{film.description}</p>
        <div className={styles.shade} />
        <div className={styles.opening} data-opening="">
          <div className={styles.cue} data-cue="">
            <span>Scroll</span>
            <i />
          </div>
        </div>
        <div className={styles.caption} data-caption="">
          <div className={styles.meta}>
            <span>
              {film.label} <b> / </b> {film.project}
            </span>
            <span>
              <span data-number="">01</span> &nbsp;/&nbsp;{" "}
              {String(film.scenes.length).padStart(2, "0")}
            </span>
          </div>
          <div className={styles.words} data-words="">
            <h2 data-title="">{film.scenes[0].title}</h2>
            <p data-copy="">{film.scenes[0].copy}</p>
          </div>
          <div className={styles.bottom}>
            <div className={styles.rail} role="group" aria-label="Jump to a view">
              {film.scenes.map((s, i) => (
                <button
                  type="button"
                  key={s.title}
                  data-stop={i}
                  title={s.title}
                  aria-label={s.title}
                >
                  <span />
                </button>
              ))}
            </div>
            <a data-skip-tour="" href="#about">
              Skip film <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
      </div>
      {/* Keep #home outside the sticky frame so the logo returns to the start. */}
      <div className={styles.name} data-name="">
        {children}
      </div>
    </div>
  );
}

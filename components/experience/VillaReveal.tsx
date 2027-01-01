"use client";

import { useRef, useLayoutEffect, type ReactNode } from "react";
import ProjectPicture from "@/components/ui/ProjectPicture";
import { motionFor } from "@/components/animations/motion";
import { experience } from "@/config/experience";
import styles from "./VillaReveal.module.css";

export default function VillaReveal({ children }: { children: ReactNode }) {
  const story = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLElement>(null);
  const caption = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const track = story.current;
    const image = frame.current;
    const text = caption.current;
    if (!track || !image || !text) return;

    return motionFor(track, {image, caption:text});
  }, []);

  return (
    <div ref={story} className={styles.story}>
      {children}
      <figure ref={frame} className={styles.frame}>
        <div style={{ position: "absolute", inset: 0 }}>
          <ProjectPicture src={experience.image} alt={experience.alt} eager className={styles.photo} />
        </div>
        <figcaption ref={caption} className={styles.caption}>
          <div>
            <p className={styles.category}>{experience.category}</p>
            <p className={styles.title}>{experience.title}</p>
          </div>
          {experience.credit && <small className={styles.credit}>{experience.credit}</small>}
        </figcaption>
      </figure>
    </div>
  );
}


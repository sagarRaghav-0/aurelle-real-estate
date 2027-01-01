"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { setupVilla } from "@/components/animations/scrollText";
import { experience } from "@/config/experience";
import styles from "./VillaReveal.module.css";

export default function VillaReveal({ children }: { children: ReactNode }) {
  const story = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLElement>(null);
  const caption = useRef<HTMLElement>(null);

  useGSAP(() => {
    const track = story.current;
    const image = frame.current;
    const text = caption.current;
    if (!track || !image || !text) return;

    return setupVilla(track, image, text);
  }, { scope: story });

  return (
    <div ref={story} className={styles.story}>
      {children}
      <figure ref={frame} className={styles.frame}>
        <div style={{ position: "absolute", inset: 0 }}>
          <Image src={experience.image} alt={experience.alt}
            fill sizes="100vw" loading="eager" unoptimized className={styles.photo} />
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


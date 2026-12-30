"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience } from "@/config/experience";
import styles from "./VillaReveal.module.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function VillaReveal({ children }: { children: ReactNode }) {
  const story = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLElement>(null);
  const caption = useRef<HTMLElement>(null);

  useGSAP(() => {
    const track = story.current;
    const image = frame.current;
    const text = caption.current;
    if (!track || !image || !text) return;

    const media = gsap.matchMedia();
    // Without motion, the title, image and About stay in normal reading order.
    media.add("(prefers-reduced-motion: no-preference) and (min-height: 560px)", () => {
      track.dataset.animated = "true";

      // The sticky frame stays still. Its opening grows with scroll position.
      const reveal = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: () => "+=" + (track.offsetHeight - image.offsetHeight),
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      reveal
        .fromTo(image, { "--upper": "91%", "--edge": "50%", "--lower": "9%" },
          { "--upper": "58%", "--edge": "25%", "--lower": "3%", duration: 0.26 })
        .to(image, { "--upper": "0%", "--edge": "0%", "--lower": "0%", duration: 0.54 })
        .fromTo(text, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.18 }, 0.72)
        .to({}, { duration: 0.1 });

      const hero = track.querySelector("#home");
      if (hero) reveal.to(hero, { opacity: 0, duration: 0.29 }, 0.19);

      const about = document.getElementById("about");
      if (about?.firstElementChild) {
        gsap.fromTo(about.firstElementChild,
          { y: 36, opacity: 0.25 },
          { y: 0, opacity: 1, ease: "none",
            scrollTrigger: {
              trigger: about, start: "top 85%", end: "top 30%", scrub: true,
            },
          }
        );
      }

      return () => { delete track.dataset.animated; };
    });

    return () => media.revert();
  }, { scope: story });

  return (
    <div ref={story} className={styles.story}>
      {children}
      <figure ref={frame} className={styles.frame}>
        <Image src={experience.image} alt={experience.alt}
          fill sizes="100vw" loading="eager" unoptimized className={styles.photo} />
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

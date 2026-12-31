"use client";

import { useGSAP } from "@gsap/react";
import { setupReading } from "@/components/animations/scrollText";
import "@/components/animations/textMotion.css";
import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { about } from "@/config/about";
import { experience } from "@/config/experience";
import { siteConfig } from "@/config/site";
import RevealHeading from "@/components/animations/RevealHeading";
import styles from "./About.module.css";

function DesignStudy() {
  const [split, setSplit] = useState(44);
  const pair = about.comparison;
  const matched = pair.drawing && pair.pairedImage === experience.image;

  return (
    <figure className={styles.study}>
      <div className={styles.frame}>
        <Image src={experience.image} alt={experience.alt} fill unoptimized sizes="(max-width: 900px) 100vw, 50vw" />
        {matched && (
          <>
            <div
              aria-hidden="true"
              className={styles.paper}
              style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
            >
              <div className={styles.lines} style={{ maskImage: `url("${pair.drawing}")` }} />
            </div>
            <input
              className={styles.range}
              type="range"
              min={0}
              max={100}
              value={split}
              step={1}
              aria-label={`Compare the drawing and visualisation of ${experience.title}`}
              aria-valuetext={`${split}% drawing, ${100 - split}% visualisation`}
              onChange={(event) => setSplit(event.currentTarget.valueAsNumber)}
            />
            <span className={styles.rule} style={{ left: split + "%" }} aria-hidden="true" />
            <span className={styles.grip} style={{ left: `clamp(1.5rem, ${split}%, 100% - 1.5rem)` }} aria-hidden="true">
              <ChevronLeft size={16} strokeWidth={1.55} />
              <ChevronRight size={16} strokeWidth={1.55} />
            </span>
          </>
        )}
      </div>
      <figcaption className={styles.legend} data-reveal="group">
        {matched ? (
          <>
            <button type="button" onClick={() => setSplit(100)} aria-pressed={split === 100}>
              {pair.drawingLabel}
            </button>
            <span className={styles.hint}>Drag to compare</span>
            <button type="button" onClick={() => setSplit(0)} aria-pressed={split === 0}>
              {pair.imageLabel}
            </button>
          </>
        ) : (
          <><span>{experience.title}</span><span>{experience.credit}</span></>
        )}
      </figcaption>
    </figure>
  );
}

function contactLink() {
  const { email, phone, whatsapp } = siteConfig.contact;
  const digits = (value: string) => value.replace(/\D/g, "");
  if (siteConfig.features.showWhatsapp && digits(whatsapp)) return "https://wa.me/" + digits(whatsapp);
  if (digits(phone)) return "tel:" + phone;
  if (email) return "mailto:" + email;
  return null;
}

export default function About() {
  const section = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (section.current) return setupReading(section.current);
  }, { scope: section });

  const dialog = useRef<HTMLDialogElement>(null);
  const contact = contactLink();
  const showStudy = experience.enabled && Boolean(experience.image);

  return (
    <section ref={section} id="about" aria-labelledby="about-heading" className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p data-reveal="" className={styles.label}>About {siteConfig.name}</p>
          <RevealHeading
            id="about-heading"
            className={styles.title}
            title={about.title}
            emphasis={about.emphasis}
          />
          <p data-reveal="lines" className={styles.body}>
            {about.introduction}{siteConfig.location && ` in ${siteConfig.location}`}.{" "}
            {about.description}
          </p>
          <button data-reveal="" className={styles.more} type="button" aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}>
            How we work <ArrowUpRight size={19} strokeWidth={1.55} aria-hidden="true" />
          </button>
        </div>
        {showStudy && <DesignStudy />}
      </div>

      <dialog ref={dialog} data-lenis-prevent="" className={styles.panel} aria-labelledby="approach-title"
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className={styles.sheet}>
          <button type="button" aria-label="Close" className={styles.close} onClick={() => dialog.current?.close()}>
            <X size={22} strokeWidth={1.45} aria-hidden="true" />
          </button>
          <p className={styles.label}>{siteConfig.name}</p>
          <h3 id="approach-title">How we work</h3>
          <ol>
            {about.approach.map(({ name, detail }, index) => (
              <li key={name}>
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <div><h4>{name}</h4><p>{detail}</p></div>
              </li>
            ))}
          </ol>
          {contact && (
            <a href={contact} className={styles.more}>
              Talk to our team <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          )}
        </div>
      </dialog>
    </section>
  );
}

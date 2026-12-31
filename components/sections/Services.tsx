"use client";

import { useRef, useState } from "react";
import OrbitView from "@/components/orbit/OrbitView";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/config/services";
import { setupReading } from "@/components/animations/scrollText";
import styles from "./Services.module.css";

export default function Services() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  useGSAP(() => {
    if (root.current) return setupReading(root.current);
  }, { scope: root });

  if (!services.length) return null;
  return (
    <section id="services" ref={root} className={styles.section} aria-labelledby="services-title">
      <div className={styles.inner}>
        <div className={styles.heading}>
          <p data-reveal="">Services</p>
          <h2 id="services-title" data-reveal="group">
            <span>What we</span>{" "}<em>build.</em>
          </h2>
        </div>
        <OrbitView drawing={services[active].drawing} title={services[active].title} />
        <div className={styles.choices}>
          <div role="group" aria-label="Select a service">
            {services.map((item, i) => (
              <button type="button" key={item.title} data-reveal=""
                aria-pressed={i === active} aria-controls="service-description"
                onClick={() => setActive(i)}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {item.title}
                <ArrowUpRight aria-hidden="true" strokeWidth={1.35} />
              </button>
            ))}
          </div>
          <div id="service-description" aria-live="polite" aria-atomic="true" data-reveal="">
            <p key={active}>{services[active].description}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

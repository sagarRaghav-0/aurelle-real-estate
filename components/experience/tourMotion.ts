import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { tour } from "../../config/tour";
import type { createCourtyard } from "./courtyard";

type Scene = Awaited<ReturnType<typeof createCourtyard>>;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
function supportsTour(canvas: HTMLCanvasElement) {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (!tour.enabled || connection?.saveData) return false;
  try {
    return !!canvas.getContext("webgl2", {
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
  } catch {
    return false;
  }
}
export function setupTour(track: HTMLElement) {
  const frame = track.querySelector("figure");
  const text = frame?.querySelector("figcaption");
  const canvas = frame?.querySelector("canvas");
  const guide = frame?.querySelector<HTMLElement>("[data-guide]");
  const chapter = guide?.querySelector("[data-chapter]");
  if (!frame || !text || !canvas || !guide || !chapter) return;
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference) and (min-height: 560px)", () => {
    const abort = new AbortController();
    const { signal } = abort;
    let scene: Scene | undefined;
    let progress = 0;
    let immersive = supportsTour(canvas);
    track.dataset.animated = "true";
    if (immersive) track.dataset.tour = "true";
    // The original reveal takes the first quarter of the tour.
    const intro = gsap
      .timeline({ paused: true, defaults: { ease: "none" } })
      .fromTo(
        frame,
        { "--upper": "91%", "--edge": "50%", "--lower": "9%" },
        { "--upper": "58%", "--edge": "25%", "--lower": "3%", duration: 0.26 },
      )
      .to(frame, { "--upper": "0%", "--edge": "0%", "--lower": "0%", duration: 0.54 })
      .fromTo(text, { y: 26, "--caption": 0 }, { y: 0, "--caption": 1, duration: 0.18 }, 0.72)
      .to({}, { duration: 0.1 });
    const hero = track.querySelector("#home");
    if (hero) intro.to(hero, { opacity: 0, duration: 0.29 }, 0.19);
    const hideGuide = () => {
      guide.removeAttribute("data-visible");
      frame.style.removeProperty("--blend");
      guide.style.removeProperty("--distance");
    };
    function fallback() {
      if (signal.aborted || !immersive) return;
      immersive = false;
      scene?.dispose();
      scene = undefined;
      hideGuide();
      delete track.dataset.tour;
      ScrollTrigger.refresh();
    }
    const update = (value: number) => {
      progress = value;
      const phase = value * (immersive ? 4 : 1);
      intro.progress(clamp(phase));
      if (!scene) return;
      const blend = clamp((phase - 1) / 0.32);
      const distance = clamp((phase - 1.32) / 2.58);
      try {
        scene.draw(distance);
      } catch {
        fallback();
        return;
      }
      frame.style.setProperty("--blend", String(blend));
      guide.toggleAttribute("data-visible", blend > 0.4);
      guide.style.setProperty("--distance", String(distance));
      const label = tour.chapters[distance < 0.39 ? 0 : distance < 0.77 ? 1 : 2];
      if (chapter.textContent !== label) chapter.textContent = label;
    };
    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: () => "+=" + (track.offsetHeight - frame.offsetHeight),
      onRefresh: (self) => update(self.progress),
      onUpdate: (self) => update(self.progress),
    });
    update(trigger.progress);
    const about = document.getElementById("about");
    if (about?.firstElementChild) {
      gsap.fromTo(
        about.firstElementChild,
        { y: 36, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: about, start: "top 85%", end: "top 30%", scrub: true },
        },
      );
    }
    const theme = new MutationObserver(() => update(progress));
    const size = new ResizeObserver(() => update(progress));
    let deadline: number | undefined;
    if (immersive) {
      // An unavailable model falls back to the shorter Step 7 image reveal.
      deadline = window.setTimeout(() => {
        fallback();
        abort.abort();
      }, 20000);
      canvas.addEventListener("webglcontextlost", fallback, { signal });
      import("./courtyard")
        .then(({ createCourtyard }) => {
          signal.throwIfAborted();
          return createCourtyard(canvas, signal);
        })
        .then((loaded) => {
          if (signal.aborted || !immersive) {
            loaded.dispose();
            return;
          }
          scene = loaded;
          theme.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ["data-theme"],
          });
          size.observe(canvas);
          update(progress);
        })
        .catch(fallback)
        .finally(() => window.clearTimeout(deadline));
    }
    return () => {
      window.clearTimeout(deadline);
      abort.abort();
      theme.disconnect();
      size.disconnect();
      scene?.dispose();
      hideGuide();
      delete track.dataset.tour;
      delete track.dataset.animated;
    };
  });
  return () => media.revert();
}

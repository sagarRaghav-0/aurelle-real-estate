import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

const motion = "(prefers-reduced-motion: no-preference)";
const below = { yPercent: 58, opacity: 0, clipPath: "inset(-25% -20% 68% -20%)" };
const shown = { yPercent: 0, opacity: 1, clipPath: "inset(-25% -20% -25% -20%)" };
const above = { yPercent: -40, opacity: 0, clipPath: "inset(69% -20% -25% -20%)" };

// The end is clamped so even the last line finishes before the bottom of the page.
function enter(trigger: HTMLElement, parts: Element[], end: number) {
  const sequence = gsap.timeline({ paused: true });
  const delay = Math.min(0.45, 1.45 / Math.max(1, parts.length - 1));
  parts.forEach((part, index) => {
    sequence.fromTo(part, { ...below }, {
      ...shown, duration: 1, ease: "power1.out", immediateRender: true,
    }, index * delay);
  });
  ScrollTrigger.create({
    animation: sequence, trigger, scrub: true,
    start: "clamp(top 99%)",
    end: () => Math.min(
      ScrollTrigger.maxScroll(window) - 16,
      window.scrollY + trigger.getBoundingClientRect().top - innerHeight * end / 100,
    ),
  });
  return sequence;
}

export function setupReading(root: HTMLElement) {
  const media = gsap.matchMedia();
  media.add(motion, () => {
    const splits: SplitText[] = [];
    let refreshFrame = 0;
    // Wrapping a paragraph changes the positions of the controls below it.
    const remeasure = () => {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((node) => {
      switch (node.dataset.reveal) {
        case "lines":
          // Recalculate actual lines after a font change or a viewport resize.
          splits.push(SplitText.create(node, {
            type: "lines", tag: "span", autoSplit: true, linesClass: "reading-line",
            onSplit: ({ lines }) => {
              remeasure();
              return enter(node, lines, 68);
            },
          }));
          break;
        case "group":
          enter(node, Array.from(node.children), 72);
          break;
        default:
          enter(node, [node], 80);
      }
    });

    // The controls stay legible and clickable while the ink changes with scroll.
    const bar = document.querySelector<HTMLElement>(".site-nav");
    if (bar && root.id === "about") {
      const links = bar.querySelectorAll("a");
      gsap.fromTo(links, { "--ink-sweep": "0%" }, {
        "--ink-sweep": "100%", ease: "none", stagger: 0.04,
        scrollTrigger: { start: 0, end: "max", scrub: true },
      });
    }
    return () => {
      cancelAnimationFrame(refreshFrame);
      splits.forEach((split) => split.revert());
    };
  });
  return () => media.revert();
}

export function setupVilla(track: HTMLElement, image: HTMLElement, caption: HTMLElement) {
  const media = gsap.matchMedia();
  const intro = Array.from(track.querySelectorAll<HTMLElement>("#home > p, #home > h1"));
  const captions = Array.from(caption.querySelectorAll<HTMLElement>("p, small"));

  media.add(motion + " and (min-height: 560px)", () => {
    track.dataset.animated = "true";

    const reveal = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: track, start: "top top",
        end: () => "+=" + (track.offsetHeight - image.offsetHeight),
        invalidateOnRefresh: true, scrub: true,
      },
    });
    // Duration is one unit. Every element shares the photograph's scroll position.
    reveal
      .fromTo(image, { "--upper": "91%", "--edge": "50%", "--lower": "9%" },
        { "--upper": "58%", "--edge": "25%", "--lower": "3%", duration: 0.26 }, 0)
      .to(image, { "--upper": "0%", "--edge": "0%", "--lower": "0%", duration: 0.54 }, 0.26)
      .fromTo(intro, shown, { ...above, stagger: 0.065, duration: 0.22 }, 0.035)
      .to(track.querySelectorAll("#home > div"), { opacity: 0, duration: 0.20 }, 0.13)
      .fromTo(caption, { "--caption-in": 0 }, { "--caption-in": 1, duration: 0.18 }, 0.51)

      .to({}, { duration: 0.09 }, 0.91);

    captions.forEach((line, i) => {
      reveal.fromTo(line, { ...below }, {
        ...shown, duration: 0.19, immediateRender: true,
      }, 0.59 + 0.065 * i);
    });

    // Bring the caption back when returning to the villa from About.
    gsap.fromTo(caption, { "--caption-out": 1 }, {
      "--caption-out": 0, ease: "none",
      scrollTrigger: { trigger: track, start: "bottom 61%", end: "bottom 36%", scrub: true },
    });
    return () => { delete track.dataset.animated; };
  });

  // In short landscape windows the picture stays in the normal document flow.
  media.add(motion + " and (max-height: 559.99px)", () => {
    gsap.fromTo(intro, shown, {
      ...above, duration: 1, stagger: 0.2, ease: "none",
      scrollTrigger: { trigger: track, start: "top top", end: "35% top", scrub: true },
    });
    captions.forEach((line) => enter(line, [line], 77));
  });
  return () => media.revert();
}

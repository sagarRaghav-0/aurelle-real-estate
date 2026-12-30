import { ScrollTrigger } from "gsap/ScrollTrigger";
import { film } from "../../config/film";

const clamp = (n: number) => Math.max(0, Math.min(n, 1));

export function setupFilm(track: HTMLElement) {
  const stage = track.querySelector<HTMLElement>("[data-stage]")!;
  const movie = stage.querySelector("video")!;
  const caption = stage.querySelector<HTMLElement>("[data-caption]")!;
  const heading = stage.querySelector<HTMLElement>("[data-title]")!;
  const copy = stage.querySelector<HTMLElement>("[data-copy]")!;
  const counter = stage.querySelector<HTMLElement>("[data-number]")!;
  const stops = Array.from(stage.querySelectorAll<HTMLButtonElement>("[data-stop]"));
  const text = stage.querySelector<HTMLElement>("[data-words]")!;
  const intro = track.querySelector<HTMLElement>("[data-name]")!;
  const cue = stage.querySelector<HTMLElement>("[data-cue]")!;
  const motion = window.matchMedia(
    "(prefers-reduced-motion: no-preference) and (min-height: 450px)",
  );
  const data = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const root = document.documentElement;
  const count = film.scenes.length;
  let frame = 0,
    loading = 0,
    active = false,
    goal = 0,
    index = -1;
  const header = () => {
    const rect = track.getBoundingClientRect();
    root.toggleAttribute("data-film-nav", rect.top <= 2 && rect.bottom > 100);
  };
  const seek = () => {
    frame = 0;
    if (!active || movie.seeking || movie.readyState < 1 || !Number.isFinite(movie.duration))
      return;
    // Each seek finishes before we submit the latest scroll position.
    const time = goal * Math.max(0, movie.duration - 0.045);
    if (Math.abs(time - movie.currentTime) > 0.017) movie.currentTime = time;
  };
  const schedule = () => {
    if (!frame && active) frame = requestAnimationFrame(seek);
  };
  const render = (value: number) => {
    if (!active) return;
    goal = clamp(value);
    schedule();
    const section = goal * count;
    const current = Math.min(count - 1, Math.floor(section));
    const local = section - current;
    const fade = clamp((goal - 0.035) / 0.055);
    intro.style.opacity = String(1 - fade);
    cue.style.opacity = String(1 - clamp(goal / 0.04));
    caption.style.opacity = String(fade);
    caption.style.visibility = fade > 0.02 ? "visible" : "hidden";
    if (current !== index) {
      index = current;
      heading.textContent = film.scenes[index].title;
      copy.textContent = film.scenes[index].copy;
      counter.textContent = String(index + 1).padStart(2, "0");
      stops.forEach((button, i) => button.setAttribute("aria-current", String(index === i)));
    }
    const enter = current === 0 ? 1 : clamp(local / 0.12);
    const leave = current === count - 1 ? 1 : clamp((1 - local) / 0.12);
    text.style.opacity = String(Math.min(enter, leave));
    text.style.transform = "translateY(" + (leave - enter) * 16 + "px)";
    stops.forEach((button, i) => button.style.setProperty("--fill", String(clamp(section - i))));
  };
  const trigger = ScrollTrigger.create({
    trigger: track,
    start: "top top",
    end: () => "+=" + Math.max(1, track.offsetHeight - stage.offsetHeight),
    onUpdate: (t) => render(t.progress),
    onRefresh: (t) => render(t.progress),
  });
  const controller = new AbortController();
  const { signal } = controller;
  stops.forEach((button, i) =>
    button.addEventListener(
      "click",
      () => {
        const fraction = (i + 0.51) / count;
        window.scrollTo({
          top: trigger.start + (trigger.end - trigger.start) * fraction,
          behavior: "instant",
        });
      },
      { signal },
    ),
  );
  const still = () => {
    window.clearTimeout(loading);
    cancelAnimationFrame(frame);
    frame = 0;
    active = false;
    delete track.dataset.moving;
    track.style.removeProperty("--track");
    intro.style.opacity = "1";
    caption.style.visibility = "hidden";
    cue.style.opacity = "0";
    if (movie.hasAttribute("src")) {
      movie.removeAttribute("src");
      movie.load();
    }
    ScrollTrigger.refresh();
    header();
  };
  const ready = () => {
    if (!movie.hasAttribute("src") || !Number.isFinite(movie.duration) || !movie.duration) return;
    clearTimeout(loading);
    active = true;
    track.style.setProperty("--track", (1 + film.screens) * 100 + "svh");
    track.dataset.moving = "true";
    ScrollTrigger.refresh();
    render(trigger.progress);
    header();
  };
  const load = () => {
    if (!motion.matches || !film.enabled || data?.saveData || !movie.canPlayType("video/mp4")) {
      still();
      return;
    }
    movie.muted = true;
    movie.preload = "auto";
    movie.src = window.matchMedia("(max-width: 640px) and (orientation: portrait)").matches
      ? film.mobileSource
      : film.source;
    loading = window.setTimeout(still, 18000);
    movie.load();
  };
  movie.addEventListener("loadeddata", ready, { signal });
  movie.addEventListener("error", still, { signal });
  movie.addEventListener("seeked", schedule, { signal });
  motion.addEventListener("change", load, { signal });
  window.addEventListener("scroll", header, { passive: true, signal });
  window.addEventListener("resize", header, { passive: true, signal });
  header();
  load();
  return () => {
    controller.abort();
    trigger.kill();
    cancelAnimationFrame(frame);
    clearTimeout(loading);
    movie.removeAttribute("src");
    movie.load();
    delete track.dataset.moving;
    track.style.removeProperty("--track");
    root.removeAttribute("data-film-nav");
  };
}

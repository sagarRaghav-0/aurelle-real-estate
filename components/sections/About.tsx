import { siteConfig } from "@/config/site";

export default function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="flex min-h-svh items-center border-t border-foreground/10
        bg-surface px-6 pt-28 pb-16 md:px-16"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex items-center gap-5 text-xs uppercase tracking-[0.25em]">
          <span aria-hidden="true" className="h-px w-14 bg-accent" />
          About us
        </div>
        <div className="mt-10 grid items-center gap-6 lg:grid-cols-2 lg:gap-16">
          <h2
            id="about-heading"
            className="font-heading text-[clamp(3.5rem,9vw,8rem)] leading-none wrap-anywhere"
          >
            {siteConfig.name}
          </h2>
          <p className="max-w-xl text-pretty font-heading text-3xl leading-tight md:text-4xl">
            {siteConfig.description}
          </p>
        </div>
        {siteConfig.location && (
          <p className="mt-12 border-t border-foreground/20 pt-5 text-xs uppercase tracking-[0.25em]">
            {siteConfig.location}
          </p>
        )}
      </div>
    </section>
  );
}

import Team from "@/components/sections/Team";
import Projects from "@/components/sections/Projects";
import Services from "@/components/sections/Services";
import { siteConfig } from "@/config/site";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import VillaReveal from "@/components/experience/VillaReveal";
import { experience } from "@/config/experience";
import { ArrowDownRight } from "lucide-react";

import { seo, structuredData } from "@/config/seo";

export const metadata = seo();

export default function Home() {
  const hero = (
    <section
      id="home"
      className="min-h-svh bg-background flex flex-col items-center
        justify-center text-center px-6"
    >
      <div className="h-16 w-px bg-accent mb-10" />
      {siteConfig.location && (
        <p className="font-body text-xs uppercase tracking-[0.4em] mb-6">
          {siteConfig.location}
        </p>
      )}
      <h1
        className="font-heading text-foreground text-[clamp(3rem,13vw,14rem)]
          uppercase tracking-[0.05em] leading-none"
      >
        {siteConfig.name}
      </h1>
      <p className="font-heading italic text-2xl md:text-4xl mt-6">
        {siteConfig.tagline}
      </p>
      <div className="au-explore">
        <a href="#projects">Explore projects <ArrowDownRight size={16} aria-hidden="true" /></a>
      </div>
    </section>
  );

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData() }} />
      {experience.enabled ? <VillaReveal>{hero}</VillaReveal> : hero}
      <About />
      <Services />
      <Projects />
      {siteConfig.features.showTeam && <Team />}
      <Contact />
    </main>
  );
}


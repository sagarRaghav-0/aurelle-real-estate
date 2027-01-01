import type { Metadata } from "next";
import { siteConfig } from "./site";
import { projects, type Project } from "./projects";

// Use one stable public origin, even when building a branch preview.
const host = process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  "https://aurelle-real-estate.vercel.app";
export const origin = new URL(/^https?:\/\//i.test(host) ? host : "https://" + host).origin;
export const publicSite = !["localhost", "127.0.0.1", "[::1]"].includes(new URL(origin).hostname)
  && process.env.VERCEL_ENV !== "preview" && process.env.NODE_ENV === "production";
export const absolute = (path: string) => new URL(path, origin).href;
export const projectPath = (item: Project) => "/projects/" + encodeURIComponent(item.slug);

const { name, location } = siteConfig;
const home = absolute("/");
const homeTitle = [name, "Luxury Real Estate Concepts", location].filter(Boolean).join(" | ");
const homeDescription = `Explore ${name}’s homes, commercial spaces and interiors${location ? " in " + location : ""}. See concept designs, material palettes and project details.`;
const summaries: Record<string,string> = {
  "neem-arcade": "A shaded arcade links ground-floor shops beneath three floors of offices. Explore the sandstone facade, corner lobby and flexible workspaces.",
  "courtyard-house": "Explore a two-storey home organised around a garden court, with a double-height living room, an oak staircase and sheltered terraces.",
  "walnut-suite": "See how walnut joinery, linen curtains and layered lighting create two spaces in one room for conversation and quiet reading.",
};
const cards: Record<string, string> = {
  "neem-arcade": "A sandstone office and retail building with a shaded walkway.",
  "courtyard-house": "A double-height living room looking out onto the courtyard at sunset.",
  "walnut-suite": "Sunlight on walnut shelving and linen seating in the private suite.",
};

function info(item?: Project) {
  const url = item ? absolute(projectPath(item)) : home;
  const title = item ? [item.title, item.status === "Concept design" ? item.category + " concept" : item.category, name].filter(Boolean).join(" | ") : homeTitle;
  const description = item ?
    summaries[item.slug] || [item.headline, item.scope, item.location, item.status].filter(Boolean).join(" · ")
    : homeDescription;
  const slug = item && Object.hasOwn(cards, item.slug) ? item.slug : undefined;
  const image = absolute(item && !slug ? item.image : "/share/" + (slug || "aurelle") + ".jpg");
  const alt = item ? item.title + " — " + (slug ? cards[slug] : item.alt) :
    name + " — a glass-fronted courtyard villa beside a reflection pool at dusk.";
  return { title, url, description, image, alt, branded: !item || Boolean(slug) };
}

export function seo(item?: Project): Metadata {
  const { title, description, url, image, alt, branded } = info(item);
  return {
    title, description, alternates: { canonical: url },
    openGraph: {
      type: "website", siteName: name, locale: "en_IN", url, title, description,
      images: [{ url: image, alt, ...(branded ? { width: 1200, height: 630, type: "image/jpeg" } : {}) }],
    },
    twitter: { card: "summary_large_image", title, description, images: [{ url: image, alt }] },
  };
}

// The portfolio showcases concept work. No offers, business ratings or listings are implied.
export function structuredData(item?: Project) {
  const { title, description, url, image } = info(item);
  const website = { "@type": "WebSite", "@id": home + "#site", name, url: home, inLanguage: "en-IN" };
  const page = {
    "@type": item ? "WebPage" : "CollectionPage", "@id": url + "#page", url,
    name: title, description, inLanguage: "en-IN", image, isPartOf: { "@id": website["@id"] },
    mainEntity: item ? {
      "@type": "CreativeWork", name: item.title, genre: item.category, description: item.brief,
      image: absolute(item.image), url,
    } : {
      "@type": "ItemList", name: "Selected projects",
      itemListElement: projects.map((project, index) => ({
        "@type":"ListItem", position:index+1, name:project.title, url:absolute(projectPath(project)),
      })),
    },
    ...(item && {breadcrumb: { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name, item: home },
      { "@type": "ListItem", position: 2, name: item.title, item: url },
    ] }}),
  };
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [website,page] }).replace(/</g,"\\u003c");
}

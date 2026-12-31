import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects } from "@/config/projects";
import { siteConfig } from "@/config/site";
import ProjectStory from "@/components/projects/ProjectStory";

type Props = { params: Promise<{slug: string}> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = projects.find(project => project.slug === slug);
  if (!item) notFound();
  const title = item.title + " | " + siteConfig.name;
  const description = [item.headline, item.scope, item.location, item.status].filter(Boolean).join(" · ");
  const origin = process.env.NEXT_PUBLIC_SITE_URL;
  return {
    title, description,
    openGraph: { title, description, ...(origin ? {
      url: new URL("/projects/" + slug, origin),
      images: [{ url: new URL(item.image, origin), alt: item.alt }],
    } : {}) },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const i = projects.findIndex(item => item.slug === slug);
  if (i < 0) notFound();
  const next = projects[(i + 1) % projects.length];
  return <ProjectStory item={projects[i]} next={projects.length > 1 ? {
    slug: next.slug, title: next.title, image: next.image,
  } : null} />;
}

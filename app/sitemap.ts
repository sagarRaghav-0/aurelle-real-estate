import type { MetadataRoute } from "next";
import { absolute, projectPath } from "@/config/seo";
import { projects } from "@/config/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absolute("/") },
    ...projects.map(item => ({
      url: absolute(projectPath(item)),
      images: [absolute(item.image), absolute(item.detail)],
    })),
  ];
}

import type { MetadataRoute } from "next";
import { PROFILE } from "@/data/profile";
import { PROJECTS } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/profile", "/experience", "/projects", "/contact"].map(
    (route) => ({
      url: `${PROFILE.siteUrl}${route}`,
      lastModified: new Date("2026-12-13"),
    })
  );

  const projectRoutes = PROJECTS.map((p) => ({
    url: `${PROFILE.siteUrl}/projects/${p.slug}`,
    lastModified: new Date("2026-12-13"),
  }));

  return [...staticRoutes, ...projectRoutes];
}

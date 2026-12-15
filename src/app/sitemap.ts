import type { MetadataRoute } from "next";
import { SITE } from "@/src/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/plans", "/tasks", "/focus"];
  return routes.map((path) => ({
    url: `${SITE.url}${path}`,
  }));
}

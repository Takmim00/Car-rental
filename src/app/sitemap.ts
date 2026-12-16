import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://carola.rentals";
  const routes = [
    "",
    "/fleet",
    "/chauffeur",
    "/locations",
    "/offers",
    "/about",
    "/contact",
    "/faq",
    "/compare",
    "/terms",
    "/privacy",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "/fleet" || route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/fleet" ? 0.9 : 0.7,
  }));
}

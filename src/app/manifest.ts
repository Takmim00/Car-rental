import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Carola — Private Luxury Garage",
    short_name: "Carola",
    description:
      "Atelier Nocturne vehicle hire, private chauffeur service, and live trip dispatch.",
    start_url: "/",
    display: "standalone",
    background_color: "#0A0B0D",
    theme_color: "#0A0B0D",
    icons: [
      {
        src: "/brand/carola-mark.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}

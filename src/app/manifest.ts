import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TobIA's Core — Full-Stack & AI Engineering",
    short_name: "TobIA's Core",
    description:
      "Ecosistema integral de formación Full-Stack & Applied AI Engineering, portafolio interactivo y Venture Builder guiado por IA.",
    start_url: "/",
    display: "standalone",
    background_color: "#0B1120",
    theme_color: "#2563EB",
    orientation: "portrait-primary",
    icons: [
      { src: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

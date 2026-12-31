import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "TobIA's Core — Full-Stack & AI Engineering",
    short_name: "TobIA's Core",
    description:
      "Ecosistema integral de formación Full-Stack & Applied AI Engineering, portafolio interactivo y Venture Builder guiado por IA.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#0B1120",
    theme_color: "#0B1120",
    orientation: "portrait-primary",
    icons: [
      { src: "/icon-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-192x192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      {
        name: "Panel General",
        short_name: "Panel",
        description: "Ir directo a tu panel principal y racha diaria",
        url: "/dashboard",
        icons: [{ src: "/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Plan Semanal",
        short_name: "Plan",
        description: "Abrir tus lecciones y evaluaciones de la semana",
        url: "/bootcamp",
        icons: [{ src: "/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Venture Builder",
        short_name: "Ventures",
        description: "Gestionar tus emprendimientos y módulos IA",
        url: "/ventures",
        icons: [{ src: "/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "CV ATS",
        short_name: "CV",
        description: "Editar y exportar tu CV profesional en PDF",
        url: "/bootcamp/cv",
        icons: [{ src: "/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}

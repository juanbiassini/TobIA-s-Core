"use client";

import {
  siAnthropic,
  siCloudflare,
  siCss,
  siDiscord,
  siDocker,
  siDrizzle,
  siFastapi,
  siFastify,
  siFigma,
  siGit,
  siGithub,
  siGithubactions,
  siGooglegemini,
  siHtml5,
  siInstagram,
  siJavascript,
  siLinear,
  siLinux,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siNotion,
  siOpentelemetry,
  siPatreon,
  siPostgresql,
  siPrisma,
  siPydantic,
  siPython,
  siReact,
  siRedis,
  siShopify,
  siSpotify,
  siStripe,
  siSubstack,
  siTailwindcss,
  siTelegram,
  siTiktok,
  siTwitch,
  siTypescript,
  siVercel,
  siVitest,
  siWhatsapp,
  siX,
  siYoutube,
  siZod,
} from "simple-icons";
import {
  Briefcase,
  Cpu,
  Gamepad2,
  Globe,
  GraduationCap,
  HeartPulse,
  Layers,
  MapPin,
  Music,
  Shield,
  ShoppingBag,
  Sparkles,
  Sprout,
  Store,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface IconEntry {
  path: string;
  hex: string;
  title: string;
}

const SIMPLE_ICON_MAP: Record<string, IconEntry> = {
  typescript: siTypescript,
  ts: siTypescript,
  javascript: siJavascript,
  js: siJavascript,
  "javascript es2025": siJavascript,
  react: siReact,
  "react 19": siReact,
  "react 19+": siReact,
  nextjs: siNextdotjs,
  "next.js": siNextdotjs,
  next: siNextdotjs,
  nodejs: siNodedotjs,
  "node.js": siNodedotjs,
  node: siNodedotjs,
  nestjs: siNestjs,
  fastify: siFastify,
  fastapi: siFastapi,
  pydantic: siPydantic,
  redis: siRedis,
  stripe: siStripe,
  zod: siZod,
  postgresql: siPostgresql,
  postgres: siPostgresql,
  pgvector: siPostgresql,
  drizzle: siDrizzle,
  "drizzle orm": siDrizzle,
  prisma: siPrisma,
  python: siPython,
  gemini: siGooglegemini,
  "google gemini": siGooglegemini,
  anthropic: siAnthropic,
  claude: siAnthropic,
  docker: siDocker,
  linux: siLinux,
  opentelemetry: siOpentelemetry,
  otel: siOpentelemetry,
  github: siGithub,
  "github actions": siGithubactions,
  githubactions: siGithubactions,
  "ci/cd": siGithubactions,
  cloudflare: siCloudflare,
  "cloudflare r2": siCloudflare,
  vercel: siVercel,
  "vercel ai sdk": siVercel,
  vitest: siVitest,
  tailwind: siTailwindcss,
  "tailwind css": siTailwindcss,
  tailwindcss: siTailwindcss,
  html: siHtml5,
  html5: siHtml5,
  css: siCss,
  css3: siCss,
  git: siGit,
  figma: siFigma,
  linear: siLinear,
  notion: siNotion,
  shopify: siShopify,
  youtube: siYoutube,
  twitch: siTwitch,
  tiktok: siTiktok,
  instagram: siInstagram,
  spotify: siSpotify,
  patreon: siPatreon,
  substack: siSubstack,
  x: siX,
  twitter: siX,
  whatsapp: siWhatsapp,
  telegram: siTelegram,
  discord: siDiscord,
};

const CUSTOM_ICON_PATHS: Record<string, { viewBox: string; path: string; hex: string; title: string }> = {
  linkedin: {
    viewBox: "0 0 24 24",
    hex: "0A66C2",
    title: "LinkedIn",
    path: "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.59 0 4.26 2.36 4.26 5.44v6.3zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z",
  },
  openai: {
    viewBox: "0 0 24 24",
    hex: "10A37F",
    title: "OpenAI",
    path: "M22.28 9.82a5.98 5.98 0 00-.52-4.91 6.05 6.05 0 00-6.51-2.9A6.07 6.07 0 0010.68 0a6.05 6.05 0 00-5.77 4.18 5.99 5.99 0 00-4 2.9 6.05 6.05 0 00.75 7.1 5.98 5.98 0 00.51 4.91 6.05 6.05 0 006.51 2.9A6.04 6.04 0 0013.26 24a6.06 6.06 0 005.77-4.2 5.99 5.99 0 004-2.9 6.06 6.06 0 00-.75-7.08z",
  },
  aws: {
    viewBox: "0 0 24 24",
    hex: "FF9900",
    title: "AWS",
    path: "M6.76 10.04c0 .3.03.54.09.72.06.18.14.37.25.58a.38.38 0 01.05.19c0 .08-.05.16-.16.24l-.53.35a.4.4 0 01-.22.07c-.08 0-.16-.04-.24-.12a2.5 2.5 0 01-.29-.38 6.4 6.4 0 01-.25-.47c-.63.74-1.42 1.11-2.37 1.11-.68 0-1.22-.19-1.62-.58-.4-.39-.6-.9-.6-1.55 0-.69.24-1.24.73-1.66.49-.42 1.14-.63 1.97-.63.27 0 .56.02.85.06.3.04.6.11.92.18v-.59c0-.61-.13-1.04-.38-1.29-.25-.25-.68-.37-1.3-.37-.28 0-.57.03-.87.1-.3.07-.59.16-.87.27a2.6 2.6 0 01-.28.1.54.54 0 01-.12.02c-.11 0-.16-.08-.16-.24v-.38c0-.13.02-.22.06-.28.04-.06.11-.12.22-.17.28-.14.62-.26 1.01-.36.39-.1.81-.15 1.25-.15.96 0 1.66.22 2.11.65.45.43.67 1.08.67 1.95v2.58zm13.43 6.26c-2.42 1.79-5.93 2.74-8.95 2.74-4.24 0-8.06-1.57-10.95-4.18-.23-.2-.02-.48.25-.32 3.12 1.81 6.97 2.9 10.95 2.9 2.69 0 5.65-.56 8.37-1.71.41-.18.75.27.33.57z",
  },
  playwright: {
    viewBox: "0 0 24 24",
    hex: "2EAD33",
    title: "Playwright",
    path: "M9.5 4C5.36 4 2 6.69 2 10c0 3.31 3.36 6 7.5 6 1.12 0 2.18-.2 3.14-.55C13.78 18.12 16.21 20 19 20c2.76 0 5-2.69 5-6 0-2.55-1.33-4.73-3.21-5.59C20.23 5.87 15.32 4 9.5 4zm-2.25 4.5a1 1 0 110 2 1 1 0 010-2zm4.5 0a1 1 0 110 2 1 1 0 010-2zm-4.25 3.5c.75.6 1.62.9 2.5.9s1.75-.3 2.5-.9",
  },
  google: {
    viewBox: "0 0 24 24",
    hex: "4285F4",
    title: "Google",
    path: "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z",
  },
};

interface TechIconProps {
  name: string;
  size?: number;
  className?: string;
  colored?: boolean;
}

export function TechIcon({ name, size = 16, className, colored = true }: TechIconProps) {
  const key = name.trim().toLowerCase();
  const simple = SIMPLE_ICON_MAP[key];

  if (simple) {
    const useOriginal = colored && simple.hex !== "000000" && simple.hex !== "181717" && simple.hex !== "191919";
    return (
      <svg
        role="img"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill={useOriginal ? `#${simple.hex}` : "currentColor"}
        aria-label={simple.title}
        className={cn("inline-block shrink-0", className)}
      >
        <path d={simple.path} />
      </svg>
    );
  }

  const custom = CUSTOM_ICON_PATHS[key];
  if (custom) {
    return (
      <svg
        role="img"
        viewBox={custom.viewBox}
        width={size}
        height={size}
        fill={colored ? `#${custom.hex}` : "currentColor"}
        aria-label={custom.title}
        className={cn("inline-block shrink-0", className)}
      >
        <path d={custom.path} />
      </svg>
    );
  }

  if (key.includes("gamepad") || key.includes("mobile_gaming") || key.includes("gaming")) {
    return <Gamepad2 size={size} className={cn("inline-block shrink-0 text-violet-400", className)} />;
  }
  if (key.includes("marketplace") || key === "store") {
    return <Store size={size} className={cn("inline-block shrink-0 text-amber-400", className)} />;
  }
  if (key.includes("hardware") || key.includes("cpu") || key.includes("iot")) {
    return <Cpu size={size} className={cn("inline-block shrink-0 text-cyan-400", className)} />;
  }
  if (key.includes("health") || key.includes("heart") || key.includes("wellness")) {
    return <HeartPulse size={size} className={cn("inline-block shrink-0 text-rose-400", className)} />;
  }
  if (key.includes("music") || key.includes("arts") || key.includes("event")) {
    return <Music size={size} className={cn("inline-block shrink-0 text-pink-400", className)} />;
  }
  if (key.includes("sprout") || key.includes("impact") || key.includes("nonprofit") || key.includes("agro")) {
    return <Sprout size={size} className={cn("inline-block shrink-0 text-emerald-400", className)} />;
  }
  if (key.includes("briefcase") || key.includes("agency")) {
    return <Briefcase size={size} className={cn("inline-block shrink-0 text-indigo-400", className)} />;
  }
  if (key.includes("shopping") || key.includes("ecommerce")) {
    return <ShoppingBag size={size} className={cn("inline-block shrink-0 text-orange-400", className)} />;
  }
  if (key.includes("graduation") || key.includes("education")) {
    return <GraduationCap size={size} className={cn("inline-block shrink-0 text-sky-400", className)} />;
  }
  if (key.includes("local") || key.includes("mappin")) {
    return <MapPin size={size} className={cn("inline-block shrink-0 text-teal-400", className)} />;
  }
  if (key.includes("security") || key.includes("owasp") || key.includes("auth")) {
    return <Shield size={size} className={cn("inline-block shrink-0 text-sky-400", className)} />;
  }
  if (key.includes("ai") || key.includes("llm") || key.includes("rag") || key.includes("langgraph")) {
    return <Sparkles size={size} className={cn("inline-block shrink-0 text-cyan-400", className)} />;
  }
  if (key.includes("web") || key.includes("website")) {
    return <Globe size={size} className={cn("inline-block shrink-0 text-sky-400", className)} />;
  }
  if (key.includes("cli") || key.includes("bash")) {
    return <Terminal size={size} className={cn("inline-block shrink-0 text-slate-400", className)} />;
  }
  return <Layers size={size} className={cn("inline-block shrink-0 text-primary", className)} />;
}

export function TechBadge({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-secondary/60 px-2 py-0.5 text-xs font-medium text-foreground/90",
        className,
      )}
    >
      <TechIcon name={name} size={13} />
      <span>{name}</span>
    </span>
  );
}

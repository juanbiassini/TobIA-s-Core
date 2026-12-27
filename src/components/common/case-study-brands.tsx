import * as React from "react";
import { cn } from "@/lib/utils";

export interface CaseStudyBrand {
  id: string;
  name: string;
  sector: string;
  tagline: string;
  accentHex: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  svgMark: React.ReactNode;
}

export const CASE_STUDY_BRANDS: Record<string, CaseStudyBrand> = {
  "corepay-ledger": {
    id: "corepay-ledger",
    name: "CorePay Ledger",
    sector: "Fintech · Pagos",
    tagline: "Libro mayor contable de doble entrada con idempotencia estricta.",
    accentHex: "#0ea5e9",
    bgClass: "bg-sky-500/10",
    borderClass: "border-sky-500/30",
    textClass: "text-sky-400",
    svgMark: (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
        <rect x="4" y="6" width="24" height="20" rx="5" stroke="#0ea5e9" strokeWidth="2.2" />
        <path d="M9 13h14M9 18h8" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="22" cy="18" r="2.2" fill="#10b981" />
      </svg>
    ),
  },
  "seatlock-live": {
    id: "seatlock-live",
    name: "SeatLock Live",
    sector: "Ticketing · Alta Concurrencia",
    tagline: "Reservas simultáneas con bloqueo transaccional anti-sobreventa.",
    accentHex: "#f59e0b",
    bgClass: "bg-amber-500/10",
    borderClass: "border-amber-500/30",
    textClass: "text-amber-400",
    svgMark: (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
        <path d="M6 12a3 3 0 013-3h14a3 3 0 013 3v2a2 2 0 100 4v2a3 3 0 01-3 3H9a3 3 0 01-3-3v-2a2 2 0 100-4v-2z" stroke="#f59e0b" strokeWidth="2.2" />
        <path d="M13 15.5l2 2 4.2-4.2" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  "medflow-ops": {
    id: "medflow-ops",
    name: "MedFlow Ops",
    sector: "HealthTech · Operaciones",
    tagline: "Coordinación clínica con trazabilidad de auditoría y RBAC estricto.",
    accentHex: "#10b981",
    bgClass: "bg-emerald-500/10",
    borderClass: "border-emerald-500/30",
    textClass: "text-emerald-400",
    svgMark: (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
        <rect x="5" y="5" width="22" height="22" rx="6" stroke="#10b981" strokeWidth="2.2" />
        <path d="M16 10v12M10 16h12" stroke="#34d399" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    ),
  },
  "jurisrag-copilot": {
    id: "jurisrag-copilot",
    name: "JurisRAG Copilot",
    sector: "LegalTech · RAG Híbrido",
    tagline: "Análisis documental con embeddings HNSW y citas por cláusula.",
    accentHex: "#2563eb",
    bgClass: "bg-blue-500/10",
    borderClass: "border-blue-500/30",
    textClass: "text-blue-400",
    svgMark: (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
        <path d="M16 5l9 4v7c0 5.5-3.8 9.7-9 11-5.2-1.3-9-5.5-9-11V9l9-4z" stroke="#3b82f6" strokeWidth="2.2" />
        <path d="M12 15h8M12 19h5" stroke="#06b6d4" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  "shipguard-cloud": {
    id: "shipguard-cloud",
    name: "ShipGuard Cloud",
    sector: "DevOps · CI/CD",
    tagline: "Despliegues automatizados con verificación de seguridad y rollback.",
    accentHex: "#06b6d4",
    bgClass: "bg-cyan-500/10",
    borderClass: "border-cyan-500/30",
    textClass: "text-cyan-400",
    svgMark: (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
        <path d="M7 20l9-12 9 12H7z" stroke="#06b6d4" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="16" cy="17" r="2.2" fill="#38bdf8" />
        <path d="M9 24h14" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  "norte-cloud": {
    id: "norte-cloud",
    name: "Norte Cloud Systems",
    sector: "SaaS · Infraestructura",
    tagline: "Plataforma B2B multi-tenant con observabilidad distribuida.",
    accentHex: "#3b82f6",
    bgClass: "bg-blue-500/10",
    borderClass: "border-blue-500/30",
    textClass: "text-blue-400",
    svgMark: (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
        <circle cx="16" cy="16" r="10" stroke="#3b82f6" strokeWidth="2.2" />
        <path d="M16 8l3.5 8-3.5 8-3.5-8L16 8z" fill="#38bdf8" fillOpacity="0.85" />
      </svg>
    ),
  },
  "aethergrid-ai": {
    id: "aethergrid-ai",
    name: "AetherGrid AI",
    sector: "IA Aplicada · Agentes",
    tagline: "Orquestación de agentes con evaluación continua y trazas de costo.",
    accentHex: "#14b8a6",
    bgClass: "bg-teal-500/10",
    borderClass: "border-teal-500/30",
    textClass: "text-teal-400",
    svgMark: (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
        <rect x="6" y="6" width="8" height="8" rx="2" stroke="#14b8a6" strokeWidth="2" />
        <rect x="18" y="6" width="8" height="8" rx="2" stroke="#0ea5e9" strokeWidth="2" />
        <rect x="12" y="18" width="8" height="8" rx="2" stroke="#34d399" strokeWidth="2" />
        <path d="M14 10h4M10 14l4 4M22 14l-4 4" stroke="#94a3b8" strokeWidth="1.8" />
      </svg>
    ),
  },
  "veridia-commerce": {
    id: "veridia-commerce",
    name: "Veridia Commerce",
    sector: "E-Commerce · Performance",
    tagline: "Storefront híbrido RSC orientado a conversión y Core Web Vitals.",
    accentHex: "#22c55e",
    bgClass: "bg-green-500/10",
    borderClass: "border-green-500/30",
    textClass: "text-green-400",
    svgMark: (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
        <path d="M7 10h18l-2 14H9L7 10z" stroke="#22c55e" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M12 10V8a4 4 0 118 0v2" stroke="#86efac" strokeWidth="2.2" />
      </svg>
    ),
  },
  "pulsestream-studio": {
    id: "pulsestream-studio",
    name: "PulseStream Studio",
    sector: "Media · Streaming",
    tagline: "Plataforma de producción y analítica para creadores técnicos.",
    accentHex: "#f43f5e",
    bgClass: "bg-rose-500/10",
    borderClass: "border-rose-500/30",
    textClass: "text-rose-400",
    svgMark: (
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
        <rect x="5" y="7" width="22" height="18" rx="4" stroke="#f43f5e" strokeWidth="2.2" />
        <path d="M13 12l8 4-8 4v-8z" fill="#fb7185" />
      </svg>
    ),
  },
};

export function getCaseStudyForLessonSlug(slug: string): CaseStudyBrand {
  const map: Record<string, string> = {
    "git-github-flujo-profesional": "shipguard-cloud",
    "typescript-estricto-desde-cero": "corepay-ledger",
    "html5-semantico-y-tailwind-v4": "veridia-commerce",
    "event-loop-promesas-async-await": "pulsestream-studio",
    "react-19-composicion-y-estado": "veridia-commerce",
    "nextjs-app-router-rsc-cache": "norte-cloud",
    "testing-profesional-vitest-playwright": "seatlock-live",
    "monolito-modular-nestjs-fastify": "medflow-ops",
    "postgresql-indices-transacciones-drizzle": "corepay-ledger",
    "autenticacion-rbac-owasp-top-10": "medflow-ops",
    "llms-streaming-tool-calling-structured-outputs": "aethergrid-ai",
    "rag-hibrido-pgvector-y-evaluacion": "jurisrag-copilot",
    "orquestacion-agentes-y-auditoria-ia": "aethergrid-ai",
    "docker-multi-stage-y-cicd-github-actions": "shipguard-cloud",
    "cloud-r2-serverless-secretos-observabilidad": "norte-cloud",
  };
  return CASE_STUDY_BRANDS[map[slug] ?? "norte-cloud"]!;
}

export function CaseStudyBrandCard({
  brand,
  compact = false,
  className,
}: {
  brand: CaseStudyBrand;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border p-3.5 transition-colors",
        brand.bgClass,
        brand.borderClass,
        className,
      )}
    >
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#0b1120]">
          {brand.svgMark}
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-bold text-foreground">{brand.name}</p>
          <p className={cn("truncate text-[10px] font-semibold uppercase tracking-wider", brand.textClass)}>
            {brand.sector}
          </p>
        </div>
      </div>
      {!compact ? (
        <p className="mt-2.5 text-xs leading-5 text-muted-foreground">{brand.tagline}</p>
      ) : null}
    </div>
  );
}

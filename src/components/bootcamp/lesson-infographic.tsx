"use client";

import * as React from "react";
import { ArrowRight, Layers } from "lucide-react";
import { TechIcon } from "@/components/common/tech-icon";
import { cn } from "@/lib/utils";

interface InfographicStep {
  badge: string;
  title: string;
  detail: string;
  tech: string;
  tone: "blue" | "cyan" | "emerald" | "amber" | "rose";
}

interface LessonDiagram {
  eyebrow: string;
  title: string;
  summary: string;
  steps: InfographicStep[];
  footerNote: string;
}

const TONE_STYLES: Record<InfographicStep["tone"], string> = {
  blue: "border-blue-500/35 bg-blue-500/8 text-blue-400",
  cyan: "border-cyan-500/35 bg-cyan-500/8 text-cyan-400",
  emerald: "border-emerald-500/35 bg-emerald-500/8 text-emerald-400",
  amber: "border-amber-500/35 bg-amber-500/8 text-amber-400",
  rose: "border-rose-500/35 bg-rose-500/8 text-rose-400",
};

const DIAGRAMS: Record<string, LessonDiagram> = {
  "git-github-flujo-profesional": {
    eyebrow: "ESQUEMA INTERACTIVO · FLUJO GIT DAG",
    title: "Ciclo de Vida de una Rama de Producción",
    summary: "Cada commit es un nodo inmutable en el grafo acíclico dirigido (DAG).",
    steps: [
      { badge: "01", title: "Feature Branch", detail: "Rama corta desde main con commits atómicos.", tech: "Git", tone: "blue" },
      { badge: "02", title: "Rebase / Check", detail: "Historial lineal, typecheck y lint local.", tech: "Git", tone: "cyan" },
      { badge: "03", title: "Pull Request CI", detail: "Tests Vitest/Playwright y code review.", tech: "GitHub Actions", tone: "amber" },
      { badge: "04", title: "Squash & Deploy", detail: "Merge limpio y release verificable.", tech: "GitHub", tone: "emerald" },
    ],
    footerNote: "Evitá ramas de larga duración; integrá cambios pequeños a diario.",
  },
  "typescript-estricto-desde-cero": {
    eyebrow: "ESQUEMA INTERACTIVO · SISTEMA DE TIPOS",
    title: "Frontera Segura en Compilación y Runtime",
    summary: "TypeScript valida contratos antes de compilar; Zod blinda el tráfico externo.",
    steps: [
      { badge: "IN", title: "Payload unknown", detail: "JSON de red, FormData o query params.", tech: "JavaScript", tone: "rose" },
      { badge: "01", title: "Validación Zod", detail: "safeParse() descarta campos inválidos.", tech: "Zod", tone: "amber" },
      { badge: "02", title: "Dominio Estricto", detail: "Uniones discriminadas sin any.", tech: "TypeScript", tone: "blue" },
      { badge: "OUT", title: "Contrato Tipado", detail: "infer<typeof Schema> compartido E2E.", tech: "TypeScript", tone: "emerald" },
    ],
    footerNote: "strict: true + noUncheckedIndexedAccess elimina una clase completa de TypeErrors.",
  },
  "html5-semantico-y-tailwind-v4": {
    eyebrow: "ESQUEMA INTERACTIVO · ACCESIBILIDAD Y CSS",
    title: "Del DOM Semántico al Árbol de Accesibilidad (AOM)",
    summary: "Una estructura HTML5 correcta habilita teclado, lectores de pantalla y SEO.",
    steps: [
      { badge: "01", title: "HTML5 Semántico", detail: "header, nav, main, article, footer.", tech: "HTML5", tone: "amber" },
      { badge: "02", title: "AOM & ARIA", detail: "Roles implícitos y foco visible.", tech: "HTML5", tone: "blue" },
      { badge: "03", title: "Tokens @theme", detail: "Tailwind v4 CSS-first sin config JS.", tech: "Tailwind CSS", tone: "cyan" },
      { badge: "04", title: "Render Fluido", detail: "Responsive mobile-first y contraste AA.", tech: "CSS3", tone: "emerald" },
    ],
    footerNote: "Usá <button> para acciones y <a>/<Link> para navegación; nunca <div onClick>.",
  },
  "event-loop-promesas-async-await": {
    eyebrow: "ESQUEMA INTERACTIVO · CONCURRENCIA JS",
    title: "Prioridad del Event Loop en Node.js y Navegador",
    summary: "Las microtareas (Promises) siempre drenan antes de la siguiente macrotarea.",
    steps: [
      { badge: "01", title: "Call Stack", detail: "Ejecución síncrona LIFO sin bloqueos.", tech: "JavaScript", tone: "blue" },
      { badge: "02", title: "Microtasks Queue", detail: "Promise.then / async-await (prioridad alta).", tech: "Node.js", tone: "cyan" },
      { badge: "03", title: "Macrotasks Queue", detail: "setTimeout, I/O de red y eventos UI.", tech: "Node.js", tone: "amber" },
      { badge: "04", title: "Paint / Next Tick", detail: "Frame a 60fps si no se satura el hilo.", tech: "JavaScript", tone: "emerald" },
    ],
    footerNote: "Usá Promise.all / Promise.allSettled para operaciones independientes en paralelo.",
  },
  "react-19-composicion-y-estado": {
    eyebrow: "ESQUEMA INTERACTIVO · REACT 19",
    title: "Flujo Unidireccional con Actions y Transiciones",
    summary: "Separar estado de servidor, estado de URL y estado efímero de UI.",
    steps: [
      { badge: "01", title: "UI & Evento", detail: "Formulario o interacción de usuario.", tech: "React 19", tone: "cyan" },
      { badge: "02", title: "useOptimistic", detail: "Feedback inmediato mientras procesa.", tech: "React 19", tone: "blue" },
      { badge: "03", title: "Action / Transition", detail: "Mutación asíncrona sin congelar pantalla.", tech: "TypeScript", tone: "amber" },
      { badge: "04", title: "Estado Sincronizado", detail: "Reconciliación limpia o rollback ante error.", tech: "React 19", tone: "emerald" },
    ],
    footerNote: "Evitá useEffect para derivar datos: calculalos en render o con useMemo si es costoso.",
  },
  "nextjs-app-router-rsc-cache": {
    eyebrow: "ESQUEMA INTERACTIVO · APP ROUTER",
    title: "Frontera Server vs. Client Components",
    summary: "Enviá HTML y datos desde servidor; reservá JS cliente solo para interactividad.",
    steps: [
      { badge: "SRV", title: "Server Component", detail: "Acceso directo a DB, secretos y cache.", tech: "Next.js", tone: "blue" },
      { badge: "STR", title: "Streaming Suspense", detail: "Entrega progresiva del shell estático.", tech: "Next.js", tone: "cyan" },
      { badge: "CLI", title: "'use client' Island", detail: "Estado local, eventos y efectos DOM.", tech: "React 19", tone: "amber" },
      { badge: "MUT", title: "Server Action / API", detail: "Auth + Zod + revalidación de caché.", tech: "PostgreSQL", tone: "emerald" },
    ],
    footerNote: "Toda Route Handler o Server Action debe verificar sesión y ownership en servidor.",
  },
  "testing-profesional-vitest-playwright": {
    eyebrow: "ESQUEMA INTERACTIVO · PIRÁMIDE DE PRUEBAS",
    title: "Estrategia de Verificación en Capas",
    summary: "Cobertura rápida en lógica pura, integración real en APIs y flujos E2E críticos.",
    steps: [
      { badge: "01", title: "Unit Tests", detail: "Dominio puro, validadores y bordes.", tech: "Vitest", tone: "emerald" },
      { badge: "02", title: "Integration", detail: "Rutas API, permisos y base de datos.", tech: "PostgreSQL", tone: "blue" },
      { badge: "03", title: "E2E Críticos", detail: "Auth, pagos, formularios y navegación.", tech: "Playwright", tone: "cyan" },
      { badge: "04", title: "CI Gate", detail: "Bloquea merge si falla cualquier capa.", tech: "GitHub Actions", tone: "amber" },
    ],
    footerNote: "Testea contratos observables del usuario, no detalles internos de implementación.",
  },
  "monolito-modular-nestjs-fastify": {
    eyebrow: "ESQUEMA INTERACTIVO · ARQUITECTURA BACKEND",
    title: "Monolito Modular con Fronteras Claras",
    summary: "Mantené simplicidad operativa con acoplamiento bajo entre dominios.",
    steps: [
      { badge: "IN", title: "HTTP Controller", detail: "Validación Zod, rate limit y sesión.", tech: "Fastify", tone: "cyan" },
      { badge: "01", title: "Service / Use Case", detail: "Reglas de negocio puras y tipadas.", tech: "NestJS", tone: "blue" },
      { badge: "02", title: "Repository Layer", detail: "Consultas parametrizadas Drizzle ORM.", tech: "Drizzle ORM", tone: "amber" },
      { badge: "DB", title: "PostgreSQL", detail: "Esquemas ACID y eventos auditables.", tech: "PostgreSQL", tone: "emerald" },
    ],
    footerNote: "Un monolito modular bien diseñado escala mucho mejor que microservicios prematuros.",
  },
  "postgresql-indices-transacciones-drizzle": {
    eyebrow: "ESQUEMA INTERACTIVO · MOTOR SQL",
    title: "Consultas Indexadas y Transacciones ACID",
    summary: "Combiná índices B-Tree compuestos, HNSW vectorial y bloqueos atómicos.",
    steps: [
      { badge: "01", title: "EXPLAIN ANALYZE", detail: "Detecta Seq Scans y costos reales.", tech: "PostgreSQL", tone: "rose" },
      { badge: "02", title: "Índices B-Tree/GIN", detail: "Ordenamiento exacto para filtros WHERE.", tech: "PostgreSQL", tone: "blue" },
      { badge: "03", title: "Transacción ACID", detail: "SELECT FOR UPDATE / constraints UNIQUE.", tech: "Drizzle ORM", tone: "amber" },
      { badge: "04", title: "pgvector HNSW", detail: "Similitud coseno en milisegundos.", tech: "pgvector", tone: "emerald" },
    ],
    footerNote: "Evitá el patrón N+1: resolvé relaciones con JOIN o inArray().",
  },
  "autenticacion-rbac-owasp-top-10": {
    eyebrow: "ESQUEMA INTERACTIVO · SEGURIDAD DEFENSIVA",
    title: "Cadena de Confianza en Cada Petición",
    summary: "Defensa en profundidad para mitigar IDOR, XSS, CSRF e inyecciones.",
    steps: [
      { badge: "01", title: "Identidad Verificada", detail: "Sesión HttpOnly + OTP / OAuth / 2FA.", tech: "Auth", tone: "blue" },
      { badge: "02", title: "Autorización RBAC", detail: "Ownership explícito userId === session.", tech: "Security", tone: "amber" },
      { badge: "03", title: "Validación Estricta", detail: "Zod safeParse + queries parametrizadas.", tech: "Zod", tone: "cyan" },
      { badge: "04", title: "Auditoría & Límites", detail: "Rate limit persistido y headers CSP.", tech: "PostgreSQL", tone: "emerald" },
    ],
    footerNote: "Nunca confíes en un userId o rol enviado en el body desde el navegador.",
  },
  "llms-streaming-tool-calling-structured-outputs": {
    eyebrow: "ESQUEMA INTERACTIVO · LLM ENGINEERING",
    title: "Streaming Tipado y Ejecución de Herramientas",
    summary: "Contratos JSON verificables combinados con llamadas externas controladas.",
    steps: [
      { badge: "01", title: "Prompt + Contexto", detail: "Instrucciones de sistema y datos curados.", tech: "Gemini", tone: "blue" },
      { badge: "02", title: "Tool Calling", detail: "Búsqueda o acciones con schema Zod.", tech: "Vercel AI SDK", tone: "cyan" },
      { badge: "03", title: "Output Validado", detail: "Estructura estricta garantizada o fallback.", tech: "Zod", tone: "amber" },
      { badge: "04", title: "Stream SSE", detail: "Respuesta progresiva con baja latencia.", tech: "Next.js", tone: "emerald" },
    ],
    footerNote: "Registrá latencia, tokens y tasa de error por cada llamada al modelo.",
  },
  "rag-hibrido-pgvector-y-evaluacion": {
    eyebrow: "ESQUEMA INTERACTIVO · PIPELINE RAG",
    title: "Recuperación Híbrida con Citas Verificables",
    summary: "Combiná vectores densos en pgvector con filtros léxicos y evaluación.",
    steps: [
      { badge: "01", title: "Chunking Semántico", detail: "Segmentos coherentes con metadatos.", tech: "Python", tone: "amber" },
      { badge: "02", title: "Embeddings Vector", detail: "Representación densa en índice HNSW.", tech: "pgvector", tone: "blue" },
      { badge: "03", title: "Fusión Léxica", detail: "Ranking combinado con palabras clave.", tech: "PostgreSQL", tone: "cyan" },
      { badge: "04", title: "Síntesis Citada", detail: "Respuesta anclada a fuentes oficiales.", tech: "Gemini", tone: "emerald" },
    ],
    footerNote: "Medí groundedness y recall en lugar de evaluar únicamente si el texto suena bien.",
  },
  "orquestacion-agentes-y-auditoria-ia": {
    eyebrow: "ESQUEMA INTERACTIVO · AGENTES & AUDITORÍA",
    title: "Ejecución Controlada con Revisión Humana",
    summary: "Todo agente necesita presupuestos, reintentos acotados y verificación.",
    steps: [
      { badge: "01", title: "Planificador", detail: "Descompone objetivo en pasos acotados.", tech: "Gemini", tone: "blue" },
      { badge: "02", title: "Guardrails", detail: "Límite de iteraciones, costos y permisos.", tech: "Security", tone: "rose" },
      { badge: "03", title: "Ejecutor + Tests", detail: "Invoca herramientas y valida resultados.", tech: "Playwright", tone: "cyan" },
      { badge: "04", title: "Revisión Final", detail: "Diff auditable y aprobación explícita.", tech: "GitHub", tone: "emerald" },
    ],
    footerNote: "La auditoría de código generado por IA detecta regresiones sutiles y fallas OWASP.",
  },
  "docker-multi-stage-y-cicd-github-actions": {
    eyebrow: "ESQUEMA INTERACTIVO · CONTENEDORES & CI/CD",
    title: "Build Reproducible Multi-Stage hacia Producción",
    summary: "Separá compilación de ejecución para imágenes livianas y seguras.",
    steps: [
      { badge: "01", title: "Stage Builder", detail: "Instala deps con frozen lockfile y compila.", tech: "Docker", tone: "blue" },
      { badge: "02", title: "Stage Runner", detail: "Solo artefactos finales y usuario no-root.", tech: "Linux", tone: "cyan" },
      { badge: "03", title: "Pipeline CI", detail: "Lint, typecheck, Vitest, scan y Playwright.", tech: "GitHub Actions", tone: "amber" },
      { badge: "04", title: "Release", detail: "Etiqueta inmutable y healthcheck activo.", tech: "Cloudflare", tone: "emerald" },
    ],
    footerNote: "Nunca copies archivos .env ni credenciales dentro de una capa de imagen Docker.",
  },
  "cloud-r2-serverless-secretos-observabilidad": {
    eyebrow: "ESQUEMA INTERACTIVO · CLOUD & OBSERVABILIDAD",
    title: "Operación Resiliente en Entorno Productivo",
    summary: "Logs estructurados, métricas p95, secretos rotables y trazas distribuidas.",
    steps: [
      { badge: "01", title: "Edge & CDN", detail: "Caché global, TLS y mitigación DDoS.", tech: "Cloudflare", tone: "amber" },
      { badge: "02", title: "Runtime Serverless", detail: "Variables cifradas e identidad mínima.", tech: "Vercel", tone: "blue" },
      { badge: "03", title: "Storage R2 / DB", detail: "Archivos sin egress y conexiones pooled.", tech: "PostgreSQL", tone: "cyan" },
      { badge: "04", title: "Telemetría OTel", detail: "Alertas por latencia p95 y tasa 5xx.", tech: "OpenTelemetry", tone: "emerald" },
    ],
    footerNote: "Toda alerta debe ser accionable y apuntar a un runbook claro de mitigación.",
  },
};

export function LessonInfographic({ slug, className }: { slug: string; className?: string }) {
  const diagram = DIAGRAMS[slug];
  if (!diagram) return null;

  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-card via-card to-primary/5 p-5 sm:p-6",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-sky-400">
            <Layers className="h-3.5 w-3.5" />
            {diagram.eyebrow}
          </p>
          <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-foreground">
            {diagram.title}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{diagram.summary}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-4">
        {diagram.steps.map((step, idx) => (
          <div key={step.badge} className="relative flex items-stretch">
            <div className="flex w-full flex-col rounded-xl border border-border/80 bg-background/70 p-3.5 transition-colors hover:border-primary/40">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold",
                    TONE_STYLES[step.tone],
                  )}
                >
                  {step.badge}
                </span>
                <TechIcon name={step.tech} size={15} />
              </div>
              <p className="mt-2.5 font-display text-sm font-bold text-foreground">{step.title}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{step.detail}</p>
            </div>
            {idx < diagram.steps.length - 1 ? (
              <ArrowRight className="absolute top-1/2 -right-2.5 z-10 hidden h-4 w-4 -translate-y-1/2 rounded-full bg-card p-0.5 text-sky-400 md:block" />
            ) : null}
          </div>
        ))}
      </div>

      <p className="mt-4 border-t border-border/60 pt-3 font-serif text-xs italic text-muted-foreground">
        Nota arquitectónica: {diagram.footerNote}
      </p>
    </section>
  );
}

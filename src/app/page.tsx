import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Bot,
  BriefcaseBusiness,
  CheckCircle2,
  Code2,
  FileText,
  GitBranch,
  Layers,
  Mic,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { AlisBookIcon } from "@/components/brand/alis-book-icon";
import { TechBadge } from "@/components/common/tech-icon";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicHeader } from "@/components/layout/public-header";
import { Button } from "@/components/ui/button";

const PHASES_PREVIEW = [
  {
    num: "01",
    weeks: "Semanas 1–4 · 48 h",
    title: "Fundamentos Sólidos",
    stack: ["Git", "TypeScript", "HTML5", "Tailwind CSS"],
    poster: "/images/phases/phase-1.jpg",
  },
  {
    num: "02",
    weeks: "Semanas 5–10 · 72 h",
    title: "Frontend Moderno y UX",
    stack: ["React", "Next.js", "Vitest", "Playwright"],
    poster: "/images/phases/phase-2.jpg",
  },
  {
    num: "03",
    weeks: "Semanas 11–16 · 78 h",
    title: "Backend, DB y APIs",
    stack: ["Node.js", "NestJS", "PostgreSQL", "Drizzle"],
    poster: "/images/phases/phase-3.jpg",
  },
  {
    num: "04",
    weeks: "Semanas 17–20 · 56 h",
    title: "Ingeniería de IA Aplicada",
    stack: ["Python", "Gemini", "Vercel AI SDK", "pgvector"],
    poster: "/images/phases/phase-4.jpg",
  },
  {
    num: "05",
    weeks: "Semanas 21–24 · 46 h",
    title: "Cloud, DevOps y Despliegue",
    stack: ["Docker", "GitHub Actions", "Cloudflare", "Vercel"],
    poster: "/images/phases/phase-5.jpg",
  },
];

const CORE_ECOSYSTEM = [
  {
    icon: GitBranch,
    title: "Skill Tree & Exámenes Profesionales",
    desc: "Progresá nodo por nodo desde fundamentos hasta producción. Intentos ilimitados, pistas progresivas y historial ✓/✗.",
  },
  {
    icon: Code2,
    title: "AI Code Reviewer & Auditoría IA",
    desc: "Pegá código o conectá un repo de GitHub y recibí una revisión exigente tipo Tech Lead sobre seguridad OWASP, tipado y rendimiento.",
  },
  {
    icon: FileText,
    title: "Portafolio Técnico Público & CV ATS en 1 Página",
    desc: "Sincronizá tus proyectos reales en un sitio público compartible (/p/usuario) y exportá tu CV optimizado en PDF exacto de una página.",
  },
  {
    icon: Rocket,
    title: "Venture Builder Continuo",
    desc: "Tres rutas viables para cualquier idea (Bootstrap $0, Capital Bajo, Acelerada), módulos accionables y auditoría crítica de evidencias.",
  },
  {
    icon: Mic,
    title: "Simulador de Entrevistas (Voz & Texto)",
    desc: "Practicá entrevistas Frontend, Backend, Full Stack o AI Engineer con Live Coding y devolución detallada por rúbrica.",
  },
  {
    icon: BookOpen,
    title: "Curador RAG & Actualizaciones Delta",
    desc: "Consultá documentación oficial indexada en pgvector y revisá únicamente los cambios técnicos relevantes de cada framework sin rehacer el curso.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicHeader />

      <main className="flex-1">
        {/* HERO */}
        <section className="relative overflow-hidden border-b border-border/60">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(37,99,235,0.22),transparent_65%)]" />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24 lg:px-8">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-sky-400">
                <Sparkles className="h-3.5 w-3.5" />
                Edición 2026–2027 · Full-Stack, IA Aplicada &amp; Ventures
              </div>

              <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
                Ingeniería Full-Stack, IA aplicada y ejecución técnica{" "}
                <span className="font-serif font-medium italic text-sky-400">en un solo entorno.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                <strong className="text-foreground">TobIA&apos;s Core</strong> integra un plan de estudio semanal
                adaptable, un laboratorio con revisión automatizada de código, un portafolio público verificable y un
                espacio estructurado para diseñar y validar proyectos independientes.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button size="lg" asChild className="h-12 px-6 text-base font-semibold shadow-lg shadow-primary/25">
                  <Link href="/register" data-testid="hero-cta-start">
                    Crear cuenta
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="h-12 px-6 text-base">
                  <Link href="/program">Explorar programa técnico</Link>
                </Button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  5 Fases · Plan semanal adaptable
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  6 Proyectos con casos de estudio
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  CV PDF ATS de 1 página
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl shadow-primary/15">
                <Image
                  src="/images/landing/hero-visual.jpg"
                  alt="Ecosistema TobIA's Core — Skill Tree, código y pipelines de IA aplicada"
                  width={1200}
                  height={675}
                  priority
                  fetchPriority="high"
                  className="h-auto w-full object-cover"
                />
                <div className="flex items-center justify-between border-t border-border/70 bg-card/95 px-5 py-3 text-xs">
                  <span className="flex items-center gap-2 font-medium text-foreground">
                    <Layers className="h-4 w-4 text-sky-400" />
                    Arquitectura Full-Stack &amp; AI Engineering
                  </span>
                  <span className="font-mono text-sky-400">300 h · Ritmo adaptable</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TECH STRIP */}
        <section className="border-b border-border/60 bg-card/30 py-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2.5 px-4 sm:px-6 lg:px-8">
            {[
              "TypeScript",
              "React 19",
              "Next.js",
              "Tailwind CSS",
              "Node.js",
              "NestJS",
              "PostgreSQL",
              "Drizzle ORM",
              "Python",
              "Gemini",
              "Vercel AI SDK",
              "Docker",
              "GitHub Actions",
              "Playwright",
              "Vitest",
            ].map((t) => (
              <TechBadge key={t} name={t} className="py-1" />
            ))}
          </div>
        </section>

        {/* ECOSYSTEM GRID */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Ecosistema Completo</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Mucho más que lecciones de texto
            </h2>
            <p className="mt-3 text-muted-foreground">
              Cada herramienta está pensada para convertir estudio en código desplegado, entrevistas aprobadas y
              oportunidades económicas concretas.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_ECOSYSTEM.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group rounded-2xl border border-border/80 bg-card/80 p-6 transition-colors hover:border-primary/50"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* SKILL TREE / PHASES PREVIEW */}
        <section id="skill-tree" className="border-y border-border/60 bg-card/25 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">Ruta Progresiva 2027</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  5 Fases diseñadas para empleabilidad real
                </h2>
                <p className="mt-3 text-muted-foreground">
                  Sin tecnologías en retroceso. Foco total en tipado estricto, monolito modular, SQL profundo, testing
                  automatizado e ingeniería de IA aplicada.
                </p>
              </div>
              <Button variant="outline" asChild>
                <Link href="/program">
                  Explorar temario completo
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
              {PHASES_PREVIEW.map((phase) => (
                <div
                  key={phase.num}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card transition-transform hover:-translate-y-0.5"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-[#0B1120]">
                    <Image
                      src={phase.poster}
                      alt={phase.title}
                      width={480}
                      height={270}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-md bg-[#0B1120]/85 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-400 backdrop-blur">
                      FASE {phase.num}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <span className="text-[11px] font-medium text-muted-foreground">{phase.weeks}</span>
                    <h3 className="mt-1 text-sm font-bold text-foreground">{phase.title}</h3>
                    <div className="mt-auto flex flex-wrap gap-1 pt-3">
                      {phase.stack.map((tech) => (
                        <TechBadge key={tech} name={tech} className="px-1.5 py-0.5 text-[10px]" />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LAB & AI CODE REVIEWER SHOWCASE */}
        <section id="laboratorio" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">El Taller + El Acelerador</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Revisión de PRs y Auditoría de Código generado por IA
              </h2>
              <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
                Las empresas ya no evalúan solo si sabés escribir una función, sino si detectás vulnerabilidades,
                condiciones de carrera y cuellos de botella en código real.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-foreground/90">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                  <span>
                    <strong>AI Code Reviewer:</strong> feedback técnico sobre tipado, OWASP Top 10, complejidad y
                    arquitectura.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Bot className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                  <span>
                    <strong>Auditoría de Código IA:</strong> ejercicios con defectos sutiles sembrados para entrenar
                    revisión rigurosa de código en producción.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Code2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                  <span>
                    <strong>Fábrica de Proyectos:</strong> generador de PRD realista, arquitecto SQL/API interactivo y
                    scripts de seeding con casos borde.
                  </span>
                </li>
              </ul>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-[#070B14] p-5 font-mono text-xs leading-6 shadow-xl">
              <div className="mb-3 flex items-center justify-between border-b border-border/60 pb-2 text-[11px] text-muted-foreground">
                <span>AI Code Review · PR #42</span>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-400">Score: 74 / 100</span>
              </div>
              <p className="text-slate-400">{"// Detectado por el revisor Tech Lead:"}</p>
              <p className="mt-2 text-rose-400">
                [CRÍTICO · Seguridad] Concatenación directa en query SQL (línea 18).
              </p>
              <p className="text-slate-300">
                → Riesgo de SQL Injection. Usá consultas parametrizadas con Drizzle ORM (eq/and).
              </p>
              <p className="mt-3 text-amber-300">
                [ADVERTENCIA · Rendimiento] `await db.select()` dentro de bucle `for` (línea 31).
              </p>
              <p className="text-slate-300">
                → Posible patrón N+1. Reemplazá por `inArray` o un JOIN con índice compuesto.
              </p>
              <p className="mt-3 text-emerald-400">
                [OK] Validación de entrada con Zod estricta y manejo tipado de errores.
              </p>
            </div>
          </div>
        </section>

        {/* PORTFOLIO & ALIS */}
        <section id="portafolio" className="border-y border-border/60 bg-card/25 py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div className="rounded-2xl border border-border bg-card p-7">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <BriefcaseBusiness className="h-4 w-4" />
                Portafolio Público Compartible
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold tracking-tight">Tu perfil técnico verificable</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Cada proyecto en curso o completado y cada evaluación aprobada se reflejan con total fidelidad en tu
                URL pública (`/p/tu-usuario`), accesible sin iniciar sesión, junto con tu CV PDF ATS de una página.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild>
                  <Link href="/p/demo-architect">
                    Ver portafolio de ejemplo
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <a href="/api/cv/pdf?username=demo-architect" target="_blank" rel="noopener noreferrer">
                    Descargar CV ATS (PDF)
                  </a>
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-7">
              <div className="flex items-center gap-3">
                <AlisBookIcon size={48} pulse />
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                    Asistente Técnico Global
                  </span>
                  <h3 className="font-display text-2xl font-bold tracking-tight">Alis · Guía Socrática</h3>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Asistente contextual por texto y voz disponible en cada lección y módulo de emprendimiento. Consulta
                documentación técnica actualizada y aplica{" "}
                <strong className="text-foreground">Modo Socrático Anti-Spoiler</strong> para orientarte paso a paso sin
                reemplazar tu criterio ni entregar soluciones completas sin análisis previo.
              </p>
              <div className="mt-5 rounded-xl border border-primary/20 bg-primary/5 p-3.5 text-xs leading-5 text-foreground/90">
                &ldquo;No es buena idea darte la solución completa sin analizar el problema primero. Avanzaremos paso a
                paso: ¿qué contrato de entrada y salida necesita tu función?&rdquo;
              </div>
            </div>
          </div>
        </section>

        {/* VENTURE BUILDER */}
        <section id="ventures" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
                <Image
                  src="/images/ventures/venture-cover.jpg"
                  alt="Estudio de Emprendimientos TobIA's Core"
                  width={960}
                  height={540}
                  loading="lazy"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-400">
                <TrendingUp className="h-4 w-4" />
                Venture Builder Adaptativo
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Planes operativos adaptados a cada tipo de proyecto
              </h2>
              <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
                Gestioná múltiples iniciativas en paralelo: software SaaS, canal de contenido/YouTube, e-commerce,
                agencia, comunidad educativa o negocio físico. El asistente formula preguntas específicas, construye tres
                escenarios (<strong className="text-foreground">Bootstrap \$0</strong>,{" "}
                <strong className="text-foreground">Capital Bajo</strong> y{" "}
                <strong className="text-foreground">Ruta Acelerada</strong>) y genera 7 módulos con métricas y canvas
                propios de tu sector.
              </p>
              <div className="mt-7">
                <Button size="lg" asChild>
                  <Link href="/register">
                    Comenzar programa
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="border-t border-border/60 bg-gradient-to-b from-primary/10 to-background py-20 text-center">
          <div className="mx-auto max-w-2xl px-4">
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Entorno estructurado para formación técnica y proyectos propios
            </h2>
            <p className="mt-4 text-muted-foreground">
              Registrá tu cuenta, verificá tu correo electrónico, configurá tu compromiso semanal y avanzá a tu ritmo
              por cada módulo.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Button size="lg" asChild className="h-12 px-8 text-base font-semibold">
                <Link href="/register">
                  Crear cuenta
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

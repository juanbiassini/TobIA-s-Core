import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, FolderGit2, ShieldCheck } from "lucide-react";
import { PHASES_1_2 } from "@/content/phases-1-2";
import { PHASES_3_5 } from "@/content/phases-3-5";
import { BOOTCAMP_PROJECTS } from "@/content/projects-and-lab";
import { TechBadge } from "@/components/common/tech-icon";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicHeader } from "@/components/layout/public-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Programa Oficial 2027 — Full-Stack & Applied AI Engineering",
  description:
    "Plan curricular de 5 fases y 24 semanas con TypeScript estricto, React 19, Next.js App Router, PostgreSQL/pgvector, IA aplicada, Docker y proyectos reales.",
};

const ALL_PHASES = [...PHASES_1_2, ...PHASES_3_5];

const IMPACT_MATRIX = [
  {
    area: "Lenguaje Core",
    primary: "TypeScript (strict)",
    complement: "Python (IA / Datos)",
    why: "Reduce errores en producción y unifica Frontend y Backend con contratos verificables.",
  },
  {
    area: "Frontend & UX",
    primary: "Next.js (App Router)",
    complement: "React 19 + Tailwind CSS v4",
    why: "Estándar de facto para productos web rápidos, SEO y renderizado híbrido.",
  },
  {
    area: "Backend & Datos",
    primary: "Node.js (NestJS / Fastify)",
    complement: "PostgreSQL + Drizzle ORM",
    why: "APIs modulares tipadas, transacciones ACID e índices de alto rendimiento.",
  },
  {
    area: "IA Aplicada",
    primary: "RAG + Vercel AI SDK",
    complement: "pgvector / LangGraph / Gemini",
    why: "Las empresas contratan perfiles capaces de integrar IA confiable en productos reales.",
  },
  {
    area: "Calidad & Cloud",
    primary: "Docker + GitHub Actions",
    complement: "Vitest + Playwright + R2/Vercel",
    why: "Mentalidad end-to-end: testear, asegurar y desplegar código confiable.",
  },
];

export default function ProgramPage() {
  const totalHours = ALL_PHASES.reduce((s, p) => s + p.estimatedHours, 0);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicHeader />

      <main className="flex-1">
        <section className="border-b border-border/60 bg-card/30 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Badge variant="outline" className="border-primary/40 bg-primary/10 text-sky-400">
              Programa Oficial · Edición 2027
            </Badge>
            <h1 className="mt-4 max-w-4xl text-3xl font-extrabold tracking-tight sm:text-5xl">
              TobIA&apos;s Core: Full-Stack &amp; Applied AI Engineering Program (2027)
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">
              Un currículo diseñado con criterio técnico senior para preparar desarrolladores capaces de diseñar,
              testear, asegurar y llevar productos SaaS con Inteligencia Artificial a producción.
            </p>
            <div className="mt-6 flex flex-wrap gap-6 text-sm text-foreground/90">
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                {totalHours} horas estimadas (ritmo adaptable)
              </span>
              <span className="inline-flex items-center gap-2">
                <FolderGit2 className="h-4 w-4 text-primary" />6 proyectos reales visibles desde el Día 0
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Testing (Vitest + Playwright) &amp; OWASP transversales
              </span>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link href="/register">
                  Comenzar programa
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/p/demo-architect">Ver portafolio resultante</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* PHASES */}
        <section className="mx-auto max-w-6xl space-y-8 px-4 py-16 sm:px-6 lg:px-8">
          {ALL_PHASES.map((phase) => (
            <article
              key={phase.id}
              className="grid overflow-hidden rounded-2xl border border-border bg-card lg:grid-cols-12"
            >
              <div className="relative lg:col-span-4">
                <Image
                  src={phase.posterUrl}
                  alt={phase.title}
                  width={640}
                  height={360}
                  className="h-full min-h-[200px] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120]/90 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-semibold text-white">
                  <span className="font-mono text-sky-300">
                    FASE {phase.number} · SEMANAS {phase.weekStart}–{phase.weekEnd}
                  </span>
                  <span className="rounded bg-black/50 px-2 py-0.5">{phase.estimatedHours} h</span>
                </div>
              </div>
              <div className="p-6 lg:col-span-8">
                <h2 className="text-2xl font-bold tracking-tight">{phase.title}</h2>
                <p className="mt-1 text-sm font-medium text-sky-400">{phase.subtitle}</p>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{phase.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {phase.technologies.map((tech) => (
                    <TechBadge key={tech} name={tech} />
                  ))}
                </div>
                <ul className="mt-5 grid gap-2 text-sm text-foreground/85 sm:grid-cols-2">
                  {phase.outcomes.map((o) => (
                    <li key={o} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </section>

        {/* IMPACT TABLE */}
        <section className="border-y border-border/60 bg-card/30 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Resumen por impacto laboral</h2>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="border-b border-border px-5 py-3">Área</th>
                    <th className="border-b border-border px-5 py-3">Tecnología Principal</th>
                    <th className="border-b border-border px-5 py-3">Complemento</th>
                    <th className="border-b border-border px-5 py-3">¿Por qué la piden los reclutadores?</th>
                  </tr>
                </thead>
                <tbody>
                  {IMPACT_MATRIX.map((row) => (
                    <tr key={row.area} className="border-b border-border/50 last:border-0">
                      <td className="px-5 py-3.5 font-semibold text-foreground">{row.area}</td>
                      <td className="px-5 py-3.5 text-sky-400">{row.primary}</td>
                      <td className="px-5 py-3.5 text-muted-foreground">{row.complement}</td>
                      <td className="px-5 py-3.5 text-foreground/85">{row.why}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-6 text-sm leading-6">
              <h3 className="font-semibold text-foreground">¿Qué dejamos afuera deliberadamente?</h3>
              <p className="mt-1.5 text-muted-foreground">
                Para maximizar retorno de tiempo y empleabilidad hacia 2027, evitamos jQuery, PHP tradicional sin
                frameworks modernos y arquitecturas de microservicios complejas antes de dominar un sólido{" "}
                <strong className="text-foreground">monolito modular</strong> con pruebas automatizadas e IA aplicada.
              </p>
            </div>
          </div>
        </section>

        {/* DAY 0 PROJECTS */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Proyectos reales desde el Día 0</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Cero To-Do apps genéricas: cada proyecto resuelve un problema real de negocio y concurrencia.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {BOOTCAMP_PROJECTS.map((proj) => (
              <div key={proj.id} className="flex flex-col rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-mono text-sky-400">FASE {proj.phaseNumber}</span>
                  <span>{proj.estimatedHours} h · {proj.difficulty}</span>
                </div>
                <h3 className="mt-2 text-lg font-bold">{proj.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{proj.tagline}</p>
                <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                  {proj.stack.slice(0, 5).map((s) => (
                    <TechBadge key={s} name={s} className="text-[11px]" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

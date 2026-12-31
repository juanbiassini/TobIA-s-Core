import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Clock,
  ListTree,
} from "lucide-react";
import { db } from "@/lib/db";
import {
  assessment,
  assessmentAttempt,
  bootcampPhase,
  lesson,
  userLessonProgress,
} from "@/db/schema";
import { AlisContextualPanel } from "@/components/alis/alis-contextual-panel";
import { AssessmentRunner } from "@/components/bootcamp/assessment-runner";
import { JustInTimePanel } from "@/components/bootcamp/jit-panel";
import { LessonInfographic } from "@/components/bootcamp/lesson-infographic";
import { MarkLessonButton } from "@/components/bootcamp/mark-lesson-button";
import { CaseStudyBrandCard, getCaseStudyForLessonSlug } from "@/components/common/case-study-brands";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { TechBadge } from "@/components/common/tech-icon";
import { Badge } from "@/components/ui/badge";
import { formatDuration } from "@/lib/curriculum-logic";
import { requireUser } from "@/lib/session";

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function extractTocHeadings(markdown: string): Array<{ level: 2 | 3; text: string; id: string }> {
  const headings: Array<{ level: 2 | 3; text: string; id: string }> = [];
  let inCode = false;
  for (const line of markdown.split("\n")) {
    if (line.trim().startsWith("```")) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const h2 = /^##\s+(.+)$/.exec(line.trim());
    if (h2) {
      const clean = h2[1].replace(/[`*_~]/g, "").trim();
      headings.push({ level: 2, text: clean, id: slugifyHeading(clean) });
    }
  }
  return headings.slice(0, 10);
}

export default async function LessonDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await requireUser();
  const { slug } = await params;

  const [item] = await db.select().from(lesson).where(eq(lesson.slug, slug)).limit(1);
  if (!item) notFound();

  const phases = await db.select().from(bootcampPhase);
  const phaseById = new Map(phases.map((p) => [p.id, p]));
  const currentPhase = phaseById.get(item.phaseId);

  const allLessons = await db.select({
    id: lesson.id,
    slug: lesson.slug,
    title: lesson.title,
    phaseId: lesson.phaseId,
    week: lesson.week,
    orderIndex: lesson.orderIndex,
  }).from(lesson);

  const orderedLessons = [...allLessons].sort((a, b) => {
    const pA = phaseById.get(a.phaseId)?.number ?? 99;
    const pB = phaseById.get(b.phaseId)?.number ?? 99;
    return pA - pB || a.week - b.week || a.orderIndex - b.orderIndex;
  });
  const currentIdx = orderedLessons.findIndex((l) => l.id === item.id);
  const prevLesson = currentIdx > 0 ? orderedLessons[currentIdx - 1] : null;
  const nextLesson = currentIdx >= 0 && currentIdx < orderedLessons.length - 1 ? orderedLessons[currentIdx + 1] : null;

  const [progress] = await db
    .select()
    .from(userLessonProgress)
    .where(and(eq(userLessonProgress.userId, session.user.id), eq(userLessonProgress.lessonId, item.id)))
    .limit(1);

  const [quiz] = await db.select().from(assessment).where(eq(assessment.lessonId, item.id)).limit(1);
  const attempts = quiz
    ? await db
        .select()
        .from(assessmentAttempt)
        .where(and(eq(assessmentAttempt.userId, session.user.id), eq(assessmentAttempt.assessmentId, quiz.id)))
        .orderBy(desc(assessmentAttempt.createdAt))
    : [];

  const toc = extractTocHeadings(item.contentMarkdown);
  const caseStudy = getCaseStudyForLessonSlug(item.slug);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <Link href="/bootcamp" className="inline-flex items-center gap-1.5 font-medium hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al plan semanal
          </Link>
          {currentPhase ? (
            <>
              <span>·</span>
              <span className="font-mono text-sky-400">
                FASE {currentPhase.number} — {currentPhase.title}
              </span>
            </>
          ) : null}
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="outline" className="border-primary/35 bg-primary/10 font-mono text-sky-400">
                Semana {item.week}
              </Badge>
              <Badge variant="outline">{item.difficulty}</Badge>
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                {formatDuration(item.estimatedMinutes)}
              </span>
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">{item.title}</h1>
            <p className="mt-2 font-serif text-base italic leading-relaxed text-muted-foreground sm:text-lg">{item.subtitle}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.technologies.map((tech) => (
                <TechBadge key={tech} name={tech} />
              ))}
            </div>
          </div>

          <div className="w-full sm:w-auto [&>button]:w-full sm:[&>button]:w-auto">
            <MarkLessonButton lessonId={item.id} initialCompleted={progress?.status === "completed"} />
          </div>
        </div>
      </div>

      {/* 2-Column Executive Layout */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 space-y-6 sm:space-y-7 lg:col-span-9">
          {/* Interactive schematic */}
          <LessonInfographic slug={item.slug} />

          {/* Generated High-Res Illustration */}
          {item.infographicUrl ? (
            <figure className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <Image
                src={item.infographicUrl}
                alt={`Ilustración técnica: ${item.title}`}
                width={1200}
                height={675}
                priority
                fetchPriority="high"
                className="h-auto w-full object-cover"
              />
              <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-muted/20 px-4 py-2 text-xs text-muted-foreground">
                <span>Diagrama conceptual — {item.title}</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-sky-400">
                  Arquitectura de referencia
                </span>
              </figcaption>
            </figure>
          ) : null}

          <JustInTimePanel topic={item.title} lessonContext={item.contentMarkdown.slice(0, 3500)} />

          {/* Mobile Collapsible Index & Case Study */}
          {toc.length > 0 ? (
            <details className="rounded-2xl border border-border bg-card p-4 lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold uppercase tracking-[0.12em] text-foreground">
                <span className="flex items-center gap-2">
                  <ListTree className="h-4 w-4 text-primary" />
                  Secciones de la lección ({toc.length})
                </span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </summary>
              <ul className="mt-3 space-y-1.5 border-t border-border/70 pt-3 text-xs">
                {toc.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className="block rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          ) : null}

          <article className="rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8">
            <MarkdownRenderer content={item.contentMarkdown} />
          </article>

          {/* Code Examples */}
          {item.codeExamples.length > 0 ? (
            <section className="space-y-4">
              <h2 className="font-display text-xl font-bold tracking-tight">Ejemplos de código en producción</h2>
              {item.codeExamples.map((ex, idx) => (
                <div key={idx} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <h3 className="font-display text-sm font-semibold text-foreground">{ex.title}</h3>
                  {ex.note ? <p className="mt-1 text-xs text-muted-foreground">{ex.note}</p> : null}
                  <MarkdownRenderer content={`\`\`\`${ex.language}\n${ex.code}\n\`\`\``} />
                </div>
              ))}
            </section>
          ) : null}

          {/* Real-world use case & Production pitfalls */}
          <div className="grid gap-5 md:grid-cols-2">
            <section className="rounded-2xl border border-sky-500/25 bg-sky-500/6 p-5">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-sky-400">
                <Briefcase className="h-4 w-4" />
                Aplicación en entorno profesional
              </div>
              <p className="mt-2.5 text-sm leading-6 text-foreground/90">{item.realWorldUseCase}</p>
            </section>

            <section className="rounded-2xl border border-amber-500/25 bg-amber-500/6 p-5">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-amber-400">
                <AlertTriangle className="h-4 w-4" />
                Errores frecuentes en producción
              </div>
              <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm text-foreground/90">
                {item.productionPitfalls.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </section>
          </div>

          {/* Mini Evaluation */}
          {quiz ? (
            <AssessmentRunner
              assessmentId={quiz.id}
              title={quiz.title}
              description={quiz.description}
              passingScore={quiz.passingScore}
              questions={quiz.questions}
              initialAttempts={attempts.map((a) => ({
                ...a,
                createdAt: a.createdAt.toISOString(),
              }))}
            />
          ) : null}

          {/* Prev / Next Navigation */}
          <nav aria-label="Navegación entre lecciones" className="grid gap-3 pt-2 sm:grid-cols-2">
            {prevLesson ? (
              <Link
                href={`/bootcamp/lessons/${prevLesson.slug}`}
                className="group flex min-w-0 items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/50"
              >
                <ChevronLeft className="h-5 w-5 shrink-0 text-muted-foreground group-hover:text-primary" />
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Lección anterior
                  </span>
                  <span className="block truncate text-sm font-semibold text-foreground">{prevLesson.title}</span>
                </div>
              </Link>
            ) : (
              <div className="hidden sm:block" />
            )}
            {nextLesson ? (
              <Link
                href={`/bootcamp/lessons/${nextLesson.slug}`}
                className="group flex min-w-0 items-center justify-end gap-3 rounded-xl border border-border bg-card p-4 text-right transition-colors hover:border-primary/50"
              >
                <div className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Siguiente lección
                  </span>
                  <span className="block truncate text-sm font-semibold text-foreground">{nextLesson.title}</span>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground group-hover:text-primary" />
              </Link>
            ) : null}
          </nav>

          {/* Contextual Alis */}
          <AlisContextualPanel
            contextType="lesson"
            contextSlug={item.slug}
            contextTitle={item.title}
            quickPrompts={[
              "Dame una pista socrática para entender mejor este tema",
              "¿Qué preguntas técnicas suelen hacerse en entrevistas sobre este módulo?",
              "Resumime los 3 puntos clave para guardar en mi cuaderno",
            ]}
          />
        </div>

        {/* Sticky Sidebar */}
        <aside className="space-y-4 lg:col-span-3">
          <div className="space-y-4 lg:sticky lg:top-20">
            {/* Case study brand */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="mb-2.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                Caso de estudio aplicado
              </p>
              <CaseStudyBrandCard brand={caseStudy} />
            </div>

            {/* Table of contents */}
            {toc.length > 0 ? (
              <div className="rounded-2xl border border-border bg-card p-4">
                <p className="mb-2.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <ListTree className="h-3.5 w-3.5 text-primary" />
                  Índice de la lección
                </p>
                <ul className="space-y-1.5 text-xs">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className="block rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Quick action */}
            <Link
              href="/bootcamp/docs"
              className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-xs font-medium text-foreground transition-colors hover:border-primary/50"
            >
              <span>Consultar Docs RAG</span>
              <ArrowRight className="h-3.5 w-3.5 text-sky-400" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

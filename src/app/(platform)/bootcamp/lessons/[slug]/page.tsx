import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { AlertTriangle, ArrowLeft, Briefcase, Clock } from "lucide-react";
import { db } from "@/lib/db";
import {
  assessment,
  assessmentAttempt,
  lesson,
  userLessonProgress,
} from "@/db/schema";
import { AlisContextualPanel } from "@/components/alis/alis-contextual-panel";
import { AssessmentRunner } from "@/components/bootcamp/assessment-runner";
import { JustInTimePanel } from "@/components/bootcamp/jit-panel";
import { MarkLessonButton } from "@/components/bootcamp/mark-lesson-button";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { TechBadge } from "@/components/common/tech-icon";
import { Badge } from "@/components/ui/badge";
import { formatDuration } from "@/lib/curriculum-logic";
import { requireUser } from "@/lib/session";

export default async function LessonDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await requireUser();
  const { slug } = await params;

  const [item] = await db.select().from(lesson).where(eq(lesson.slug, slug)).limit(1);
  if (!item) notFound();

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

  return (
    <div className="space-y-8">
      <div>
        <Link href="/bootcamp" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al temario
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="outline" className="font-mono text-sky-400 border-primary/30">
                Semana {item.week}
              </Badge>
              <Badge variant="outline">{item.difficulty}</Badge>
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                {formatDuration(item.estimatedMinutes)}
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight">{item.title}</h1>
            <p className="mt-1.5 text-base text-muted-foreground">{item.subtitle}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.technologies.map((tech) => (
                <TechBadge key={tech} name={tech} />
              ))}
            </div>
          </div>

          <MarkLessonButton lessonId={item.id} initialCompleted={progress?.status === "completed"} />
        </div>
      </div>

      {item.infographicUrl ? (
        <figure className="overflow-hidden rounded-2xl border border-border bg-card">
          <Image
            src={item.infographicUrl}
            alt={`Infografía técnica: ${item.title}`}
            width={1200}
            height={675}
            className="h-auto w-full object-cover"
          />
          <figcaption className="border-t border-border/60 px-4 py-2 text-xs text-muted-foreground">
            Diagrama visual — {item.title}
          </figcaption>
        </figure>
      ) : null}

      <JustInTimePanel topic={item.title} lessonContext={item.contentMarkdown.slice(0, 3500)} />

      <article className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <MarkdownRenderer content={item.contentMarkdown} />
      </article>

      {/* Code Examples */}
      {item.codeExamples.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-xl font-bold tracking-tight">Ejemplos de código en producción</h2>
          {item.codeExamples.map((ex, idx) => (
            <div key={idx} className="rounded-2xl border border-border bg-card p-5">
              <h3 className="text-sm font-semibold text-foreground">{ex.title}</h3>
              {ex.note ? <p className="mt-1 text-xs text-muted-foreground">{ex.note}</p> : null}
              <MarkdownRenderer content={`\`\`\`${ex.language}\n${ex.code}\n\`\`\``} />
            </div>
          ))}
        </section>
      ) : null}

      {/* Real-world use case & Production pitfalls */}
      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-sky-500/25 bg-sky-500/6 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-sky-400">
            <Briefcase className="h-4 w-4" />
            ¿Para qué sirve esto en el trabajo real?
          </div>
          <p className="mt-2.5 text-sm leading-6 text-foreground/90">{item.realWorldUseCase}</p>
        </section>

        <section className="rounded-2xl border border-amber-500/25 bg-amber-500/6 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-400">
            <AlertTriangle className="h-4 w-4" />
            Errores comunes en producción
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

      {/* Contextual Alis */}
      <AlisContextualPanel
        contextType="lesson"
        contextSlug={item.slug}
        contextTitle={item.title}
        quickPrompts={[
          "Dame una pista socrática para entender mejor este tema",
          "¿Qué me preguntarían sobre esto en una entrevista técnica?",
          "Resumime los 3 puntos clave para mi cuaderno de notas",
        ]}
      />
    </div>
  );
}

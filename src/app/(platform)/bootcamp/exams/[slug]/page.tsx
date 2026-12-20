import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { ArrowLeft, Award, Clock } from "lucide-react";
import { db } from "@/lib/db";
import { assessment, assessmentAttempt } from "@/db/schema";
import { AlisContextualPanel } from "@/components/alis/alis-contextual-panel";
import { AssessmentRunner } from "@/components/bootcamp/assessment-runner";
import { Badge } from "@/components/ui/badge";
import { formatDuration } from "@/lib/curriculum-logic";
import { requireUser } from "@/lib/session";

export default async function ExamDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await requireUser();
  const { slug } = await params;

  const [exam] = await db.select().from(assessment).where(eq(assessment.slug, slug)).limit(1);
  if (!exam) notFound();

  const attempts = await db
    .select()
    .from(assessmentAttempt)
    .where(and(eq(assessmentAttempt.userId, session.user.id), eq(assessmentAttempt.assessmentId, exam.id)))
    .orderBy(desc(assessmentAttempt.createdAt));

  return (
    <div className="space-y-8">
      <div>
        <Link href="/bootcamp" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al temario
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-amber-400">
            <Award className="mr-1 h-3.5 w-3.5" />
            Prueba Final Profesional
          </Badge>
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {formatDuration(exam.estimatedMinutes)}
          </span>
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{exam.title}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{exam.description}</p>
      </div>

      <AssessmentRunner
        assessmentId={exam.id}
        title="Evaluación con calificación inmediata"
        description="Tenés intentos ilimitados. Si necesitás ayuda, usá las pistas progresivas o consultá a Alis en modo socrático (sin spoilers)."
        passingScore={exam.passingScore}
        questions={exam.questions}
        initialAttempts={attempts.map((a) => ({
          ...a,
          createdAt: a.createdAt.toISOString(),
        }))}
      />

      <AlisContextualPanel
        contextType="exam"
        contextSlug={exam.slug}
        contextTitle={exam.title}
        quickPrompts={[
          "Ayudame a razonar el concepto sin darme la respuesta",
          "¿Cómo evito apurarme en preguntas de arquitectura?",
        ]}
      />
    </div>
  );
}

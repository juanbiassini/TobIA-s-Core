"use client";

import * as React from "react";
import { Award, CheckCircle2, HelpCircle, Loader2, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";
import type { AssessmentAnswerResult, AssessmentQuestion } from "@/db/schema/bootcamp";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AssessmentAttemptSummary {
  id: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  answers: AssessmentAnswerResult[];
  createdAt: string;
}

interface AssessmentRunnerProps {
  assessmentId: string;
  title: string;
  description: string;
  passingScore: number;
  questions: AssessmentQuestion[];
  initialAttempts: AssessmentAttemptSummary[];
}

export function AssessmentRunner({
  assessmentId,
  title,
  description,
  passingScore,
  questions,
  initialAttempts,
}: AssessmentRunnerProps) {
  const [attempts, setAttempts] = React.useState<AssessmentAttemptSummary[]>(initialAttempts);
  const [selected, setSelected] = React.useState<Record<string, number>>({});
  const [hintsShown, setHintsShown] = React.useState<Record<string, number>>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [latestResult, setLatestResult] = React.useState<AssessmentAttemptSummary | null>(
    initialAttempts[0] ?? null,
  );
  const [reviewMode, setReviewMode] = React.useState(false);

  const bestScore = attempts.length > 0 ? Math.max(...attempts.map((a) => a.score)) : null;
  const hasPassed = attempts.some((a) => a.passed);

  const handleSubmit = async () => {
    const unanswered = questions.filter((q) => selected[q.id] === undefined);
    if (unanswered.length > 0) {
      toast.error(`Respondé todas las preguntas antes de enviar (faltan ${unanswered.length}).`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bootcamp/assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentId,
          answers: questions.map((q) => ({
            questionId: q.id,
            selectedIndex: selected[q.id],
            hintsUsed: hintsShown[q.id] ?? 0,
          })),
        }),
      });
      if (!res.ok) throw new Error("Error al calificar");
      const data = (await res.json()) as { attempt: AssessmentAttemptSummary };
      setAttempts((prev) => [data.attempt, ...prev]);
      setLatestResult(data.attempt);
      setReviewMode(true);
      if (data.attempt.passed) {
        toast.success(`¡Aprobado con ${data.attempt.score}%! Tu mejor nota quedó guardada.`);
      } else {
        toast.info(`Obtuviste ${data.attempt.score}%. Revisá las pistas y reintentá cuando quieras.`);
      }
    } catch {
      toast.error("No pudimos enviar tus respuestas. Reintentá en unos segundos.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSelected({});
    setReviewMode(false);
  };

  const resultMap = new Map((latestResult?.answers ?? []).map((r) => [r.questionId, r]));

  return (
    <div className="space-y-6 rounded-2xl border border-border bg-card p-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 pb-5 sm:flex-row sm:items-start">
        <div>
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-400" />
            <h2 className="text-xl font-bold tracking-tight">{title}</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Intentos ilimitados · Se conserva siempre tu mejor nota · Aprobación mínima: {passingScore}%
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {bestScore !== null ? (
            <Badge
              className={cn(
                "px-3 py-1 font-mono text-xs",
                hasPassed ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40" : "bg-amber-500/20 text-amber-400",
              )}
              variant="outline"
            >
              Mejor nota: {bestScore}% ({attempts.length} intento{attempts.length === 1 ? "" : "s"})
            </Badge>
          ) : (
            <Badge variant="outline">Sin intentos aún</Badge>
          )}
        </div>
      </div>

      {reviewMode && latestResult ? (
        <div
          className={cn(
            "flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center",
            latestResult.passed
              ? "border-emerald-500/40 bg-emerald-500/10"
              : "border-amber-500/40 bg-amber-500/10",
          )}
        >
          <div className="flex items-center gap-3">
            {latestResult.passed ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-400" />
            ) : (
              <XCircle className="h-6 w-6 text-amber-400" />
            )}
            <div>
              <p className="font-bold text-foreground">
                Último intento: {latestResult.score}% ({latestResult.correctCount}/{latestResult.totalQuestions} aciertos)
              </p>
              <p className="text-xs text-muted-foreground">
                {latestResult.passed
                  ? "¡Excelente! Ya sumaste este logro a tu progreso del Skill Tree."
                  : "Podés revisar cada explicación con ✓/✗ abajo y reintentar de forma ilimitada."}
              </p>
            </div>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Nuevo intento
          </Button>
        </div>
      ) : null}

      <div className="space-y-6">
        {questions.map((q, qIdx) => {
          const hintsCount = hintsShown[q.id] ?? 0;
          const res = reviewMode ? resultMap.get(q.id) : undefined;
          return (
            <div key={q.id} className="rounded-xl border border-border/80 bg-background/40 p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold leading-6 text-foreground">
                  <span className="mr-2 font-mono text-primary">#{qIdx + 1}</span>
                  {q.prompt}
                </p>
                {res ? (
                  res.isCorrect ? (
                    <Badge variant="outline" className="shrink-0 border-emerald-500/40 text-emerald-400">
                      ✓ Acierto
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="shrink-0 border-rose-500/40 text-rose-400">
                      ✗ Error
                    </Badge>
                  )
                ) : null}
              </div>

              {q.codeSnippet ? (
                <pre className="mt-3 overflow-x-auto rounded-lg border border-border bg-[#070B14] p-3 font-mono text-xs text-slate-200">
                  <code>{q.codeSnippet}</code>
                </pre>
              ) : null}

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const isChosen = selected[q.id] === optIdx;
                  const isCorrectOpt = q.correctIndex === optIdx;
                  let optStyle = "border-border bg-card hover:border-primary/40";
                  if (reviewMode && res) {
                    if (isCorrectOpt) optStyle = "border-emerald-500/60 bg-emerald-500/12 text-foreground";
                    else if (isChosen && !res.isCorrect) optStyle = "border-rose-500/60 bg-rose-500/12 text-foreground";
                  } else if (isChosen) {
                    optStyle = "border-primary bg-primary/12 text-foreground";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={reviewMode}
                      onClick={() => setSelected((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={cn(
                        "flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors",
                        optStyle,
                      )}
                    >
                      <span className="mt-0.5 font-mono text-xs font-bold text-muted-foreground">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      <span className="flex-1">{opt}</span>
                      {reviewMode && res && isCorrectOpt ? <span className="text-emerald-400 font-bold">✓</span> : null}
                      {reviewMode && res && isChosen && !res.isCorrect ? (
                        <span className="text-rose-400 font-bold">✗</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {/* Progressive Hints */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {hintsCount < q.hints.length ? (
                  <button
                    type="button"
                    onClick={() =>
                      setHintsShown((prev) => ({ ...prev, [q.id]: Math.min(q.hints.length, (prev[q.id] ?? 0) + 1) }))
                    }
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-sky-400 hover:bg-primary/10"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    Ver pista {hintsCount + 1} de {q.hints.length}
                  </button>
                ) : null}
              </div>

              {hintsCount > 0 ? (
                <div className="mt-2 space-y-1.5">
                  {q.hints.slice(0, hintsCount).map((hint, hIdx) => (
                    <div
                      key={hIdx}
                      className="rounded-lg border border-sky-500/25 bg-sky-500/8 px-3 py-2 text-xs text-foreground/90"
                    >
                      <strong className="text-sky-400">Pista {hIdx + 1}:</strong> {hint}
                    </div>
                  ))}
                </div>
              ) : null}

              {reviewMode && res ? (
                <div className="mt-3 rounded-lg border border-border bg-muted/40 p-3 text-xs leading-5 text-foreground/90">
                  <strong>Explicación:</strong> {q.explanation}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {!reviewMode ? (
        <div className="flex justify-end">
          <Button type="button" size="lg" onClick={handleSubmit} disabled={submitting}>
            {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Corregir evaluación
          </Button>
        </div>
      ) : null}

      {/* History */}
      {attempts.length > 0 ? (
        <div className="border-t border-border/60 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Historial de intentos ({attempts.length})
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {attempts.slice(0, 8).map((att, idx) => (
              <div
                key={att.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background/60 px-2.5 py-1 text-xs"
              >
                <span className={att.passed ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>
                  {att.passed ? "✓" : "✗"}
                </span>
                <span className="font-mono font-semibold">{att.score}%</span>
                <span className="text-muted-foreground">
                  ({att.correctCount}/{att.totalQuestions}) {idx === 0 ? "· último" : ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { ArrowRight, Award, CheckCircle2, Clock, GitBranch } from "lucide-react";
import { db } from "@/lib/db";
import {
  assessment,
  assessmentAttempt,
  bootcampPhase,
  lesson,
  userLessonProgress,
} from "@/db/schema";
import { TechBadge } from "@/components/common/tech-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDuration, getBestScore } from "@/lib/curriculum-logic";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Bootcamp 2027 — Temario y Fases" };

export default async function BootcampPage() {
  const session = await requireUser();
  const phases = (await db.select().from(bootcampPhase)).sort((a, b) => a.number - b.number);
  const allLessons = await db.select().from(lesson);
  const allAssessments = await db.select().from(assessment);
  const progressRows = await db.select().from(userLessonProgress).where(eq(userLessonProgress.userId, session.user.id));
  const attempts = await db.select().from(assessmentAttempt).where(eq(assessmentAttempt.userId, session.user.id));

  const completedLessonIds = new Set(progressRows.filter((p) => p.status === "completed").map((p) => p.lessonId));

  const bestScoreByAssessment = new Map<string, number>();
  for (const a of allAssessments) {
    const scores = attempts.filter((att) => att.assessmentId === a.id).map((att) => att.score);
    if (scores.length > 0) bestScoreByAssessment.set(a.id, getBestScore(scores));
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            TobIA&apos;s Core Program (2027)
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Bootcamp Full-Stack &amp; Applied AI</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            5 fases, 24 semanas y lecciones autocontenidas con tiempos estimados, quizzes de intentos ilimitados y
            exámenes finales profesionales.
          </p>
        </div>
        <Button asChild>
          <Link href="/bootcamp/skill-tree">
            <GitBranch className="mr-1.5 h-4 w-4" />
            Ver Skill Tree interactivo
          </Link>
        </Button>
      </div>

      <div className="space-y-8">
        {phases.map((phase) => {
          const phaseLessons = allLessons
            .filter((l) => l.phaseId === phase.id)
            .sort((a, b) => a.week - b.week || a.orderIndex - b.orderIndex);
          const phaseExam = allAssessments.find((a) => a.phaseId === phase.id && a.kind === "phase_exam");
          const examBest = phaseExam ? bestScoreByAssessment.get(phaseExam.id) : undefined;
          const completedCount = phaseLessons.filter((l) => completedLessonIds.has(l.id)).length;

          return (
            <section key={phase.id} className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="grid lg:grid-cols-12">
                <div className="relative lg:col-span-4">
                  <Image
                    src={phase.posterUrl}
                    alt={phase.title}
                    width={640}
                    height={360}
                    className="h-full min-h-[180px] w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="font-mono text-xs font-bold text-sky-300">
                      FASE {phase.number} · SEMANAS {phase.weekStart}–{phase.weekEnd}
                    </span>
                    <div className="mt-1 flex items-center gap-3 text-xs text-slate-200">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {phase.estimatedHours} h
                      </span>
                      <span>
                        {completedCount}/{phaseLessons.length} completadas
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6 lg:col-span-8">
                  <h2 className="text-xl font-bold tracking-tight">{phase.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{phase.subtitle}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {phase.technologies.map((tech) => (
                      <TechBadge key={tech} name={tech} />
                    ))}
                  </div>

                  <div className="mt-5 divide-y divide-border/60 rounded-xl border border-border/70 bg-background/40">
                    {phaseLessons.map((item) => {
                      const done = completedLessonIds.has(item.id);
                      const quiz = allAssessments.find((a) => a.lessonId === item.id);
                      const quizBest = quiz ? bestScoreByAssessment.get(quiz.id) : undefined;
                      return (
                        <Link
                          key={item.id}
                          href={`/bootcamp/lessons/${item.slug}`}
                          className="flex flex-col justify-between gap-2 px-4 py-3 transition-colors hover:bg-secondary/40 sm:flex-row sm:items-center"
                        >
                          <div className="flex items-start gap-3">
                            <CheckCircle2
                              className={`mt-0.5 h-4 w-4 shrink-0 ${done ? "text-emerald-400" : "text-muted-foreground/50"}`}
                            />
                            <div>
                              <p className="text-sm font-semibold text-foreground">{item.title}</p>
                              <p className="text-xs text-muted-foreground">
                                Semana {item.week} · {formatDuration(item.estimatedMinutes)} · {item.difficulty}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 pl-7 sm:pl-0">
                            {quizBest !== undefined ? (
                              <Badge variant="outline" className="font-mono text-[11px] text-emerald-400 border-emerald-500/30">
                                Mejor quiz: {quizBest}%
                              </Badge>
                            ) : null}
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </Link>
                      );
                    })}

                    {phaseExam ? (
                      <Link
                        href={`/bootcamp/exams/${phaseExam.slug}`}
                        className="flex flex-col justify-between gap-2 bg-primary/5 px-4 py-3 transition-colors hover:bg-primary/10 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-3">
                          <Award className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                          <div>
                            <p className="text-sm font-semibold text-foreground">{phaseExam.title}</p>
                            <p className="text-xs text-muted-foreground">
                              Examen final profesional · {formatDuration(phaseExam.estimatedMinutes)} · Aprueba con{" "}
                              {phaseExam.passingScore}%
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 pl-7 sm:pl-0">
                          {examBest !== undefined ? (
                            <Badge className="font-mono text-[11px]">Mejor nota: {examBest}%</Badge>
                          ) : (
                            <Badge variant="outline" className="text-[11px]">
                              Desafiante
                            </Badge>
                          )}
                          <ArrowRight className="h-4 w-4 text-primary" />
                        </div>
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

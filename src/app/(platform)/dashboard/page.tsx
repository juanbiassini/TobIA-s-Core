import Link from "next/link";
import { eq } from "drizzle-orm";
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileText,
  Flame,
  FolderGit2,
  GitBranch,
  GraduationCap,
  NotebookPen,
  Rocket,
} from "lucide-react";
import { CopyPortfolioButton } from "@/components/common/copy-portfolio-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { db } from "@/lib/db";
import {
  assessment,
  assessmentAttempt,
  bootcampPhase,
  bootcampProject,
  curriculumUpdate,
  knowledgeNote,
  lesson,
  user,
  userLessonProgress,
  userProfile,
  userProject,
  userUpdateRead,
  venture,
} from "@/db/schema";
import { buildWeeklyStudyPlan, formatDuration } from "@/lib/curriculum-logic";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Panel General" };

export default async function DashboardPage() {
  const session = await requireUser();
  const userId = session.user.id;

  const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, userId)).limit(1);
  const phases = await db.select().from(bootcampPhase);
  const allLessons = await db.select().from(lesson);
  const allAssessments = await db.select().from(assessment);
  const catalogProjects = await db.select().from(bootcampProject);
  const progressRows = await db.select().from(userLessonProgress).where(eq(userLessonProgress.userId, userId));
  const projects = await db.select().from(userProject).where(eq(userProject.userId, userId));
  const ventures = await db.select().from(venture).where(eq(venture.userId, userId));
  const notes = await db.select({ id: knowledgeNote.id }).from(knowledgeNote).where(eq(knowledgeNote.userId, userId));
  const attempts = await db
    .select({ assessmentId: assessmentAttempt.assessmentId, score: assessmentAttempt.score, passed: assessmentAttempt.passed })
    .from(assessmentAttempt)
    .where(eq(assessmentAttempt.userId, userId));
  const updates = await db.select().from(curriculumUpdate);
  const readUpdates = await db.select().from(userUpdateRead).where(eq(userUpdateRead.userId, userId));

  const completedLessonIds = new Set(progressRows.filter((p) => p.status === "completed").map((p) => p.lessonId));
  const passedAssessmentIds = new Set(attempts.filter((a) => a.passed).map((a) => a.assessmentId));
  const projectStatusBySlug = new Map(projects.map((p) => [p.slug, p.status]));

  const plan = buildWeeklyStudyPlan({
    weeklyHours: profile?.weeklyHours ?? 12,
    phases,
    lessons: allLessons,
    assessments: allAssessments,
    projects: catalogProjects,
    completedLessonIds,
    passedAssessmentIds,
    projectStatusBySlug,
  });

  const currentWeek = plan.weeks.find((w) => w.weekNumber === plan.currentWeekNumber) ?? plan.weeks[0];
  const progressPct = allLessons.length > 0 ? Math.round((completedLessonIds.size / allLessons.length) * 100) : 0;

  const projCompleted = projects.filter((p) => p.status === "completed").length;
  const projInProgress = projects.filter((p) => p.status === "in_progress").length;
  const projPending = projects.filter((p) => p.status === "pending").length;

  const readIds = new Set(readUpdates.map((r) => r.updateId));
  const unreadUpdates = updates.filter((u) => !readIds.has(u.id));

  const bestScore = attempts.length > 0 ? Math.max(...attempts.map((a) => a.score)) : null;
  const [userRow] = await db.select({ username: user.username }).from(user).where(eq(user.id, userId)).limit(1);
  const username = userRow?.username ?? (session.user as { username?: string | null }).username;
  const streakCount = profile?.currentStreak ?? 1;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Panel General</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Bienvenido/a, {profile?.alias ?? session.user.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Objetivo: <strong className="text-foreground">{profile?.targetRole ?? "Full Stack"}</strong> · Plan activo:{" "}
            <strong className="font-mono text-foreground">{plan.weeklyHours} h/semana</strong> ({plan.totalWeeks} semanas
            estimadas)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {username ? (
            <>
              <CopyPortfolioButton username={username} label="Copiar URL pública" testId="dashboard-copy-portfolio" />
              <Button variant="outline" size="sm" asChild>
                <Link href={`/p/${username}`} target="_blank">
                  <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                  Portafolio
                </Link>
              </Button>
            </>
          ) : null}
          <Button size="sm" asChild>
            <Link href="/bootcamp/skill-tree">
              <GitBranch className="mr-1.5 h-3.5 w-3.5" />
              Skill Tree
            </Link>
          </Button>
        </div>
      </div>

      {/* Unread Delta Updates banner */}
      {unreadUpdates.length > 0 ? (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-sky-500/30 bg-sky-500/8 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Bell className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                {unreadUpdates.length} actualizaciones técnicas delta disponibles
              </p>
              <p className="text-xs text-muted-foreground">
                Revisá los cambios de Next.js 16, AI SDK v7, pgvector y Tailwind v4 sin repetir lecciones previas.
              </p>
            </div>
          </div>
          <Button size="sm" variant="outline" asChild className="shrink-0">
            <Link href="/bootcamp/docs?tab=updates">Ver cambios delta</Link>
          </Button>
        </div>
      ) : null}

      {/* Metrics row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Progreso del Programa</span>
            <GraduationCap className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums">{progressPct}%</p>
          <Progress value={progressPct} className="mt-3 h-2" />
          <p className="mt-2 text-xs text-muted-foreground">
            {completedLessonIds.size} de {allLessons.length} lecciones completadas
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/8 to-card p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Racha de Estudio</span>
            <Flame className="h-4 w-4 fill-amber-400 text-orange-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums text-foreground">
            {streakCount} {streakCount === 1 ? "día" : "días"}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Mejor marca histórica: <strong className="text-foreground">{profile?.longestStreak ?? streakCount} d</strong>
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Proyectos Prácticos</span>
            <FolderGit2 className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums">
            {projCompleted} / {projects.length || 6}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {projInProgress} en desarrollo · {projPending} pendientes
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Ventures &amp; Evaluaciones</span>
            <Rocket className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold tabular-nums">
            {ventures.length} <span className="text-sm font-normal text-muted-foreground">proyecto{ventures.length === 1 ? "" : "s"}</span>
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Mejor quiz: <strong className="text-foreground">{bestScore !== null ? `${bestScore}%` : "—"}</strong> ·{" "}
            {notes.length} notas
          </p>
        </div>
      </div>

      {/* Current Week Card + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="border-primary/35 bg-primary/10 font-mono text-[11px] text-sky-400">
                <CalendarRange className="mr-1 h-3 w-3" />
                Semana {currentWeek?.weekNumber ?? 1} de {plan.totalWeeks}
              </Badge>
              {currentWeek ? (
                <span className="text-xs text-muted-foreground">{currentWeek.phaseLabel}</span>
              ) : null}
            </div>
            <Link href="/bootcamp" className="text-xs font-medium text-sky-400 hover:underline">
              Ajustar plan ({plan.weeklyHours} h/sem)
            </Link>
          </div>

          <h2 className="mt-3 font-display text-xl font-bold tracking-tight">
            Tu semana actual de estudio
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Carga sugerida: {currentWeek ? formatDuration(currentWeek.plannedMinutes) : "—"} · Avance libre (podés
            adelantar semanas cuando quieras).
          </p>

          <div className="mt-4 space-y-2">
            {(currentWeek?.items ?? []).slice(0, 4).map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/50 px-3.5 py-2.5 text-sm transition-colors hover:border-primary/50 hover:bg-secondary/40"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {item.completed ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-muted-foreground/50" />
                  )}
                  <span className="truncate font-medium text-foreground">{item.title}</span>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                  {formatDuration(item.estimatedMinutes)}
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            {currentWeek?.items[0] ? (
              <Button asChild className="w-full sm:w-auto">
                <Link href={currentWeek.items.find((i) => !i.completed)?.href ?? currentWeek.items[0].href}>
                  Continuar semana actual
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            ) : null}
            <Button variant="outline" asChild className="w-full sm:w-auto">
              <Link href="/bootcamp">Ver todas las semanas</Link>
            </Button>
          </div>
        </div>

        <div className="min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-6 lg:col-span-5">
          <h2 className="font-display text-base font-semibold">Accesos rápidos</h2>
          <div className="mt-4 grid gap-2.5">
            {[
              { href: "/bootcamp/projects", label: "Fábrica de Proyectos & PRD", icon: FolderGit2 },
              { href: "/bootcamp/lab", label: "AI Code Reviewer (PRs)", icon: BookOpen },
              { href: "/bootcamp/cv", label: "CV ATS en 1 Página & Foto", icon: FileText },
              { href: "/ventures", label: "Venture Builder Adaptativo", icon: Rocket },
              { href: "/notes", label: "Cuaderno de Conocimiento", icon: NotebookPen },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-xl border border-border/70 bg-background/50 px-3.5 py-2.5 text-sm font-medium transition-colors hover:border-primary/50 hover:bg-secondary/50"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-primary" />
                    {item.label}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

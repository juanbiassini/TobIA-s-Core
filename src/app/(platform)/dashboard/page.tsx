import Link from "next/link";
import { eq } from "drizzle-orm";
import {
  ArrowRight,
  Bell,
  BookOpen,
  ExternalLink,
  FileText,
  FolderGit2,
  GitBranch,
  GraduationCap,
  NotebookPen,
  Rocket,
} from "lucide-react";
import { db } from "@/lib/db";
import {
  assessmentAttempt,
  bootcampPhase,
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
import { computeAdaptiveSchedule, formatDuration } from "@/lib/curriculum-logic";
import { requireUser } from "@/lib/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export const metadata = { title: "Command Center" };

export default async function DashboardPage() {
  const session = await requireUser();
  const userId = session.user.id;

  const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, userId)).limit(1);
  const phases = await db.select().from(bootcampPhase);
  const allLessons = await db.select().from(lesson);
  const progressRows = await db.select().from(userLessonProgress).where(eq(userLessonProgress.userId, userId));
  const projects = await db.select().from(userProject).where(eq(userProject.userId, userId));
  const ventures = await db.select().from(venture).where(eq(venture.userId, userId));
  const notes = await db.select({ id: knowledgeNote.id }).from(knowledgeNote).where(eq(knowledgeNote.userId, userId));
  const attempts = await db.select({ score: assessmentAttempt.score }).from(assessmentAttempt).where(eq(assessmentAttempt.userId, userId));
  const updates = await db.select().from(curriculumUpdate);
  const readUpdates = await db.select().from(userUpdateRead).where(eq(userUpdateRead.userId, userId));

  const completedLessonIds = new Set(progressRows.filter((p) => p.status === "completed").map((p) => p.lessonId));
  const sortedLessons = [...allLessons].sort((a, b) => a.week - b.week || a.orderIndex - b.orderIndex);
  const nextLesson = sortedLessons.find((l) => !completedLessonIds.has(l.id)) ?? sortedLessons[0];
  const progressPct = allLessons.length > 0 ? Math.round((completedLessonIds.size / allLessons.length) * 100) : 0;

  const projCompleted = projects.filter((p) => p.status === "completed").length;
  const projInProgress = projects.filter((p) => p.status === "in_progress").length;
  const projPending = projects.filter((p) => p.status === "pending").length;

  const readIds = new Set(readUpdates.map((r) => r.updateId));
  const unreadUpdates = updates.filter((u) => !readIds.has(u.id));

  const totalHours = phases.reduce((s, p) => s + p.estimatedHours, 0);
  const schedule = computeAdaptiveSchedule(totalHours, profile?.weeklyHours ?? 12);
  const bestScore = attempts.length > 0 ? Math.max(...attempts.map((a) => a.score)) : null;
  const [userRow] = await db.select({ username: user.username }).from(user).where(eq(user.id, userId)).limit(1);
  const username = userRow?.username ?? (session.user as { username?: string | null }).username;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Command Center</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            ¡Bienvenido/a de vuelta, {profile?.alias ?? session.user.name}!
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Rol objetivo: <strong className="text-foreground">{profile?.targetRole ?? "Full Stack"}</strong> · Ritmo:{" "}
            <strong className="text-foreground">{schedule.weeklyHours} h/semana</strong> ({schedule.totalWeeks} semanas
            estimadas)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {username ? (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/p/${username}`} target="_blank">
                <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                Portafolio público
              </Link>
            </Button>
          ) : null}
          <Button size="sm" asChild>
            <Link href="/bootcamp/skill-tree">
              <GitBranch className="mr-1.5 h-3.5 w-3.5" />
              Abrir Skill Tree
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
                Tenés {unreadUpdates.length} actualizaciones delta pendientes en el currículo
              </p>
              <p className="text-xs text-muted-foreground">
                Consumí solo lo nuevo de Next.js 16, AI SDK v7, pgvector y Tailwind v4 sin rehacer las lecciones.
              </p>
            </div>
          </div>
          <Button size="sm" variant="outline" asChild className="shrink-0">
            <Link href="/bootcamp/docs?tab=updates">Ver novedades</Link>
          </Button>
        </div>
      ) : null}

      {/* Metrics row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Progreso Bootcamp</span>
            <GraduationCap className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold">{progressPct}%</p>
          <Progress value={progressPct} className="mt-3 h-2" />
          <p className="mt-2 text-xs text-muted-foreground">
            {completedLessonIds.size} de {allLessons.length} lecciones completadas
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Proyectos (Día 0)</span>
            <FolderGit2 className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-bold">{projCompleted} / {projects.length || 6}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {projInProgress} en curso · {projPending} pendientes
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Emprendimientos Activos</span>
            <Rocket className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold">{ventures.length}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            {ventures.length === 0 ? "Listo para crear tu primera idea" : "Con auditoría de evidencias activa"}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Notas &amp; Mejor Nota Quiz</span>
            <NotebookPen className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold">{bestScore !== null ? `${bestScore}%` : "—"}</p>
          <p className="mt-2 text-xs text-muted-foreground">{notes.length} notas en tu Cuaderno</p>
        </div>
      </div>

      {/* Next Lesson + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-7">
          <Badge variant="outline" className="border-primary/30 bg-primary/10 text-sky-400">
            Siguiente lección recomendada
          </Badge>
          {nextLesson ? (
            <>
              <h2 className="mt-3 text-xl font-bold tracking-tight">{nextLesson.title}</h2>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{nextLesson.subtitle}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span>Semana {nextLesson.week}</span>
                <span>·</span>
                <span>{formatDuration(nextLesson.estimatedMinutes)}</span>
                <span>·</span>
                <span>{nextLesson.difficulty}</span>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild>
                  <Link href={`/bootcamp/lessons/${nextLesson.slug}`}>
                    Continuar estudiando
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/bootcamp">Ver todo el temario</Link>
                </Button>
              </div>
            </>
          ) : null}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-5">
          <h2 className="text-base font-semibold">Accesos rápidos</h2>
          <div className="mt-4 grid gap-2.5">
            {[
              { href: "/bootcamp/projects", label: "Fábrica de Proyectos & PRD", icon: FolderGit2 },
              { href: "/bootcamp/lab", label: "AI Code Reviewer (PRs)", icon: BookOpen },
              { href: "/bootcamp/cv", label: "Optimizador & PDF CV ATS (1 carilla)", icon: FileText },
              { href: "/ventures", label: "Estudio de Emprendimientos", icon: Rocket },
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

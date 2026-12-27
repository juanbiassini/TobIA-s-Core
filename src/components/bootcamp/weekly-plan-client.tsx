"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  Circle,
  Clock,
  FolderGit2,
  GitBranch,
  Layers,
  Loader2,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { TechBadge } from "@/components/common/tech-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import {
  buildWeeklyStudyPlan,
  formatDuration,
  type PlanAssessmentInput,
  type PlanLessonInput,
  type PlanPhaseInput,
  type PlanProjectInput,
  type StudyPlanItem,
} from "@/lib/curriculum-logic";
import { cn } from "@/lib/utils";

interface WeeklyPlanClientProps {
  initialWeeklyHours: number;
  phases: PlanPhaseInput[];
  lessons: PlanLessonInput[];
  assessments: PlanAssessmentInput[];
  projects: PlanProjectInput[];
  completedLessonIds: string[];
  passedAssessmentIds: string[];
  bestScoreEntries: Array<[string, number]>;
  projectStatusEntries: Array<[string, string]>;
  phasesNode: React.ReactNode;
}

const PRESET_HOURS = [6, 12, 20, 30];

export function WeeklyPlanClient({
  initialWeeklyHours,
  phases,
  lessons,
  assessments,
  projects,
  completedLessonIds,
  passedAssessmentIds,
  bestScoreEntries,
  projectStatusEntries,
  phasesNode,
}: WeeklyPlanClientProps) {
  const router = useRouter();
  const [view, setView] = React.useState<"weekly" | "phases">("weekly");
  const [weeklyHours, setWeeklyHours] = React.useState(initialWeeklyHours);
  const [draftHours, setDraftHours] = React.useState(initialWeeklyHours);
  const [saving, setSaving] = React.useState(false);
  const [adjustOpen, setAdjustOpen] = React.useState(false);
  const [filter, setFilter] = React.useState<"all" | "current" | "pending" | "completed">("all");
  const [selectedWeek, setSelectedWeek] = React.useState<number | null>(null);

  const plan = React.useMemo(
    () =>
      buildWeeklyStudyPlan({
        weeklyHours,
        phases,
        lessons,
        assessments,
        projects,
        completedLessonIds: new Set(completedLessonIds),
        passedAssessmentIds: new Set(passedAssessmentIds),
        bestScoreByAssessment: new Map(bestScoreEntries),
        projectStatusBySlug: new Map(projectStatusEntries),
      }),
    [
      weeklyHours,
      phases,
      lessons,
      assessments,
      projects,
      completedLessonIds,
      passedAssessmentIds,
      bestScoreEntries,
      projectStatusEntries,
    ],
  );

  const currentWeek =
    plan.weeks.find((w) => w.weekNumber === plan.currentWeekNumber) ?? plan.weeks[0];

  const filteredWeeks = React.useMemo(() => {
    if (selectedWeek !== null) {
      return plan.weeks.filter((w) => w.weekNumber === selectedWeek);
    }
    if (filter === "current") return plan.weeks.filter((w) => w.status === "current");
    if (filter === "pending") return plan.weeks.filter((w) => w.status !== "completed");
    if (filter === "completed") return plan.weeks.filter((w) => w.status === "completed");
    return plan.weeks;
  }, [plan.weeks, filter, selectedWeek]);

  const handleSavePlan = async (hoursToSave: number) => {
    const clean = Math.max(4, Math.min(40, Math.round(hoursToSave)));
    setSaving(true);
    try {
      const res = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weeklyHours: clean }),
      });
      if (!res.ok) throw new Error("No se pudo actualizar el plan semanal.");
      setWeeklyHours(clean);
      setDraftHours(clean);
      setSelectedWeek(null);
      setAdjustOpen(false);
      toast.success(`Plan recalculado a ${clean} h/semana.`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error guardando plan semanal.");
    } finally {
      setSaving(false);
    }
  };

  const renderItemIcon = (item: StudyPlanItem) => {
    if (item.completed) return <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />;
    if (item.kind === "exam") return <Award className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />;
    if (item.kind === "project_sprint") return <FolderGit2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />;
    return <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50" />;
  };

  const renderKindBadge = (item: StudyPlanItem) => {
    if (item.kind === "exam") {
      return (
        <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-[10px] text-amber-400">
          Examen
        </Badge>
      );
    }
    if (item.kind === "project_sprint") {
      return (
        <Badge variant="outline" className="border-sky-500/40 bg-sky-500/10 text-[10px] text-sky-400">
          Proyecto
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="border-border bg-muted/40 text-[10px] text-muted-foreground">
        Lección
      </Badge>
    );
  };

  const finishLabel = new Date(plan.estimatedFinishDate).toLocaleDateString("es-UY", {
    month: "short",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            TobIA&apos;s Core · Currículo 2027
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Plan Semanal y Temario Técnico
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Compromiso actual:{" "}
            <strong className="font-mono text-foreground" data-testid="active-weekly-hours">
              {weeklyHours} h/sem
            </strong>{" "}
            · <strong className="text-foreground" data-testid="total-plan-weeks">{plan.totalWeeks} semanas</strong>{" "}
            estimadas ({plan.totalHours} h totales). Podés avanzar a tu ritmo y completar varias semanas seguidas:
            ningún módulo futuro está bloqueado.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Popover open={adjustOpen} onOpenChange={(o) => { setAdjustOpen(o); if (o) setDraftHours(weeklyHours); }}>
            <PopoverTrigger asChild>
              <Button variant="outline" data-testid="weekly-plan-adjust-trigger">
                <SlidersHorizontal className="mr-1.5 h-4 w-4 text-sky-400" />
                Ajustar Plan ({weeklyHours} h/sem)
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 rounded-xl border border-border bg-popover p-4 shadow-xl">
              <p className="font-display text-sm font-bold text-foreground">Ajustar Plan Semanal</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Modificar tus horas recalcula en vivo la distribución de lecciones, sprints de proyectos y exámenes.
              </p>

              <div className="mt-3 grid grid-cols-4 gap-1.5">
                {PRESET_HOURS.map((h) => (
                  <button
                    key={h}
                    type="button"
                    data-testid={`adjust-preset-${h}`}
                    onClick={() => setDraftHours(h)}
                    className={cn(
                      "rounded-lg border py-1.5 font-mono text-xs font-semibold transition-colors",
                      draftHours === h
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-background/50 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {h} h
                  </button>
                ))}
              </div>

              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Horas por semana</span>
                  <span className="font-mono font-bold text-primary">{draftHours} h/sem</span>
                </div>
                <Slider
                  min={4}
                  max={40}
                  step={1}
                  value={[draftHours]}
                  onValueChange={(v) => setDraftHours(v[0] ?? 12)}
                />
                <p className="mt-2 text-[11px] text-muted-foreground">
                  Duración estimada:{" "}
                  <strong className="text-foreground">
                    ~{Math.max(1, Math.ceil(plan.totalHours / Math.max(4, draftHours)))} semanas
                  </strong>
                </p>
              </div>

              <Button
                type="button"
                size="sm"
                className="mt-4 w-full"
                disabled={saving}
                data-testid="weekly-plan-save-button"
                onClick={() => handleSavePlan(draftHours)}
              >
                {saving ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : null}
                Recalcular todo el plan
              </Button>
            </PopoverContent>
          </Popover>

          <Button asChild>
            <Link href="/bootcamp/skill-tree">
              <GitBranch className="mr-1.5 h-4 w-4" />
              Skill Tree
            </Link>
          </Button>
        </div>
      </div>

      {/* View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3">
        <div className="inline-flex rounded-xl border border-border bg-card p-1">
          <button
            type="button"
            onClick={() => setView("weekly")}
            data-testid="tab-weekly-plan"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors",
              view === "weekly" ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <CalendarRange className="h-3.5 w-3.5" />
            Mi Plan por Semanas
          </button>
          <button
            type="button"
            onClick={() => setView("phases")}
            data-testid="tab-phases-view"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors",
              view === "phases" ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            Estructura por Fases
          </button>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-sky-400" />
            {plan.completedItemsCount}/{plan.totalItemsCount} actividades
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            Meta: <span className="capitalize text-foreground">{finishLabel}</span>
          </span>
        </div>
      </div>

      {view === "weekly" ? (
        <div className="space-y-6">
          {/* Active Week Commitment Banner */}
          {currentWeek ? (
            <div className="rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/12 via-sky-500/8 to-card p-5">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="bg-primary text-primary-foreground font-mono text-[11px]">
                      Semana {currentWeek.weekNumber} de {plan.totalWeeks}
                    </Badge>
                    <Badge variant="outline" className="border-sky-500/30 text-[11px] text-sky-400">
                      {currentWeek.phaseLabel}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Carga sugerida: {formatDuration(currentWeek.plannedMinutes)}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-lg font-bold text-foreground">
                    Objetivo semanal en curso — avance libre a tu propio ritmo
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Esta división organiza tu compromiso semanal. Si completás todo antes, podés pasar directamente a la
                    semana siguiente sin restricciones.
                  </p>
                </div>
                <div className="w-full shrink-0 md:w-52">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Progreso semanal</span>
                    <span className="font-mono font-bold text-foreground">{currentWeek.progressPct}%</span>
                  </div>
                  <Progress value={currentWeek.progressPct} className="h-2" />
                </div>
              </div>
            </div>
          ) : null}

          {/* Horizontal Week Selector Strip + Filter */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: `Todas (${plan.totalWeeks})` },
                  { id: "current", label: "Semana actual" },
                  { id: "pending", label: "Pendientes" },
                  { id: "completed", label: "Completadas" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => { setFilter(f.id as typeof filter); setSelectedWeek(null); }}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      filter === f.id && selectedWeek === null
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              {selectedWeek !== null ? (
                <button
                  type="button"
                  onClick={() => setSelectedWeek(null)}
                  className="text-xs font-medium text-sky-400 hover:underline"
                >
                  Mostrar todas las semanas
                </button>
              ) : null}
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {plan.weeks.map((w) => {
                const isSelected = selectedWeek === w.weekNumber;
                return (
                  <button
                    key={w.weekNumber}
                    type="button"
                    onClick={() => setSelectedWeek(isSelected ? null : w.weekNumber)}
                    className={cn(
                      "shrink-0 rounded-lg border px-2.5 py-1.5 text-left transition-colors",
                      isSelected
                        ? "border-primary bg-primary/20 text-foreground"
                        : w.status === "completed"
                          ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-400"
                          : w.status === "current"
                            ? "border-sky-500/45 bg-sky-500/10 text-sky-400"
                            : "border-border bg-card text-muted-foreground hover:border-primary/40",
                    )}
                  >
                    <span className="block font-mono text-[11px] font-bold">S{w.weekNumber}</span>
                    <span className="block text-[10px] opacity-80">{w.progressPct}%</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Weekly Cards */}
          <div className="space-y-4" data-testid="weekly-plan-list">
            {filteredWeeks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-sm text-muted-foreground">
                No hay semanas que coincidan con este filtro.
              </div>
            ) : (
              filteredWeeks.map((week) => (
                <section
                  key={week.weekNumber}
                  data-testid={`study-week-card-${week.weekNumber}`}
                  className={cn(
                    "overflow-hidden rounded-2xl border bg-card transition-colors",
                    week.status === "current"
                      ? "border-primary/50 shadow-sm shadow-primary/10"
                      : week.status === "completed"
                        ? "border-emerald-500/35"
                        : "border-border",
                  )}
                >
                  <div className="flex flex-col justify-between gap-3 border-b border-border/60 bg-muted/25 px-5 py-3.5 sm:flex-row sm:items-center">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-foreground">
                        Semana {week.weekNumber}
                      </span>
                      <Badge variant="outline" className="text-[10px]">
                        {week.phaseLabel}
                      </Badge>
                      {week.status === "current" ? (
                        <Badge className="bg-sky-500/20 text-[10px] text-sky-400 border border-sky-500/35">
                          En curso
                        </Badge>
                      ) : week.status === "completed" ? (
                        <Badge className="bg-emerald-500/20 text-[10px] text-emerald-400 border border-emerald-500/35">
                          Completada
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-[10px] text-muted-foreground">
                          Disponible (avance libre)
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDuration(week.plannedMinutes)}
                      </span>
                      <span className="font-mono font-semibold text-foreground">{week.progressPct}%</span>
                    </div>
                  </div>

                  <div className="divide-y divide-border/50">
                    {week.items.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        className="flex flex-col justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-secondary/35 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          {renderItemIcon(item)}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              {renderKindBadge(item)}
                              <p className="text-sm font-semibold text-foreground">{item.title}</p>
                            </div>
                            <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{item.subtitle}</p>
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[11px] text-muted-foreground">
                                {formatDuration(item.estimatedMinutes)}
                              </span>
                              {item.metaLabel ? (
                                <span className="text-[11px] text-muted-foreground">· {item.metaLabel}</span>
                              ) : null}
                              {item.technologies.slice(0, 3).map((t) => (
                                <TechBadge key={t} name={t} className="px-1.5 py-0 text-[10px]" />
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 pl-7 sm:pl-0">
                          {item.quizBestScore !== undefined ? (
                            <Badge
                              variant="outline"
                              className="border-emerald-500/35 font-mono text-[10px] text-emerald-400"
                            >
                              Mejor nota: {item.quizBestScore}%
                            </Badge>
                          ) : null}
                          <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              ))
            )}
          </div>
        </div>
      ) : (
        phasesNode
      )}
    </div>
  );
}

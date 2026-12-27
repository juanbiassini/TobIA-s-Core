export interface SkillNodeInput {
  id: string;
  prerequisites: string[];
}

export type SkillNodeStatus = "completed" | "unlocked" | "locked";

/**
 * Computes DAG unlock state for every skill tree node based on completed node IDs.
 * A node with no prerequisites is unlocked by default.
 */
export function computeSkillNodeStatuses(
  nodes: SkillNodeInput[],
  completedNodeIds: Set<string>,
): Map<string, SkillNodeStatus> {
  const map = new Map<string, SkillNodeStatus>();
  for (const node of nodes) {
    if (completedNodeIds.has(node.id)) {
      map.set(node.id, "completed");
      continue;
    }
    const allMet = node.prerequisites.every((prereqId) => completedNodeIds.has(prereqId));
    map.set(node.id, allMet ? "unlocked" : "locked");
  }
  return map;
}

/**
 * Returns the highest score ever achieved across unlimited attempts.
 */
export function getBestScore(scores: number[]): number {
  if (scores.length === 0) return 0;
  return Math.max(...scores);
}

/**
 * Calculates realistic bootcamp pacing calendar given user's weekly hours.
 */
export function computeAdaptiveSchedule(totalEstimatedHours: number, weeklyHours: number, referenceDate?: Date) {
  const safeHours = Math.max(2, Math.min(60, Math.round(weeklyHours || 12)));
  const totalWeeks = Math.max(1, Math.ceil(totalEstimatedHours / safeHours));
  const finishDate = referenceDate ? new Date(referenceDate.getTime()) : new Date();
  finishDate.setDate(finishDate.getDate() + totalWeeks * 7);
  return {
    weeklyHours: safeHours,
    totalEstimatedHours,
    totalWeeks,
    estimatedFinishDate: finishDate.toISOString(),
  };
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

// =========================================================================
// Dynamic Weekly Study Plan Engine (Self-Paced, Recalculates Live)
// =========================================================================

export interface PlanPhaseInput {
  id: string;
  number: number;
  title: string;
  estimatedHours: number;
}

export interface PlanLessonInput {
  id: string;
  slug: string;
  phaseId: string;
  orderIndex: number;
  week: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  difficulty: string;
  technologies: string[];
}

export interface PlanAssessmentInput {
  id: string;
  slug: string;
  phaseId: string;
  lessonId: string | null;
  kind: string; // "mini_quiz" | "phase_exam"
  title: string;
  estimatedMinutes: number;
  passingScore: number;
}

export interface PlanProjectInput {
  slug: string;
  phaseId: string;
  phaseNumber: number;
  orderIndex: number;
  title: string;
  tagline: string;
  estimatedHours: number;
  stack: string[];
}

export type StudyPlanItemKind = "lesson" | "project_sprint" | "exam";

export interface StudyPlanItem {
  id: string;
  kind: StudyPlanItemKind;
  phaseNumber: number;
  phaseTitle: string;
  title: string;
  subtitle: string;
  href: string;
  estimatedMinutes: number;
  technologies: string[];
  completed: boolean;
  metaLabel?: string;
  quizBestScore?: number;
  quizPassed?: boolean;
}

export interface StudyWeekPlan {
  weekNumber: number;
  phaseNumbers: number[];
  phaseLabel: string;
  items: StudyPlanItem[];
  plannedMinutes: number;
  completedMinutes: number;
  progressPct: number;
  status: "completed" | "current" | "upcoming";
}

export interface WeeklyStudyPlanResult {
  weeklyHours: number;
  totalMinutes: number;
  totalHours: number;
  totalWeeks: number;
  currentWeekNumber: number;
  completedItemsCount: number;
  totalItemsCount: number;
  overallProgressPct: number;
  estimatedFinishDate: string;
  weeks: StudyWeekPlan[];
}

export function buildWeeklyStudyPlan(input: {
  weeklyHours: number;
  phases: PlanPhaseInput[];
  lessons: PlanLessonInput[];
  assessments: PlanAssessmentInput[];
  projects: PlanProjectInput[];
  completedLessonIds: Set<string>;
  passedAssessmentIds: Set<string>;
  bestScoreByAssessment?: Map<string, number>;
  projectStatusBySlug: Map<string, string>;
  referenceDate?: Date;
}): WeeklyStudyPlanResult {
  const safeHours = Math.max(4, Math.min(40, Math.round(input.weeklyHours || 12)));
  const targetMinutesPerWeek = safeHours * 60;
  const maxWeekMinutes = Math.round(targetMinutesPerWeek * 1.18);
  const sprintCapHours = Math.max(4, Math.round(safeHours * 0.75));

  const orderedPhases = [...input.phases].sort((a, b) => a.number - b.number);
  const linearItems: StudyPlanItem[] = [];

  for (const phase of orderedPhases) {
    const phaseLessons = input.lessons
      .filter((l) => l.phaseId === phase.id)
      .sort((a, b) => a.week - b.week || a.orderIndex - b.orderIndex);

    for (const les of phaseLessons) {
      const quiz = input.assessments.find((a) => a.lessonId === les.id && a.kind === "mini_quiz");
      const quizScore = quiz ? input.bestScoreByAssessment?.get(quiz.id) : undefined;
      const quizPassed = quiz ? input.passedAssessmentIds.has(quiz.id) : undefined;
      const totalLessonMin = les.estimatedMinutes + (quiz ? quiz.estimatedMinutes : 0);

      linearItems.push({
        id: `lesson-${les.id}`,
        kind: "lesson",
        phaseNumber: phase.number,
        phaseTitle: phase.title,
        title: les.title,
        subtitle: les.subtitle,
        href: `/bootcamp/lessons/${les.slug}`,
        estimatedMinutes: totalLessonMin,
        technologies: les.technologies,
        completed: input.completedLessonIds.has(les.id),
        metaLabel: quiz ? `${les.difficulty} · incluye evaluación` : les.difficulty,
        quizBestScore: quizScore,
        quizPassed,
      });
    }

    // Phase projects split cleanly into realistic weekly sprints when larger than the user's weekly budget
    const phaseProjects = input.projects
      .filter((p) => p.phaseId === phase.id)
      .sort((a, b) => a.orderIndex - b.orderIndex);

    for (const proj of phaseProjects) {
      const projStatus = input.projectStatusBySlug.get(proj.slug) ?? "pending";
      const isDone = projStatus === "completed";
      const sprintCount = proj.estimatedHours > safeHours ? Math.max(2, Math.ceil(proj.estimatedHours / sprintCapHours)) : 1;
      const baseSprintMin = Math.round((proj.estimatedHours * 60) / sprintCount);
      const sprintLabels = [
        "Especificación PRD y Arquitectura",
        "Implementación del Núcleo",
        "Integración, Seguridad y Pruebas",
        "Despliegue y Documentación",
        "Revisión Técnica y Portafolio",
      ];

      for (let i = 0; i < sprintCount; i++) {
        const sprintLabel = sprintCount === 1 ? "Proyecto Completo" : `Sprint ${i + 1}/${sprintCount}: ${sprintLabels[i] ?? "Iteración"}`;
        linearItems.push({
          id: `proj-${proj.slug}-s${i + 1}`,
          kind: "project_sprint",
          phaseNumber: phase.number,
          phaseTitle: phase.title,
          title: sprintCount === 1 ? proj.title : `${proj.title} — ${sprintLabel}`,
          subtitle: proj.tagline,
          href: `/bootcamp/projects/${proj.slug}`,
          estimatedMinutes: baseSprintMin,
          technologies: proj.stack.slice(0, 4),
          completed: isDone,
          metaLabel: sprintCount === 1 ? "Proyecto aplicado" : sprintLabel,
        });
      }
    }

    const phaseExam = input.assessments.find((a) => a.phaseId === phase.id && a.kind === "phase_exam");
    if (phaseExam) {
      const examScore = input.bestScoreByAssessment?.get(phaseExam.id);
      linearItems.push({
        id: `exam-${phaseExam.id}`,
        kind: "exam",
        phaseNumber: phase.number,
        phaseTitle: phase.title,
        title: phaseExam.title,
        subtitle: `Evaluación integradora de Fase ${phase.number} · Aprobación mínima ${phaseExam.passingScore}%`,
        href: `/bootcamp/exams/${phaseExam.slug}`,
        estimatedMinutes: phaseExam.estimatedMinutes,
        technologies: [],
        completed: input.passedAssessmentIds.has(phaseExam.id),
        metaLabel: "Examen final de fase",
        quizBestScore: examScore,
        quizPassed: input.passedAssessmentIds.has(phaseExam.id),
      });
    }
  }

  // Greedy bin-packing into consecutive weeks (never locks upcoming weeks; users may progress at their own pace)
  const rawWeeks: StudyPlanItem[][] = [];
  let bucket: StudyPlanItem[] = [];
  let bucketMinutes = 0;

  for (const item of linearItems) {
    if (bucket.length > 0 && bucketMinutes + item.estimatedMinutes > maxWeekMinutes) {
      rawWeeks.push(bucket);
      bucket = [];
      bucketMinutes = 0;
    }
    bucket.push(item);
    bucketMinutes += item.estimatedMinutes;
  }
  if (bucket.length > 0) {
    rawWeeks.push(bucket);
  }

  let currentWeekAssigned = false;
  const weeks: StudyWeekPlan[] = rawWeeks.map((items, idx) => {
    const plannedMinutes = items.reduce((s, it) => s + it.estimatedMinutes, 0);
    const completedMinutes = items.reduce((s, it) => s + (it.completed ? it.estimatedMinutes : 0), 0);
    const completedCount = items.filter((it) => it.completed).length;
    const progressPct = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;
    const phaseNums = Array.from(new Set(items.map((it) => it.phaseNumber))).sort((a, b) => a - b);
    const phaseLabel =
      phaseNums.length === 1
        ? `Fase ${phaseNums[0]}`
        : `Fases ${phaseNums[0]}–${phaseNums[phaseNums.length - 1]}`;

    let status: StudyWeekPlan["status"] = "upcoming";
    if (progressPct === 100 && items.length > 0) {
      status = "completed";
    } else if (!currentWeekAssigned) {
      status = "current";
      currentWeekAssigned = true;
    }

    return {
      weekNumber: idx + 1,
      phaseNumbers: phaseNums,
      phaseLabel,
      items,
      plannedMinutes,
      completedMinutes,
      progressPct,
      status,
    };
  });

  const currentWeekNumber =
    weeks.find((w) => w.status === "current")?.weekNumber ?? Math.max(1, weeks.length);
  const totalMinutes = linearItems.reduce((s, it) => s + it.estimatedMinutes, 0);
  const completedItemsCount = linearItems.filter((it) => it.completed).length;
  const totalItemsCount = linearItems.length;
  const overallProgressPct = totalItemsCount > 0 ? Math.round((completedItemsCount / totalItemsCount) * 100) : 0;

  const finishDate = input.referenceDate ? new Date(input.referenceDate.getTime()) : new Date();
  finishDate.setDate(finishDate.getDate() + Math.max(1, weeks.length) * 7);

  return {
    weeklyHours: safeHours,
    totalMinutes,
    totalHours: Math.round(totalMinutes / 60),
    totalWeeks: weeks.length,
    currentWeekNumber,
    completedItemsCount,
    totalItemsCount,
    overallProgressPct,
    estimatedFinishDate: finishDate.toISOString(),
    weeks,
  };
}

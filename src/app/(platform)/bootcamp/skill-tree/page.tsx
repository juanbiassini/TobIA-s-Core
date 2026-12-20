import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  assessment,
  assessmentAttempt,
  lesson,
  skillNode,
  userLessonProgress,
} from "@/db/schema";
import { SkillTreeClient, type SkillTreeNodeDTO } from "@/components/bootcamp/skill-tree-client";
import { computeSkillNodeStatuses } from "@/lib/curriculum-logic";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Mapa de Dependencias — Skill Tree" };

export default async function SkillTreePage() {
  const session = await requireUser();
  const nodes = await db.select().from(skillNode);
  const allLessons = await db.select({ id: lesson.id, skillNodeId: lesson.skillNodeId }).from(lesson);
  const allAssessments = await db
    .select({ id: assessment.id, skillNodeId: assessment.skillNodeId, kind: assessment.kind })
    .from(assessment);
  const progressRows = await db.select().from(userLessonProgress).where(eq(userLessonProgress.userId, session.user.id));
  const attempts = await db.select().from(assessmentAttempt).where(eq(assessmentAttempt.userId, session.user.id));

  const completedLessonIds = new Set(progressRows.filter((p) => p.status === "completed").map((p) => p.lessonId));
  const passedAssessmentIds = new Set(attempts.filter((a) => a.passed).map((a) => a.assessmentId));

  const completedNodeIds = new Set<string>();
  for (const l of allLessons) {
    if (l.skillNodeId && completedLessonIds.has(l.id)) completedNodeIds.add(l.skillNodeId);
  }
  for (const a of allAssessments) {
    if (a.skillNodeId && passedAssessmentIds.has(a.id)) completedNodeIds.add(a.skillNodeId);
  }

  const statuses = computeSkillNodeStatuses(nodes, completedNodeIds);
  const dto: SkillTreeNodeDTO[] = nodes.map((n) => ({
    ...n,
    status: statuses.get(n.id) ?? "locked",
  }));

  const completedCount = dto.filter((n) => n.status === "completed").length;
  const unlockedCount = dto.filter((n) => n.status === "unlocked").length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Mapa de Dependencias</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Skill Tree Interactivo</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Completá lecciones y aprobá evaluaciones para desbloquear automáticamente los siguientes nodos. Actualmente:{" "}
          <strong className="text-emerald-400">{completedCount} completados</strong> ·{" "}
          <strong className="text-sky-400">{unlockedCount} desbloqueados</strong> · {dto.length} nodos totales.
        </p>
      </div>

      <SkillTreeClient nodes={dto} />
    </div>
  );
}

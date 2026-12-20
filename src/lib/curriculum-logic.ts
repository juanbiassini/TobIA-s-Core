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

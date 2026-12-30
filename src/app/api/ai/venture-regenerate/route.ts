import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { venture, ventureModule } from "@/db/schema";
import { generateAdaptiveVenturePlan, ventureInputSchema } from "@/lib/ai/venture-planner";
import { requireApiUser } from "@/lib/session";

export const maxDuration = 60;

const regenerateSchema = ventureInputSchema.extend({
  ventureId: z.string().min(1),
});

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = regenerateSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return Response.json({ error: "Revisá los campos antes de regenerar el plan." }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(venture)
    .where(and(eq(venture.id, parsed.data.ventureId), eq(venture.userId, session.user.id)))
    .limit(1);

  if (!existing) {
    return Response.json({ error: "Emprendimiento no encontrado" }, { status: 404 });
  }

  const plan = await generateAdaptiveVenturePlan(session.user.id, parsed.data);

  // Replace existing modules (cascade deletes old evidences tied to those modules)
  await db.delete(ventureModule).where(eq(ventureModule.ventureId, existing.id));

  const [updated] = await db
    .update(venture)
    .set({
      name: parsed.data.name,
      tagline: plan.tagline,
      ideaSummary: parsed.data.ideaSummary,
      targetMarket: parsed.data.targetMarket,
      founderSkills: parsed.data.founderSkills,
      capitalAvailable: parsed.data.capitalAvailable,
      weeklyHours: parsed.data.weeklyHours,
      archetype: plan.archetype,
      intakeAnswers: parsed.data.intakeAnswers,
      canvasLabels: plan.canvasLabels,
      customMetrics: plan.customMetrics,
      selectedTrack: "bootstrap_zero",
      estimatedMonthsToLaunch: plan.estimatedMonthsToLaunch,
      status: "active",
      scenarios: plan.scenarios,
      leanCanvas: plan.leanCanvas,
    })
    .where(eq(venture.id, existing.id))
    .returning();

  const modules = await db
    .insert(ventureModule)
    .values(
      plan.modules.map((m, idx) => ({
        id: nanoid(),
        ventureId: existing.id,
        orderIndex: idx + 1,
        cycleNumber: 1,
        isEvolutionCycle: false,
        title: m.title,
        objective: m.objective,
        estimatedHours: m.estimatedHours,
        status: idx === 0 ? "in_progress" : "pending",
        deliverablePrompt: m.deliverablePrompt,
        actionSteps: m.steps.map((label, sIdx) => ({
          id: `${idx + 1}-${sIdx + 1}`,
          label,
          done: false,
        })),
      })),
    )
    .returning();

  return Response.json({ venture: updated, modules, evidences: [] });
}

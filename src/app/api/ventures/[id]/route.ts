import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { venture, ventureModule } from "@/db/schema";
import { getArchetypeBlueprint } from "@/lib/venture-archetypes";
import { requireApiUser } from "@/lib/session";

const patchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("select_track"),
    selectedTrack: z.enum(["bootstrap_zero", "low_capital", "accelerated"]),
  }),
  z.object({
    action: z.literal("update_metrics"),
    metrics: z.object({
      interviewsDone: z.number().min(0),
      leadsCollected: z.number().min(0),
      payingCustomers: z.number().min(0),
      monthlyRevenueUsd: z.number().min(0),
      monthlyCostsUsd: z.number().min(0),
    }),
  }),
  z.object({
    action: z.literal("update_custom_metrics"),
    customMetrics: z
      .array(
        z.object({
          key: z.string().min(1).max(60),
          label: z.string().min(1).max(100),
          unit: z.string().max(30).optional(),
          value: z.number().min(0),
        }),
      )
      .max(12),
  }),
  z.object({
    action: z.literal("toggle_step"),
    moduleId: z.string().min(1),
    stepId: z.string().min(1),
    done: z.boolean(),
  }),
  z.object({
    action: z.literal("launch_evolution_cycle"),
  }),
]);

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Acción inválida" }, { status: 400 });

  const [v] = await db
    .select()
    .from(venture)
    .where(and(eq(venture.id, id), eq(venture.userId, session.user.id)))
    .limit(1);
  if (!v) return Response.json({ error: "Emprendimiento no encontrado" }, { status: 404 });

  if (parsed.data.action === "select_track") {
    const [updated] = await db
      .update(venture)
      .set({ selectedTrack: parsed.data.selectedTrack })
      .where(eq(venture.id, v.id))
      .returning();
    return Response.json({ venture: updated });
  }

  if (parsed.data.action === "update_metrics") {
    const [updated] = await db
      .update(venture)
      .set({ metrics: parsed.data.metrics })
      .where(eq(venture.id, v.id))
      .returning();
    return Response.json({ venture: updated });
  }

  if (parsed.data.action === "update_custom_metrics") {
    const [updated] = await db
      .update(venture)
      .set({ customMetrics: parsed.data.customMetrics })
      .where(eq(venture.id, v.id))
      .returning();
    return Response.json({ venture: updated });
  }

  if (parsed.data.action === "toggle_step") {
    const [mod] = await db
      .select()
      .from(ventureModule)
      .where(and(eq(ventureModule.id, parsed.data.moduleId), eq(ventureModule.ventureId, v.id)))
      .limit(1);
    if (!mod) return Response.json({ error: "Módulo no encontrado" }, { status: 404 });

    const { stepId, done } = parsed.data;
    const nextSteps = mod.actionSteps.map((s) => (s.id === stepId ? { ...s, done } : s));
    const allDone = nextSteps.length > 0 && nextSteps.every((s) => s.done);
    const anyDone = nextSteps.some((s) => s.done);

    const [updatedMod] = await db
      .update(ventureModule)
      .set({
        actionSteps: nextSteps,
        status: allDone ? "completed" : anyDone ? "in_progress" : mod.status,
      })
      .where(eq(ventureModule.id, mod.id))
      .returning();

    return Response.json({ module: updatedMod });
  }

  // Launch archetype-specific Perpetual Evolution Cycle
  const bp = getArchetypeBlueprint(v.archetype);
  const existingMods = await db.select().from(ventureModule).where(eq(ventureModule.ventureId, v.id));
  const maxCycle = existingMods.reduce((m, item) => Math.max(m, item.cycleNumber), 1);
  const maxOrder = existingMods.reduce((m, item) => Math.max(m, item.orderIndex), 0);
  const nextCycle = maxCycle + 1;

  const [createdMod] = await db
    .insert(ventureModule)
    .values({
      id: nanoid(),
      ventureId: v.id,
      orderIndex: maxOrder + 1,
      cycleNumber: nextCycle,
      isEvolutionCycle: true,
      title: `Evolución Continua (${bp.shortLabel}) — Ciclo #${nextCycle}`,
      objective: bp.evolutionObjective,
      estimatedHours: 6,
      status: "in_progress",
      deliverablePrompt: bp.evolutionDeliverablePrompt,
      actionSteps: bp.buildEvolutionSteps(nextCycle).map((label, i) => ({
        id: `evo-${nextCycle}-${i + 1}`,
        label,
        done: false,
      })),
    })
    .returning();

  await db.update(venture).set({ status: "launched" }).where(eq(venture.id, v.id));
  return Response.json({ module: createdMod });
}

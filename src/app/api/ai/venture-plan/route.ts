import { nanoid } from "nanoid";
import { db } from "@/lib/db";
import { venture, ventureModule } from "@/db/schema";
import { generateAdaptiveVenturePlan, ventureInputSchema } from "@/lib/ai/venture-planner";
import { requireApiUser } from "@/lib/session";

export const maxDuration = 60;

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = ventureInputSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Revisá los datos de tu idea." }, { status: 400 });

  const plan = await generateAdaptiveVenturePlan(session.user.id, parsed.data);

  const ventureId = nanoid();
  const [created] = await db
    .insert(venture)
    .values({
      id: ventureId,
      userId: session.user.id,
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
    .returning();

  const modules = await db
    .insert(ventureModule)
    .values(
      plan.modules.map((m, idx) => ({
        id: nanoid(),
        ventureId,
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

  return Response.json({ venture: created, modules });
}

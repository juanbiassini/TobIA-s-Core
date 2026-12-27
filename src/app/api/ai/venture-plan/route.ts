import { generateText, Output } from "ai";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { venture, ventureModule } from "@/db/schema";
import { generateVenturePlanFallback } from "@/lib/ai/fallback-engine";
import { generateWithModelFailover } from "@/lib/ai/provider";
import { VENTURE_ARCHETYPES } from "@/lib/venture-archetypes";
import { requireApiUser } from "@/lib/session";

export const maxDuration = 60;

const inputSchema = z.object({
  name: z.string().min(2).max(120),
  ideaSummary: z.string().min(10).max(3000),
  targetMarket: z.string().min(2).max(300),
  founderSkills: z.string().max(1000).default(""),
  capitalAvailable: z.string().default("$0"),
  weeklyHours: z.number().min(2).max(60).default(6),
  archetype: z
    .enum([
      "auto",
      "creator_media",
      "saas_software",
      "ecommerce_d2c",
      "agency_services",
      "education_community",
      "local_physical",
      "custom",
    ])
    .optional()
    .default("auto"),
  intakeAnswers: z.record(z.string(), z.string().max(500)).optional().default({}),
});

const planSchema = z.object({
  tagline: z.string(),
  estimatedMonthsToLaunch: z.number().min(1).max(24),
  scenarios: z.array(
    z.object({
      id: z.enum(["bootstrap_zero", "low_capital", "accelerated"]),
      name: z.string(),
      initialBudget: z.string(),
      timeToValidate: z.string(),
      timeToMonetize: z.string(),
      weeklyHoursNeeded: z.string(),
      riskLevel: z.enum(["Bajo", "Moderado", "Medio-Alto"]),
      summary: z.string(),
      keyMoves: z.array(z.string()),
      firstRevenueChannel: z.string(),
    }),
  ),
  leanCanvas: z.object({
    problem: z.string(),
    solution: z.string(),
    uniqueValueProp: z.string(),
    customerSegments: z.string(),
    channels: z.string(),
    revenueStreams: z.string(),
    costStructure: z.string(),
    keyMetrics: z.string(),
    unfairAdvantage: z.string(),
  }),
  modules: z
    .array(
      z.object({
        orderIndex: z.number().int().min(1).max(7),
        title: z.string(),
        objective: z.string(),
        estimatedHours: z.number().int().min(1).max(40),
        deliverablePrompt: z.string(),
        steps: z.array(z.string()).min(2).max(6),
      }),
    )
    .length(7),
});

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = inputSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Revisá los datos de tu idea." }, { status: 400 });

  const fallback = generateVenturePlanFallback(parsed.data);
  const bp = VENTURE_ARCHETYPES[fallback.archetype];
  let plan = fallback;

  const intakeLines = Object.entries(parsed.data.intakeAnswers ?? {})
    .filter(([, v]) => Boolean(v?.trim()))
    .map(([k, v]) => `- ${k}: ${v}`)
    .join("\n");

  const generated = await generateWithModelFailover(session.user.id, "pro", async (candidate, abortSignal) => {
    const { output } = await generateText({
      model: candidate.model,
      maxRetries: 0,
      abortSignal,
      output: Output.object({ schema: planSchema }),
      instructions: `Sos Director Técnico y Estratégico de Venture Builder. El proyecto pertenece estrictamente al arquetipo "${bp.label}" (${bp.id}). Generá en español formal y técnico:
1. Exactly 3 escenarios con ids "bootstrap_zero", "low_capital" y "accelerated" (nombres exactos: "Ruta Bootstrap $0", "Ruta Capital Bajo" y "Ruta Acelerada").
2. Un Canvas estratégico completo de 9 bloques adaptado al vocabulario real de "${bp.label}".
3. Exactamente 7 módulos accionables (orderIndex 1..7) 100% pertinentes a este tipo de proyecto.
Regla crítica: si el proyecto es de tipo creador/media/YouTube/streaming, los 7 módulos deben tratar sobre posicionamiento de canal, pilares de contenido, guiones, miniaturas/títulos/CTR, retención (AVD), producción, SEO/distribución y monetización editorial; está estrictamente prohibido generar módulos genéricos de prospección B2B, llamadas en frío o ventas corporativas cuando no correspondan al sector.`,
      prompt: `Proyecto: ${parsed.data.name}\nTipo de proyecto: ${bp.label}\nDescripción: ${parsed.data.ideaSummary}\nAudiencia/Mercado: ${parsed.data.targetMarket}\nHabilidades previas: ${parsed.data.founderSkills || "No especificadas"}\nCapital inicial: ${parsed.data.capitalAvailable}\nHoras semanales: ${parsed.data.weeklyHours}\nRespuestas de contexto:\n${intakeLines || "- Sin detalles adicionales"}`,
    });
    if (!output || output.scenarios.length < 3 || output.modules.length !== 7) {
      throw new Error("Incomplete domain-adaptive venture plan output");
    }
    return output;
  });

  if (generated?.value) {
    plan = {
      ...fallback,
      tagline: generated.value.tagline,
      estimatedMonthsToLaunch: generated.value.estimatedMonthsToLaunch,
      scenarios: generated.value.scenarios,
      leanCanvas: generated.value.leanCanvas,
      modules: generated.value.modules,
    };
  }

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

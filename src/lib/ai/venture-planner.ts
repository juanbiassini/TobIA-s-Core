import "server-only";
import { generateText, Output } from "ai";
import { z } from "zod";
import { generateVenturePlanFallback } from "@/lib/ai/fallback-engine";
import { generateWithModelFailover } from "@/lib/ai/provider";
import { VENTURE_ARCHETYPES } from "@/lib/venture-archetypes";

export const VENTURE_ARCHETYPE_ENUM_VALUES = [
  "auto",
  "creator_media",
  "saas_software",
  "ecommerce_d2c",
  "agency_services",
  "education_community",
  "local_physical",
  "mobile_gaming",
  "marketplace_platform",
  "hardware_industrial",
  "health_wellness",
  "arts_events",
  "nonprofit_impact",
  "custom",
] as const;

export const ventureInputSchema = z.object({
  name: z.string().min(2).max(120),
  ideaSummary: z.string().min(10).max(3000),
  targetMarket: z.string().min(2).max(300),
  founderSkills: z.string().max(1000).default(""),
  capitalAvailable: z.string().default("$0"),
  weeklyHours: z.number().min(2).max(60).default(6),
  archetype: z.enum(VENTURE_ARCHETYPE_ENUM_VALUES).optional().default("auto"),
  intakeAnswers: z.record(z.string(), z.string().max(500)).optional().default({}),
});

export type VenturePlanInput = z.infer<typeof ventureInputSchema>;

const planOutputSchema = z.object({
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

export async function generateAdaptiveVenturePlan(userId: string, input: VenturePlanInput) {
  const fallback = generateVenturePlanFallback(input);
  const bp = VENTURE_ARCHETYPES[fallback.archetype];
  let plan = fallback;

  const intakeLines = Object.entries(input.intakeAnswers ?? {})
    .filter(([, v]) => Boolean(v?.trim()))
    .map(([k, v]) => `- ${k}: ${v}`)
    .join("\n");

  const generated = await generateWithModelFailover(userId, "pro", async (candidate, abortSignal) => {
    const { output } = await generateText({
      model: candidate.model,
      maxRetries: 0,
      abortSignal,
      output: Output.object({ schema: planOutputSchema }),
      instructions: `Sos Director Técnico y Estratégico de Venture Builder. El proyecto pertenece estrictamente al arquetipo "${bp.label}" (${bp.id}). Generá en español formal y técnico:
1. Exactamente 3 escenarios con ids "bootstrap_zero", "low_capital" y "accelerated" (nombres exactos: "Ruta Bootstrap $0", "Ruta Capital Bajo" y "Ruta Acelerada").
2. Un Canvas estratégico completo de 9 bloques adaptado al vocabulario real de "${bp.label}".
3. Exactamente 7 módulos accionables (orderIndex 1..7) 100% pertinentes a este tipo de proyecto.
Regla crítica: cada módulo, objetivo y entregable debe reflejar fielmente las dinámicas reales de "${bp.label}" (por ejemplo: YouTube/Media trata de guiones, CTR, AVD y retención; Gaming/Apps de core loop, playtest y D7; Hardware de BOM, prototipo y DFM; Impacto/ONG de teoría de cambio y medición en territorio). Nunca mezcles plantillas genéricas de ventas B2B cuando no correspondan.`,
      prompt: `Proyecto: ${input.name}\nTipo de proyecto: ${bp.label}\nDescripción: ${input.ideaSummary}\nAudiencia/Mercado: ${input.targetMarket}\nHabilidades previas: ${input.founderSkills || "No especificadas"}\nCapital inicial: ${input.capitalAvailable}\nHoras semanales: ${input.weeklyHours}\nRespuestas de contexto:\n${intakeLines || "- Sin detalles adicionales"}`,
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

  return plan;
}

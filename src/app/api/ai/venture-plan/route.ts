import { generateText, Output } from "ai";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { venture, ventureModule } from "@/db/schema";
import { generateVenturePlanFallback } from "@/lib/ai/fallback-engine";
import { generateWithModelFailover } from "@/lib/ai/provider";
import { requireApiUser } from "@/lib/session";

export const maxDuration = 60;

const inputSchema = z.object({
  name: z.string().min(2).max(120),
  ideaSummary: z.string().min(10).max(3000),
  targetMarket: z.string().min(2).max(300),
  founderSkills: z.string().max(1000).default(""),
  capitalAvailable: z.string().default("$0"),
  weeklyHours: z.number().min(2).max(60).default(6),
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
});

const BASE_MODULES = [
  {
    orderIndex: 1,
    title: "1. Validación de Problema y Cliente",
    objective: "Confirmar que el problema duele de verdad antes de construir o gastar dinero.",
    estimatedHours: 6,
    deliverablePrompt: "Subí capturas o resumen de al menos 5–10 entrevistas reales (frases textuales y objeciones).",
    steps: [
      "Definir perfil exacto de cliente temprano (early adopter).",
      "Redactar guion de 5 preguntas sin sesgo (The Mom Test).",
      "Agendar y completar al menos 5 entrevistas con clientes reales.",
    ],
  },
  {
    orderIndex: 2,
    title: "2. Modelo de Negocio y Unit Economics",
    objective: "Asegurar que cada venta deje margen real y sea sostenible con tu tiempo disponible.",
    estimatedHours: 4,
    deliverablePrompt: "Compartí tu precio propuesto, costo estimado por cliente y punto de equilibrio.",
    steps: [
      "Definir estructura de precios (suscripción, abono o pago por uso).",
      "Calcular costo variable por cliente y margen bruto objetivo.",
      "Documentar hipótesis de adquisición y retención.",
    ],
  },
  {
    orderIndex: 3,
    title: "3. MVP y Oferta Mínima Viable",
    objective: "Crear la versión más simple posible capaz de resolver el problema central hoy.",
    estimatedHours: 12,
    deliverablePrompt: "Subí URL o captura de tu landing/MVP o demo del servicio funcionando.",
    steps: [
      "Escribir promesa de valor clara en una sola frase.",
      "Montar landing/oferta + medio de contacto/pago directo.",
      "Probar el flujo completo con un usuario real externo.",
    ],
  },
  {
    orderIndex: 4,
    title: "4. Primeros Clientes y Monetización",
    objective: "Cerrar las primeras 3 ventas reales (la única validación definitiva).",
    estimatedHours: 8,
    deliverablePrompt: "Subí evidencia de propuestas enviadas, respuestas o comprobantes (sin datos privados).",
    steps: [
      "Listar 20 contactos o empresas con el perfil exacto.",
      "Ejecutar oferta fundadora personalizada (cupos limitados).",
      "Registrar objeciones reales y ajustar el pitch de venta.",
    ],
  },
  {
    orderIndex: 5,
    title: "5. Adquisición, Marketing y Contenido",
    objective: "Construir un canal repetible que traiga oportunidades cada semana.",
    estimatedHours: 8,
    deliverablePrompt: "Compartí métricas de tu primer canal (alcance, clics, consultas recibidas).",
    steps: [
      "Elegir 1 solo canal principal (no dispersarse en 5 redes).",
      "Publicar 4 piezas educativas mostrando problemas resueltos.",
      "Medir tasa de respuesta por cada mensaje o publicación.",
    ],
  },
  {
    orderIndex: 6,
    title: "6. Operaciones, Legalidad y Finanzas",
    objective: "Ordenar cobranzas, impuestos locales, contratos básicos y entrega sin quemarte.",
    estimatedHours: 6,
    deliverablePrompt: "Documentá tu flujo de entrega, checklist operativo y control mensual de caja.",
    steps: [
      "Separar caja personal de caja del emprendimiento.",
      "Definir alcance claro y condiciones de entrega para clientes.",
      "Automatizar las tareas repetitivas que más horas te consumen.",
    ],
  },
  {
    orderIndex: 7,
    title: "7. Optimización y Escalado",
    objective: "Mejorar retención, margen y preparar el próximo ciclo de evolución continua.",
    estimatedHours: 6,
    deliverablePrompt: "Presentá métricas del mes, feedback de clientes actuales y 1 experimento de crecimiento.",
    steps: [
      "Recolectar testimonios y casos de éxito cuantificables.",
      "Detectar el mayor cuello de botella en conversión o retención.",
      "Lanzar el Ciclo 2 de Evolución Perpetua al completar este hito.",
    ],
  },
];

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = inputSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Revisá los datos de tu idea." }, { status: 400 });

  let plan = generateVenturePlanFallback(parsed.data);

  const generated = await generateWithModelFailover(session.user.id, "pro", async (candidate, abortSignal) => {
    const { output } = await generateText({
      model: candidate.model,
      maxRetries: 0,
      abortSignal,
      output: Output.object({ schema: planSchema }),
      instructions:
        'Sos un Director de Venture Builder (YC Startup School + Lean Canvas). Generá 3 rutas realistas (bootstrap_zero, low_capital, accelerated) y un Lean Canvas completo en español adaptados al capital y horas del fundador. Usá exactamente los nombres "Ruta Bootstrap $0", "Ruta Capital Bajo" y "Ruta Acelerada" para los 3 escenarios.',
      prompt: `Emprendimiento: ${parsed.data.name}\nIdea: ${parsed.data.ideaSummary}\nMercado: ${parsed.data.targetMarket}\nHabilidades: ${parsed.data.founderSkills}\nCapital disponible: ${parsed.data.capitalAvailable}\nHoras por semana: ${parsed.data.weeklyHours}`,
    });
    if (!output || output.scenarios.length < 3) throw new Error("Incomplete venture plan output");
    return output;
  });
  if (generated?.value) {
    plan = generated.value;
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
      BASE_MODULES.map((m) => ({
        id: nanoid(),
        ventureId,
        orderIndex: m.orderIndex,
        cycleNumber: 1,
        isEvolutionCycle: false,
        title: m.title,
        objective: m.objective,
        estimatedHours: m.estimatedHours,
        status: m.orderIndex === 1 ? "in_progress" : "pending",
        deliverablePrompt: m.deliverablePrompt,
        actionSteps: m.steps.map((label, idx) => ({ id: `${m.orderIndex}-${idx + 1}`, label, done: false })),
      })),
    )
    .returning();

  return Response.json({ venture: created, modules });
}

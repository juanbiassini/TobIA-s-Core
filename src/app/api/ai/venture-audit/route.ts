import { generateText, Output } from "ai";
import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { venture, ventureEvidence, ventureModule } from "@/db/schema";
import { auditVentureEvidenceFallback } from "@/lib/ai/fallback-engine";
import { generateWithModelFailover } from "@/lib/ai/provider";
import { requireApiUser } from "@/lib/session";

export const maxDuration = 60;

const schema = z.object({
  ventureId: z.string().min(1),
  moduleId: z.string().min(1),
  title: z.string().min(2).max(160),
  evidenceType: z.enum(["text", "screenshot", "link", "metrics"]).default("text"),
  content: z.string().min(10).max(8000),
  attachmentUrl: z.string().max(8_500_000).optional().nullable(),
});

const auditSchema = z.object({
  verdict: z.enum(["on_track", "iterate", "pivot"]),
  score: z.number().min(0).max(100),
  critique: z.string(),
  nextActions: z.array(z.string()),
});

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Completá título y detalle de la evidencia." }, { status: 400 });

  const [v] = await db
    .select()
    .from(venture)
    .where(and(eq(venture.id, parsed.data.ventureId), eq(venture.userId, session.user.id)))
    .limit(1);
  if (!v) return Response.json({ error: "Emprendimiento no encontrado" }, { status: 404 });

  const [mod] = await db
    .select()
    .from(ventureModule)
    .where(and(eq(ventureModule.id, parsed.data.moduleId), eq(ventureModule.ventureId, v.id)))
    .limit(1);
  if (!mod) return Response.json({ error: "Módulo no encontrado" }, { status: 404 });

  let audit = auditVentureEvidenceFallback({
    moduleTitle: mod.title,
    evidenceType: parsed.data.evidenceType,
    content: parsed.data.content,
    hasAttachment: Boolean(parsed.data.attachmentUrl),
    archetype: v.archetype,
  });

  const generated = await generateWithModelFailover(session.user.id, "pro", async (candidate, abortSignal) => {
    const { output } = await generateText({
      model: candidate.model,
      maxRetries: 0,
      abortSignal,
      output: Output.object({ schema: auditSchema }),
      instructions:
        "Sos un auditor técnico y estratégico crítico, objetivo y constructivo en TobIA's Core. Evaluá la evidencia real estrictamente dentro del tipo de proyecto indicado (por ejemplo, si es creator_media/YouTube evaluá guion, miniatura, CTR, retención AVD, comentarios y cadencia; nunca exijas ventas B2B en frío ni prospección de clientes corporativos si no corresponde). Decidí 'on_track', 'iterate' o 'pivot' y respondé en español formal.",
      prompt: `Proyecto: ${v.name} (${v.targetMarket})\nTipo de proyecto: ${v.archetype}\nRespuestas de contexto: ${JSON.stringify(v.intakeAnswers ?? {})}\nMódulo: ${mod.title}\nObjetivo: ${mod.objective}\nTipo de evidencia: ${parsed.data.evidenceType}\nDetalle: ${parsed.data.content}\nAdjunto: ${parsed.data.attachmentUrl ?? "ninguno"}`,
    });
    if (!output) throw new Error("Empty audit output");
    return output;
  });
  if (generated?.value) {
    audit = generated.value;
  }

  const [evidence] = await db
    .insert(ventureEvidence)
    .values({
      id: nanoid(),
      ventureId: v.id,
      moduleId: mod.id,
      userId: session.user.id,
      title: parsed.data.title,
      evidenceType: parsed.data.evidenceType,
      content: parsed.data.content,
      attachmentUrl: parsed.data.attachmentUrl || null,
      aiVerdict: audit.verdict,
      aiScore: Math.round(audit.score),
      aiCritique: audit.critique,
      aiNextActions: audit.nextActions,
    })
    .returning();

  if (audit.verdict === "on_track" && mod.status !== "completed") {
    await db.update(ventureModule).set({ status: "completed" }).where(eq(ventureModule.id, mod.id));
  } else if (mod.status === "pending") {
    await db.update(ventureModule).set({ status: "in_progress" }).where(eq(ventureModule.id, mod.id));
  }

  return Response.json({ evidence });
}

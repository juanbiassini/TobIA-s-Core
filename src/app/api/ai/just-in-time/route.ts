import { generateText } from "ai";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { userProfile } from "@/db/schema";
import { generateJustInTimeFallback } from "@/lib/ai/fallback-engine";
import { generateWithModelFailover } from "@/lib/ai/provider";
import { requireApiUser } from "@/lib/session";

export const maxDuration = 45;

const schema = z.object({
  topic: z.string().min(2).max(200),
  mode: z.enum(["analogy", "deep_dive", "comparison", "mental_model"]).default("analogy"),
  lessonContext: z.string().max(30000).optional(),
});

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Parámetros inválidos" }, { status: 400 });

  const [profile] = await db
    .select({ experienceLevel: userProfile.experienceLevel })
    .from(userProfile)
    .where(eq(userProfile.userId, session.user.id))
    .limit(1);
  const experienceLevel = profile?.experienceLevel ?? "Estudiante universitario";

  const modePrompts = {
    analogy: "Creá una analogía cotidiana inolvidable y directa, seguida de cómo se conecta con el trabajo real.",
    deep_dive: "Explicá qué pasa por debajo (internals), errores comunes en producción y qué pregunta haría un Tech Lead.",
    comparison: "Armá una tabla Markdown comparando enfoques alternativos, trade-offs y cuándo elegir cada uno en 2027.",
    mental_model: "Creá un modelo mental paso a paso tipo checklist práctico para resolver problemas de este tema.",
  };

  const generated = await generateWithModelFailover(session.user.id, "fast", async (candidate, abortSignal) => {
    const { text } = await generateText({
      model: candidate.model,
      maxRetries: 0,
      abortSignal,
      instructions:
        "Sos un profesor senior de ingeniería de software de TobIA's Core. Respondé en español claro, conciso, práctico y en Markdown limpio.",
      prompt: `Tema: ${parsed.data.topic}\nNivel del estudiante: ${experienceLevel}\nModo: ${modePrompts[parsed.data.mode]}\n${parsed.data.lessonContext ? `Contexto: ${parsed.data.lessonContext.slice(0, 1500)}` : ""}`,
    });
    return text;
  });

  if (generated?.value) {
    return Response.json({
      title: `Teoría Just-in-Time: ${parsed.data.topic}`,
      markdown: generated.value,
      engine: generated.used.provider,
      modelId: generated.used.modelId,
    });
  }

  const fallback = generateJustInTimeFallback({
    topic: parsed.data.topic,
    mode: parsed.data.mode,
    experienceLevel,
  });
  return Response.json({ ...fallback, engine: "curated" });
}

import { generateText, Output } from "ai";
import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { interviewSession, type InterviewMessage, userProject } from "@/db/schema";
import { evaluateInterviewFallback } from "@/lib/ai/fallback-engine";
import { generateWithModelFailover } from "@/lib/ai/provider";
import { requireApiUser } from "@/lib/session";

export const maxDuration = 60;

const schema = z.object({
  action: z.enum(["start", "reply", "finish"]),
  sessionId: z.string().optional(),
  role: z.enum(["Frontend", "Backend", "Full Stack", "AI Engineer"]).default("Full Stack"),
  difficulty: z.enum(["Junior", "Semi-Senior", "Senior"]).default("Junior"),
  message: z.string().max(4000).optional(),
  liveCode: z.string().max(15000).optional(),
});

const rubricSchema = z.object({
  overallScore: z.number().min(0).max(100),
  technicalAccuracy: z.number().min(0).max(100),
  architectureDepth: z.number().min(0).max(100),
  communicationClarity: z.number().min(0).max(100),
  problemSolving: z.number().min(0).max(100),
  strengths: z.array(z.string()),
  missingConcepts: z.array(z.string()),
  actionPlan: z.array(z.string()),
  summary: z.string(),
});

const OPENING_QUESTIONS: Record<string, string> = {
  Frontend:
    "¡Bienvenido/a a la entrevista técnica de Frontend! Empecemos con algo clave en producción: explicame cuándo elegirías un **React Server Component** frente a un Client Component en Next.js App Router y qué impacto tiene en el bundle y en Core Web Vitals.",
  Backend:
    "¡Bienvenido/a a la entrevista técnica de Backend! Imaginá que dos usuarios compran el último asiento de un evento en el mismo milisegundo. ¿Cómo diseñarías el esquema en PostgreSQL y la transacción para garantizar cero sobreventa?",
  "Full Stack":
    "¡Bienvenido/a a la entrevista técnica Full Stack! Contame sobre el proyecto más desafiante que construiste (o estás construyendo en tu portafolio): ¿cómo separaste el límite cliente/servidor, protegiste las mutaciones y verificaste que no se rompa en producción?",
  "AI Engineer":
    "¡Bienvenido/a a la entrevista de AI Engineering! Si una empresa te pide un asistente que responda preguntas sobre sus contratos internos sin alucinar, ¿cómo diseñarías un pipeline **RAG** con `pgvector` y cómo medirías su calidad?",
};

const FOLLOWUP_QUESTIONS = [
  "Buena respuesta. Profundicemos: ¿qué vulnerabilidades de seguridad (OWASP) revisarías en ese flujo y cómo las mitigarías en servidor?",
  "Interesante enfoque. Ahora contame qué estrategia de **testing** (Vitest / Playwright) priorizarías y qué caso borde jamás dejarías sin probar.",
  "Última pregunta antes de la evaluación final: si el tráfico se multiplica por 20 mañana, ¿cuál sería el primer cuello de botella y cómo lo medirías? Además, podés pegar tu solución en el editor de Live Coding.",
];

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Solicitud inválida" }, { status: 400 });

  if (parsed.data.action === "start") {
    const projects = await db
      .select({ title: userProject.title })
      .from(userProject)
      .where(eq(userProject.userId, session.user.id))
      .limit(3);

    const projectMention = projects.length > 0 ? ` (Podés referenciar tu proyecto "${projects[0].title}".)` : "";
    const firstMsg: InterviewMessage = {
      role: "interviewer",
      content: `${OPENING_QUESTIONS[parsed.data.role]}${projectMention}`,
      timestamp: new Date().toISOString(),
    };

    const [created] = await db
      .insert(interviewSession)
      .values({
        id: nanoid(),
        userId: session.user.id,
        role: parsed.data.role,
        difficulty: parsed.data.difficulty,
        status: "active",
        messages: [firstMsg],
        liveCode: "",
      })
      .returning();

    return Response.json({ session: created });
  }

  if (!parsed.data.sessionId) {
    return Response.json({ error: "Falta sessionId" }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(interviewSession)
    .where(and(eq(interviewSession.id, parsed.data.sessionId), eq(interviewSession.userId, session.user.id)))
    .limit(1);

  if (!existing) return Response.json({ error: "Sesión no encontrada" }, { status: 404 });

  if (parsed.data.action === "reply") {
    const candidateText = parsed.data.message?.trim() ?? "";
    if (!candidateText) return Response.json({ error: "Escribí o dictá tu respuesta." }, { status: 400 });

    const nextMessages: InterviewMessage[] = [
      ...existing.messages,
      { role: "candidate", content: candidateText, timestamp: new Date().toISOString() },
    ];

    const candidateCount = nextMessages.filter((m) => m.role === "candidate").length;
    let reply = FOLLOWUP_QUESTIONS[Math.min(candidateCount - 1, FOLLOWUP_QUESTIONS.length - 1)];

    const transcript = nextMessages
      .map((m) => `${m.role === "interviewer" ? "Entrevistador" : "Candidato"}: ${m.content}`)
      .join("\n");
    const generatedReply = await generateWithModelFailover(session.user.id, "pro", async (candidate, abortSignal) => {
      const { text } = await generateText({
        model: candidate.model,
        maxRetries: 0,
        abortSignal,
        instructions: `Sos un entrevistador técnico senior de ${existing.role} (${existing.difficulty}). Hacé una sola pregunta de seguimiento incisiva y realista en español (sin dar aún la nota final).`,
        prompt: `Historial:\n${transcript}\n\nRespondé brevemente reconociendo un acierto o pidiendo precisión, y hacé la siguiente pregunta.`,
      });
      return text;
    });
    if (generatedReply?.value) {
      reply = generatedReply.value;
    }

    nextMessages.push({ role: "interviewer", content: reply, timestamp: new Date().toISOString() });
    const [updated] = await db
      .update(interviewSession)
      .set({ messages: nextMessages, liveCode: parsed.data.liveCode ?? existing.liveCode })
      .where(eq(interviewSession.id, existing.id))
      .returning();

    return Response.json({ session: updated });
  }

  // Finish & generate Rubric
  const liveCode = parsed.data.liveCode ?? existing.liveCode;
  const candidateAnswers = existing.messages.filter((m) => m.role === "candidate").map((m) => m.content);
  let rubric = evaluateInterviewFallback({
    role: existing.role,
    candidateAnswers,
    liveCode,
  });

  if (candidateAnswers.length > 0) {
    const transcript = existing.messages
      .map((m) => `${m.role === "interviewer" ? "Entrevistador" : "Candidato"}: ${m.content}`)
      .join("\n");
    const generatedRubric = await generateWithModelFailover(session.user.id, "pro", async (candidate, abortSignal) => {
      const { output } = await generateText({
        model: candidate.model,
        maxRetries: 0,
        abortSignal,
        output: Output.object({ schema: rubricSchema }),
        instructions: "Evaluá objetivamente una entrevista técnica IT en español devolviendo la rúbrica estructurada.",
        prompt: `Rol: ${existing.role} (${existing.difficulty})\nConversación:\n${transcript}\n\nLive Coding:\n${liveCode || "(sin código)"}`,
      });
      if (!output) throw new Error("Empty rubric output");
      return output;
    });
    if (generatedRubric?.value) {
      rubric = generatedRubric.value;
    }
  }

  const [completed] = await db
    .update(interviewSession)
    .set({ status: "completed", liveCode, rubric })
    .where(eq(interviewSession.id, existing.id))
    .returning();

  return Response.json({ session: completed });
}

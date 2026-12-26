import { generateText } from "ai";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { userProject } from "@/db/schema";
import { generateProjectToolFallback } from "@/lib/ai/fallback-engine";
import { generateWithModelFailover } from "@/lib/ai/provider";
import { requireApiUser } from "@/lib/session";

export const maxDuration = 60;

const schema = z.object({
  userProjectId: z.string().min(1),
  mode: z.enum(["prd", "architect", "seed"]),
  userProposal: z.string().max(15000).optional(),
});

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Datos inválidos" }, { status: 400 });

  const [project] = await db
    .select()
    .from(userProject)
    .where(and(eq(userProject.id, parsed.data.userProjectId), eq(userProject.userId, session.user.id)))
    .limit(1);

  if (!project) return Response.json({ error: "Proyecto no encontrado" }, { status: 404 });

  let result = generateProjectToolFallback({
    mode: parsed.data.mode,
    projectTitle: project.title,
    businessProblem: project.description || project.tagline,
    stack: project.stack,
    userProposal: parsed.data.userProposal,
  });

  const promptMap = {
    prd: `Actuá como Product Manager senior. Generá un PRD realista y exigente en Markdown (historias de usuario, concurrencia, seguridad, KPIs y criterios de aceptación) para "${project.title}". Contexto: ${project.description || project.tagline}. Stack: ${project.stack.join(", ")}.`,
    architect: `Actuá como Arquitecto Principal crítico. Revisá la propuesta SQL/API del estudiante para "${project.title}". Buscá cuellos de botella, falta de índices, race conditions y riesgos OWASP.\nPropuesta:\n${parsed.data.userProposal ?? "(vacía)"}`,
    seed: `Generá un script TypeScript/SQL realista para poblar datos de carga (1.000+ filas) y casos borde (unicode, nulos, duplicados, XSS probe, concurrencia) para "${project.title}" (${project.stack.join(", ")}).`,
  };
  const generated = await generateWithModelFailover(session.user.id, "pro", async (candidate, abortSignal) => {
    const { text } = await generateText({
      model: candidate.model,
      maxRetries: 0,
      abortSignal,
      instructions: "Respondé siempre en español profesional, técnico y directo en Markdown limpio.",
      prompt: promptMap[parsed.data.mode],
    });
    return text;
  });
  if (generated?.value) {
    result = { title: result.title, output: generated.value };
  }

  if (parsed.data.mode === "prd") {
    await db
      .update(userProject)
      .set({ prdMarkdown: result.output, status: project.status === "pending" ? "in_progress" : project.status })
      .where(eq(userProject.id, project.id));
  } else if (parsed.data.mode === "architect") {
    await db
      .update(userProject)
      .set({
        architectureDefenseMarkdown: parsed.data.userProposal ?? project.architectureDefenseMarkdown,
        architectureFeedback: result.output,
        status: project.status === "pending" ? "in_progress" : project.status,
      })
      .where(eq(userProject.id, project.id));
  } else {
    await db
      .update(userProject)
      .set({ seedScript: result.output })
      .where(eq(userProject.id, project.id));
  }

  return Response.json(result);
}

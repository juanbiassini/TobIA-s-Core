import { generateText } from "ai";
import { z } from "zod";
import { generateWithModelFailover } from "@/lib/ai/provider";
import { requireApiUser } from "@/lib/session";

export const maxDuration = 45;

const schema = z.object({
  exerciseTitle: z.string().min(2),
  plantedBugs: z.array(z.string()),
  userFindings: z.string().min(10).max(6000),
  userPatch: z.string().max(10000).optional(),
});

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Describí al menos un hallazgo para evaluar." }, { status: 400 });

  const lower = `${parsed.data.userFindings} ${parsed.data.userPatch ?? ""}`.toLowerCase();
  const matched = parsed.data.plantedBugs.filter((bug) => {
    const words = bug
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .split(/\W+/)
      .filter((w) => w.length >= 4);
    return words.some((w) =>
      lower
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .includes(w),
    );
  });

  const score = Math.min(
    100,
    Math.round((matched.length / Math.max(1, parsed.data.plantedBugs.length)) * 80) +
      (parsed.data.userPatch && parsed.data.userPatch.trim().length > 25 ? 20 : 10),
  );

  let feedback = `Detectaste **${matched.length} de ${parsed.data.plantedBugs.length}** vulnerabilidades o cuellos de botella clave en **${parsed.data.exerciseTitle}**. Puntaje: **${score}/100**.`;

  const generated = await generateWithModelFailover(session.user.id, "pro", async (candidate, abortSignal) => {
    const { text } = await generateText({
      model: candidate.model,
      maxRetries: 0,
      abortSignal,
      instructions:
        "Sos un auditor senior de seguridad y rendimiento en AI-Assisted Engineering. Evaluá con rigor constructivo en español si el estudiante detectó los bugs sembrados por la IA.",
      prompt: `Ejercicio: ${parsed.data.exerciseTitle}\nBugs reales: ${parsed.data.plantedBugs.join(" | ")}\nHallazgos del estudiante: ${parsed.data.userFindings}\nParche propuesto: ${parsed.data.userPatch ?? "(sin parche)"}`,
    });
    return text;
  });
  if (generated?.value) {
    feedback = generated.value;
  }

  return Response.json({
    score,
    passed: score >= 70,
    matchedCount: matched.length,
    totalBugs: parsed.data.plantedBugs.length,
    feedback,
  });
}

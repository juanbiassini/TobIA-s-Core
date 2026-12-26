import { generateText } from "ai";
import { z } from "zod";
import { generateWithModelFailover } from "@/lib/ai/provider";
import { searchDocsAndWeb } from "@/lib/ai/tools";
import { requireApiUser } from "@/lib/session";

export const maxDuration = 45;

const schema = z.object({
  query: z.string().min(2).max(300),
});

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Consulta inválida" }, { status: 400 });

  const { docs, webSummary } = await searchDocsAndWeb(parsed.data.query, 6);

  let synthesis =
    docs.length > 0
      ? `Encontramos **${docs.length} referencias verificadas** en el índice vectorial \`pgvector\` de TobIA's Core para **"${parsed.data.query}"**. Priorizá siempre la sintaxis más reciente indicada en cada versión.`
      : `No hubo coincidencias directas en el índice local para "${parsed.data.query}".`;

  if (webSummary) {
    synthesis += `\n\n**Contexto web adicional:** ${webSummary}`;
  }

  if (docs.length > 0) {
    const context = docs
      .map((d, i) => `[${i + 1}] ${d.technology} ${d.version} — ${d.title}: ${d.snippet} (${d.url})`)
      .join("\n");
    const generated = await generateWithModelFailover(session.user.id, "fast", async (candidate, abortSignal) => {
      const { text } = await generateText({
        model: candidate.model,
        maxRetries: 0,
        abortSignal,
        instructions:
          "Sos el Curador de Documentación Oficial de TobIA's Core. Sintetizá únicamente a partir de las fuentes provistas, alertá sobre sintaxis deprecada y citá [1], [2] en español.",
        prompt: `Consulta: ${parsed.data.query}\n\nFuentes verificadas:\n${context}`,
      });
      return text;
    });
    if (generated?.value) {
      synthesis = generated.value;
    }
  }

  return Response.json({ query: parsed.data.query, synthesis, docs, webSummary });
}

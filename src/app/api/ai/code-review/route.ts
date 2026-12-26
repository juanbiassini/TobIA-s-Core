import { generateText, Output } from "ai";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { codeReviewSubmission } from "@/db/schema";
import { reviewCodeFallback } from "@/lib/ai/fallback-engine";
import { generateWithModelFailover } from "@/lib/ai/provider";
import { requireApiUser } from "@/lib/session";

export const maxDuration = 60;

const requestSchema = z.object({
  title: z.string().min(2).max(160),
  language: z.string().default("typescript"),
  code: z.string().max(30000).optional(),
  sourceUrl: z.string().url().optional().or(z.literal("")),
});

const reviewOutputSchema = z.object({
  score: z.number().min(0).max(100),
  summary: z.string(),
  issues: z.array(
    z.object({
      severity: z.enum(["critical", "warning", "suggestion"]),
      category: z.enum(["security", "performance", "typing", "architecture", "readability"]),
      line: z.string().optional(),
      title: z.string(),
      detail: z.string(),
      recommendation: z.string(),
    }),
  ),
  positives: z.array(z.string()),
});

async function fetchGitHubRawCode(url: string): Promise<string | null> {
  try {
    let rawUrl = url;
    const match = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/.exec(url.trim());
    if (match) {
      rawUrl = `https://raw.githubusercontent.com/${match[1]}/${match[2]}/${match[3]}`;
    } else if (!url.includes("raw.githubusercontent.com")) {
      return null;
    }
    const res = await fetch(rawUrl, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    return (await res.text()).slice(0, 25000);
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = requestSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Datos inválidos" }, { status: 400 });

  let code = parsed.data.code?.trim() ?? "";
  if (!code && parsed.data.sourceUrl) {
    const fetched = await fetchGitHubRawCode(parsed.data.sourceUrl);
    if (!fetched) {
      return Response.json(
        { error: "No se pudo descargar el archivo desde esa URL de GitHub. Pegá el código directamente." },
        { status: 400 },
      );
    }
    code = fetched;
  }

  if (code.length < 10) {
    return Response.json({ error: "Ingresá al menos 10 caracteres de código para revisar." }, { status: 400 });
  }

  let review = reviewCodeFallback({
    title: parsed.data.title,
    language: parsed.data.language,
    code,
  });

  const generated = await generateWithModelFailover(session.user.id, "pro", async (candidate, abortSignal) => {
    const { output } = await generateText({
      model: candidate.model,
      maxRetries: 0,
      abortSignal,
      output: Output.object({ schema: reviewOutputSchema }),
      instructions:
        "Sos un Tech Lead exigente revisando un Pull Request. Evaluá tipado estricto, seguridad OWASP, rendimiento, complejidad y legibilidad en español.",
      prompt: `PR/Archivo: ${parsed.data.title} (${parsed.data.language})\n\nCódigo:\n\`\`\`${parsed.data.language}\n${code.slice(0, 18000)}\n\`\`\``,
    });
    if (!output) throw new Error("Empty structured output");
    return output;
  });
  if (generated?.value) {
    review = generated.value;
  }

  const [saved] = await db
    .insert(codeReviewSubmission)
    .values({
      id: nanoid(),
      userId: session.user.id,
      title: parsed.data.title,
      language: parsed.data.language,
      sourceUrl: parsed.data.sourceUrl || null,
      code,
      score: Math.round(review.score),
      summary: review.summary,
      issues: review.issues,
      positives: review.positives,
    })
    .returning();

  return Response.json({ submission: saved });
}

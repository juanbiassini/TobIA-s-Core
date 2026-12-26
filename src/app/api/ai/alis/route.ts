import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  type UIMessage,
} from "ai";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { userProfile } from "@/db/schema";
import {
  ALIS_SYSTEM_PROMPT,
  markModelCandidateThrottled,
  resolveModelCandidatesForUser,
} from "@/lib/ai/provider";
import { createAlisTools } from "@/lib/ai/tools";
import { generateAlisFallbackReply } from "@/lib/ai/fallback-engine";
import { requireApiUser } from "@/lib/session";

export const maxDuration = 60;

const bodySchema = z.object({
  messages: z.array(z.any()),
  contextType: z.string().optional(),
  contextSlug: z.string().optional(),
  contextTitle: z.string().optional(),
});

function extractLastUserText(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m?.role === "user") {
      if (Array.isArray(m.parts)) {
        const text = m.parts
          .filter(
            (p): p is { type: "text"; text: string } =>
              p.type === "text" && typeof (p as { text?: unknown }).text === "string",
          )
          .map((p) => p.text)
          .join(" ");
        if (text.trim()) return text.trim();
      }
      const legacy = (m as unknown as { content?: string }).content;
      if (typeof legacy === "string" && legacy.trim()) return legacy.trim();
    }
  }
  return "";
}

function buildTextStreamResponse(text: string) {
  const id = `alis-${Date.now()}`;
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      writer.write({ type: "text-start", id });
      writer.write({ type: "text-delta", id, delta: text });
      writer.write({ type: "text-end", id });
    },
  });
  return createUIMessageStreamResponse({ stream });
}

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  let parsedBody: z.infer<typeof bodySchema>;
  try {
    parsedBody = bodySchema.parse(await req.json());
  } catch {
    return Response.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  const messages = parsedBody.messages as UIMessage[];
  const lastUserText = extractLastUserText(messages);

  let alias = session.user.name || "Builder";
  try {
    const [profile] = await db
      .select({ alias: userProfile.alias })
      .from(userProfile)
      .where(eq(userProfile.userId, session.user.id))
      .limit(1);
    if (profile?.alias) alias = profile.alias;
  } catch {
    // Keep default alias
  }

  const candidates = await resolveModelCandidatesForUser(session.user.id, "fast");
  if (candidates.length === 0) {
    const reply = await generateAlisFallbackReply({
      message: lastUserText,
      alias,
      contextType: parsedBody.contextType,
      contextTitle: parsedBody.contextTitle,
    });
    return buildTextStreamResponse(reply);
  }

  const contextAddon = parsedBody.contextTitle
    ? `\n\nContexto actual del usuario: está en [${parsedBody.contextType ?? "plataforma"}] "${parsedBody.contextTitle}". Usá modo socrático estricto si pide resolver tareas o ejercicios.`
    : "";

  const modelMessages = await convertToModelMessages(messages);

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      const id = `alis-${Date.now()}`;
      let emittedText = false;

      for (const candidate of candidates) {
        if (emittedText) break;
        let started = false;
        const controller = new AbortController();
        const firstTokenTimer = setTimeout(() => {
          if (!started) controller.abort(new Error("First token timeout"));
        }, 10_000);
        const maxStreamTimer = setTimeout(() => {
          controller.abort(new Error("Max stream duration exceeded"));
        }, 25_000);

        try {
          const result = streamText({
            model: candidate.model,
            maxRetries: 0,
            abortSignal: controller.signal,
            instructions: `${ALIS_SYSTEM_PROMPT}\n\nNombre/alias del usuario: ${alias}.${contextAddon}`,
            messages: modelMessages,
            tools: createAlisTools(session.user.id),
            stopWhen: stepCountIs(5),
          });

          for await (const part of result.fullStream) {
            if (part.type === "text-delta") {
              const delta =
                (part as { text?: string; textDelta?: string }).text ??
                (part as { textDelta?: string }).textDelta ??
                "";
              if (delta) {
                if (!started) {
                  clearTimeout(firstTokenTimer);
                  writer.write({ type: "text-start", id });
                  started = true;
                }
                writer.write({ type: "text-delta", id, delta });
                emittedText = true;
              }
            } else if (part.type === "error") {
              throw new Error("Upstream AI stream error");
            }
          }
          if (started) {
            writer.write({ type: "text-end", id });
          }
        } catch {
          if (!started) {
            markModelCandidateThrottled(candidate);
          } else {
            writer.write({ type: "text-end", id });
            break;
          }
          // Try next Free Tier Gemini model candidate before falling back!
        } finally {
          clearTimeout(firstTokenTimer);
          clearTimeout(maxStreamTimer);
        }
      }

      if (!emittedText) {
        const fallbackText = await generateAlisFallbackReply({
          message: lastUserText,
          alias,
          contextType: parsedBody.contextType,
          contextTitle: parsedBody.contextTitle,
        });
        const fallbackId = `alis-fb-${Date.now()}`;
        writer.write({ type: "text-start", id: fallbackId });
        writer.write({ type: "text-delta", id: fallbackId, delta: fallbackText });
        writer.write({ type: "text-end", id: fallbackId });
      }
    },
  });

  return createUIMessageStreamResponse({ stream });
}

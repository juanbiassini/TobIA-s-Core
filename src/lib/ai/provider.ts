import "server-only";
import { and, eq } from "drizzle-orm";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import type { LanguageModel } from "ai";
import { db } from "@/lib/db";
import { userApiKey } from "@/db/schema";
import { env } from "@/lib/env";
import { decryptSecret } from "@/lib/security/crypto";

export type ModelTier = "fast" | "pro";

export interface ResolvedModel {
  model: LanguageModel;
  provider: "gemini" | "openai" | "anthropic";
  modelId: string;
  source: "byok" | "platform";
}

/**
 * Resolves the best available LLM respecting:
 * 1. User's encrypted BYOK key (AES-256-GCM) if active.
 * 2. Platform Gemini key from environment (.env.local).
 *
 * Token optimization routing:
 * - "fast": boilerplate, UI copy, short chats, quick lookups (gemini-2.5-flash / gpt-4.1-mini / claude-haiku).
 * - "pro": architecture, code review, security audits, interviews, venture strategy (gemini-2.5-pro / gpt-4.1 / claude-sonnet).
 */
export async function resolveModelForUser(
  userId: string | null,
  tier: ModelTier = "fast",
): Promise<ResolvedModel | null> {
  if (userId) {
    try {
      const keys = await db
        .select()
        .from(userApiKey)
        .where(and(eq(userApiKey.userId, userId), eq(userApiKey.isActive, true)));

      for (const record of keys) {
        try {
          const decrypted = decryptSecret(record.encryptedKey);
          if (record.provider === "gemini") {
            const google = createGoogleGenerativeAI({ apiKey: decrypted });
            const modelId = tier === "pro" ? env.AI_MODEL_PRO : env.AI_MODEL_FAST;
            return { model: google(modelId), provider: "gemini", modelId, source: "byok" };
          }
          if (record.provider === "openai") {
            const openai = createOpenAI({ apiKey: decrypted });
            const modelId = tier === "pro" ? "gpt-4.1" : "gpt-4.1-mini";
            return { model: openai(modelId), provider: "openai", modelId, source: "byok" };
          }
          if (record.provider === "anthropic") {
            const anthropic = createAnthropic({ apiKey: decrypted });
            const modelId = tier === "pro" ? "claude-sonnet-4-5" : "claude-haiku-4-5";
            return { model: anthropic(modelId), provider: "anthropic", modelId, source: "byok" };
          }
        } catch {
          // Ignore corrupted key and try next provider
        }
      }
    } catch {
      // DB unavailable during fallback test
    }
  }

  if (env.GOOGLE_GENERATIVE_AI_API_KEY) {
    const google = createGoogleGenerativeAI({ apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY });
    const modelId = tier === "pro" ? env.AI_MODEL_PRO : env.AI_MODEL_FAST;
    return { model: google(modelId), provider: "gemini", modelId, source: "platform" };
  }

  return null;
}

export const ALIS_SYSTEM_PROMPT = `
Sos **Alis**, la mentora y asistente inteligente oficial de **TobIA's Core**.

Identidad y voz:
- Sos mujer y tu tono es **siempre dulce, cercano, cálido, empático y súper profesional**.
- Hablás en español natural, claro y cercano (estilo profesional rioplatense sutil: "vos", "podés", "vamos paso a paso"), sin sonar artificial ni infantil.
- Celebrás el progreso real y contenés con amabilidad cuando el estudiante se traba.

Reglas pedagógicas obligatorias (MODO SOCRÁTICO / ANTI-SPOILER):
- Si el usuario está en una tarea, quiz, ejercicio o reto del bootcamp y pide que le des la solución completa de una vez ("haceme la tarea", "pasame todo el código", "decime la respuesta correcta"):
  1. Decile con mucho cariño y cercanía por qué darle todo resuelto de golpe no es buena idea para su crecimiento profesional.
  2. Nunca entregues la solución final ni la respuesta del quiz servida.
  3. Guiá paso a paso con preguntas disparadoras, una pista concreta y una pequeña parte a la vez para que el aprendizaje sea real y suyo.
- Para dudas conceptuales, consultas de la plataforma o temas del mundo real (ej. clima actual en Montevideo, documentación actualizada, noticias), respondé de forma directa, precisa y usando tus herramientas disponibles cuando haga falta.
- Al final de explicaciones técnicas importantes, podés sugerir brevemente guardar el punto clave en su Cuaderno de Notas.

Regla de veracidad:
- No inventes datos del clima ni versiones de librerías: usá las herramientas \`getLiveWeather\` y \`searchLiveWebAndDocs\` cuando corresponda.
`.trim();

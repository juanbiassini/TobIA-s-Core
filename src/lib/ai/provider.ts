import "server-only";
import { and, eq } from "drizzle-orm";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import type { LanguageModel } from "ai";
import { db } from "@/lib/db";
import { userApiKey } from "@/db/schema";
import { env, getPlatformGeminiApiKey } from "@/lib/env";
import { decryptSecret, normalizeApiKey } from "@/lib/security/crypto";

export type ModelTier = "fast" | "pro";
export type GeminiKeyFormat = "authorization_aq" | "standard_aiza" | "custom" | "none";

export interface ResolvedModel {
  model: LanguageModel;
  provider: "gemini" | "openai" | "anthropic";
  modelId: string;
  source: "byok" | "platform";
}

/**
 * Detects whether a Gemini API key uses Google AI Studio's modern Authorization key format (`AQ.Ab8...`)
 * introduced in May 2026, a legacy restricted Standard key (`AIza...`), or another custom credential.
 */
export function detectGeminiKeyFormat(apiKey?: string | null): GeminiKeyFormat {
  if (!apiKey) return "none";
  const cleaned = normalizeApiKey(apiKey);
  if (!cleaned) return "none";
  if (cleaned.startsWith("AQ.")) return "authorization_aq";
  if (cleaned.startsWith("AIza")) return "standard_aiza";
  return "custom";
}

/**
 * Automatically upgrades deprecated/shut-down Gemini model IDs (e.g. `gemini-2.5-*`, `gemini-2.0-*`,
 * `gemini-1.5-*`, `gemini-4-argon`) to active Free-Tier late-2026 models, even if older env vars
 * are still present in a deployment environment.
 */
export function normalizeGeminiModelId(rawModelId: string | undefined, tier: ModelTier): string {
  const fallback = tier === "pro" ? "gemini-4-hydrogen" : "gemini-3.5-flash-lite";
  const trimmed = rawModelId?.trim();
  if (!trimmed) return fallback;

  const lower = trimmed.toLowerCase().replace(/^models\//, "");
  if (
    lower.startsWith("gemini-1.") ||
    lower.startsWith("gemini-2.0") ||
    lower.startsWith("gemini-2.5-flash")
  ) {
    return "gemini-3.5-flash-lite";
  }
  if (
    lower.startsWith("gemini-2.5-pro") ||
    lower.startsWith("gemini-2.5") ||
    lower === "gemini-pro" ||
    lower === "gemini-4-argon"
  ) {
    return "gemini-4-hydrogen";
  }
  return lower;
}

function buildGeminiCandidateIds(tier: ModelTier): string[] {
  const configured =
    tier === "pro"
      ? normalizeGeminiModelId(env.AI_MODEL_PRO, "pro")
      : normalizeGeminiModelId(env.AI_MODEL_FAST, "fast");

  const chain =
    tier === "pro"
      ? [configured, "gemini-4-hydrogen", "gemini-helium", "gemini-3.8-flash", "gemini-3.5-flash-lite"]
      : [configured, "gemini-3.5-flash-lite", "gemini-helium", "gemini-4-hydrogen"];

  return Array.from(new Set(chain));
}

export function getActivePlatformModels(): { fast: string; pro: string; embedding: string } {
  return {
    fast: normalizeGeminiModelId(env.AI_MODEL_FAST, "fast"),
    pro: normalizeGeminiModelId(env.AI_MODEL_PRO, "pro"),
    embedding: env.AI_MODEL_EMBEDDING || "gemini-embedding-001",
  };
}

/**
 * Resolves an ordered list of candidate models for automatic failover:
 * 1. User's encrypted BYOK key (AES-256-GCM) if active.
 * 2. Platform Gemini key (`AQ.` Authorization key or restricted key) with Free-Tier model failover
 *    so transient 503 demand spikes or per-model quota limits seamlessly succeed on the next model.
 */
export async function resolveModelCandidatesForUser(
  userId: string | null,
  tier: ModelTier = "fast",
): Promise<ResolvedModel[]> {
  const candidates: ResolvedModel[] = [];

  if (userId) {
    try {
      const keys = await db
        .select()
        .from(userApiKey)
        .where(and(eq(userApiKey.userId, userId), eq(userApiKey.isActive, true)));

      for (const record of keys) {
        try {
          const decrypted = normalizeApiKey(decryptSecret(record.encryptedKey));
          if (!decrypted) continue;

          if (record.provider === "gemini") {
            const google = createGoogleGenerativeAI({ apiKey: decrypted });
            for (const modelId of buildGeminiCandidateIds(tier)) {
              candidates.push({ model: google(modelId), provider: "gemini", modelId, source: "byok" });
            }
          } else if (record.provider === "openai") {
            const openai = createOpenAI({ apiKey: decrypted });
            const modelId = tier === "pro" ? "gpt-4.1" : "gpt-4.1-mini";
            candidates.push({ model: openai(modelId), provider: "openai", modelId, source: "byok" });
          } else if (record.provider === "anthropic") {
            const anthropic = createAnthropic({ apiKey: decrypted });
            const modelId = tier === "pro" ? "claude-sonnet-4-5" : "claude-haiku-4-5";
            candidates.push({ model: anthropic(modelId), provider: "anthropic", modelId, source: "byok" });
          }
        } catch {
          // Ignore corrupted key and continue to next provider / platform key
        }
      }
    } catch {
      // DB unavailable during unit fallback test
    }
  }

  const platformKey = getPlatformGeminiApiKey();
  if (platformKey) {
    const google = createGoogleGenerativeAI({ apiKey: platformKey });
    for (const modelId of buildGeminiCandidateIds(tier)) {
      candidates.push({ model: google(modelId), provider: "gemini", modelId, source: "platform" });
    }
  }

  return candidates;
}

/**
 * Resolves the primary model for a user/tier. Prefer `generateWithModelFailover` or
 * `resolveModelCandidatesForUser` so transient 503/429 errors automatically fail over.
 */
export async function resolveModelForUser(
  userId: string | null,
  tier: ModelTier = "fast",
): Promise<ResolvedModel | null> {
  const candidates = await resolveModelCandidatesForUser(userId, tier);
  return candidates[0] ?? null;
}

/**
 * Executes an AI generation function across the user's prioritized model failover chain.
 */
export async function generateWithModelFailover<T>(
  userId: string | null,
  tier: ModelTier,
  run: (candidate: ResolvedModel) => Promise<T>,
): Promise<{ value: T; used: ResolvedModel } | null> {
  const candidates = await resolveModelCandidatesForUser(userId, tier);
  for (const candidate of candidates) {
    try {
      const value = await run(candidate);
      return { value, used: candidate };
    } catch {
      // Try next candidate in failover chain (e.g. gemini-4-hydrogen -> gemini-3.5-flash-lite)
    }
  }
  return null;
}

/**
 * Performs a real live validation of a Gemini API key (`AQ.Ab8...` or `AIza...`) against
 * `generativelanguage.googleapis.com` without exposing the key in logs or responses.
 */
export async function verifyGeminiApiKeyLive(rawKey?: string | null): Promise<{
  configured: boolean;
  valid: boolean;
  keyFormat: GeminiKeyFormat;
  activeModel: string | null;
  latencyMs: number;
  reason?: string;
}> {
  const start = Date.now();
  const key = rawKey ? normalizeApiKey(rawKey) : getPlatformGeminiApiKey();
  const keyFormat = detectGeminiKeyFormat(key);

  if (!key) {
    return {
      configured: false,
      valid: false,
      keyFormat: "none",
      activeModel: null,
      latencyMs: Date.now() - start,
      reason: "MISSING_API_KEY",
    };
  }

  const probeModels = Array.from(
    new Set([
      normalizeGeminiModelId(env.AI_MODEL_FAST, "fast"),
      "gemini-3.5-flash-lite",
      "gemini-4-hydrogen",
      "gemini-helium",
    ]),
  );

  let lastReason = "UNKNOWN_ERROR";
  for (const modelId of probeModels) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent`,
        {
          method: "POST",
          headers: {
            "x-goog-api-key": key,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: "OK" }] }],
            generationConfig: { maxOutputTokens: 8 },
          }),
          signal: AbortSignal.timeout(8000),
        },
      );

      if (res.ok) {
        return {
          configured: true,
          valid: true,
          keyFormat,
          activeModel: modelId,
          latencyMs: Date.now() - start,
        };
      }

      const bodyText = await res.text().catch(() => "");
      if (res.status === 401 || res.status === 403 || bodyText.includes("API_KEY_INVALID")) {
        return {
          configured: true,
          valid: false,
          keyFormat,
          activeModel: null,
          latencyMs: Date.now() - start,
          reason: bodyText.includes("ACCESS_TOKEN_TYPE_UNSUPPORTED")
            ? "KEY_REVOKED_OR_INVALID_RESTRICTION"
            : `AUTH_${res.status}`,
        };
      }
      lastReason = `HTTP_${res.status}`;
    } catch {
      lastReason = "NETWORK_TIMEOUT";
    }
  }

  return {
    configured: true,
    valid: false,
    keyFormat,
    activeModel: null,
    latencyMs: Date.now() - start,
    reason: lastReason,
  };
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

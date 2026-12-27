import "server-only";
import { z } from "zod";

/**
 * Strips accidental whitespace, newlines, or wrapping quotes often pasted into .env / Vercel UI.
 */
export function cleanEnvSecret(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned.length > 0 ? cleaned : undefined;
}

/**
 * Centralised, validated server environment.
 *
 * Supports Google AI Studio's new Authorization API keys (`AQ.Ab8...`, default since May 2026)
 * as well as restricted Standard keys, across `GOOGLE_GENERATIVE_AI_API_KEY`, `GEMINI_API_KEY`,
 * or `GOOGLE_API_KEY`.
 */
const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  // App
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),

  // Database (Neon / Supabase / local Docker — PostgreSQL 16+ with pgvector)
  DATABASE_URL: z.string().min(1).default("postgres://tobias:tobias@localhost:5432/tobias_core"),

  // Auth (Better Auth)
  BETTER_AUTH_SECRET: z.string().min(32).default("dev-only-secret-change-me-dev-only-secret-change-me"),
  BETTER_AUTH_URL: z.string().url().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  AUTH_GITHUB_ID: z.string().optional(),
  AUTH_GITHUB_SECRET: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  AUTH_GOOGLE_ID: z.string().optional(),
  AUTH_GOOGLE_SECRET: z.string().optional(),

  // BYOK encryption — 32 bytes, base64 encoded (openssl rand -base64 32)
  ENCRYPTION_KEY: z.string().min(40).default("ZGV2LW9ubHktZW5jcnlwdGlvbi1rZXktMzJieXRlcyE="),

  // AI (Google AI Studio Free Tier — supports AQ. Authorization keys & legacy restricted keys)
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  GOOGLE_API_KEY: z.string().optional(),
  AI_MODEL_FAST: z.string().default("gemini-3.5-flash-lite"),
  AI_MODEL_PRO: z.string().default("gemini-4-hydrogen"),
  AI_MODEL_EMBEDDING: z.string().default("gemini-embedding-001"),

  // Email (Resend) + optional site owner signup notification
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default("TobIA's Core <onboarding@resend.dev>"),
  OWNER_NOTIFY_EMAIL: z.string().optional(),

  // Object storage (Cloudflare R2 / any S3-compatible). Falls back to local disk / inline data URL.
  S3_ENDPOINT: z.string().optional(),
  S3_REGION: z.string().default("auto"),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  S3_PUBLIC_URL: z.string().optional(),
});

const parsed = serverSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables", z.treeifyError(parsed.error));
  throw new Error("Invalid environment variables");
}

export const env = parsed.data;

export function getGithubOAuthConfig(): { clientId: string; clientSecret: string } | null {
  const clientId =
    cleanEnvSecret(process.env.GITHUB_CLIENT_ID ?? env.GITHUB_CLIENT_ID) ??
    cleanEnvSecret(process.env.AUTH_GITHUB_ID ?? env.AUTH_GITHUB_ID);
  const clientSecret =
    cleanEnvSecret(process.env.GITHUB_CLIENT_SECRET ?? env.GITHUB_CLIENT_SECRET) ??
    cleanEnvSecret(process.env.AUTH_GITHUB_SECRET ?? env.AUTH_GITHUB_SECRET);
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export function getGoogleOAuthConfig(): { clientId: string; clientSecret: string } | null {
  const clientId =
    cleanEnvSecret(process.env.GOOGLE_CLIENT_ID ?? env.GOOGLE_CLIENT_ID) ??
    cleanEnvSecret(process.env.AUTH_GOOGLE_ID ?? env.AUTH_GOOGLE_ID);
  const clientSecret =
    cleanEnvSecret(process.env.GOOGLE_CLIENT_SECRET ?? env.GOOGLE_CLIENT_SECRET) ??
    cleanEnvSecret(process.env.AUTH_GOOGLE_SECRET ?? env.AUTH_GOOGLE_SECRET);
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

export function getPlatformGeminiApiKey(): string | undefined {
  return (
    cleanEnvSecret(process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? env.GOOGLE_GENERATIVE_AI_API_KEY) ??
    cleanEnvSecret(process.env.GOOGLE_API_KEY ?? env.GOOGLE_API_KEY) ??
    cleanEnvSecret(process.env.GEMINI_API_KEY ?? env.GEMINI_API_KEY)
  );
}

export function getResendApiKey(): string | undefined {
  return cleanEnvSecret(process.env.RESEND_API_KEY ?? env.RESEND_API_KEY);
}

export function getEmailFrom(): string {
  return cleanEnvSecret(process.env.EMAIL_FROM ?? env.EMAIL_FROM) ?? "TobIA's Core <onboarding@resend.dev>";
}

export function getOwnerNotifyEmail(): string | undefined {
  const v = cleanEnvSecret(process.env.OWNER_NOTIFY_EMAIL ?? env.OWNER_NOTIFY_EMAIL);
  return v && v.includes("@") ? v : undefined;
}

export const features = {
  get github() {
    return Boolean(getGithubOAuthConfig());
  },
  get google() {
    return Boolean(getGoogleOAuthConfig());
  },
  get ai() {
    return Boolean(getPlatformGeminiApiKey());
  },
  get email() {
    return Boolean(getResendApiKey());
  },
  objectStorage: Boolean(env.S3_ENDPOINT && env.S3_BUCKET && env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY),
};

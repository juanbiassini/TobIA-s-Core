import "server-only";
import { z } from "zod";

/**
 * Centralised, validated server environment.
 *
 * Every optional integration degrades gracefully: the platform boots with only
 * DATABASE_URL + BETTER_AUTH_SECRET + ENCRYPTION_KEY, and features light up as
 * keys are added (OAuth providers, Gemini, Resend, R2...).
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
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),

  // BYOK encryption — 32 bytes, base64 encoded (openssl rand -base64 32)
  ENCRYPTION_KEY: z.string().min(40).default("ZGV2LW9ubHktZW5jcnlwdGlvbi1rZXktMzJieXRlcyE="),

  // AI
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().optional(),
  AI_MODEL_FAST: z.string().default("gemini-2.5-flash"),
  AI_MODEL_PRO: z.string().default("gemini-2.5-pro"),
  AI_MODEL_EMBEDDING: z.string().default("gemini-embedding-001"),

  // Email (Resend)
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default("TobIA's Core <onboarding@resend.dev>"),

  // Object storage (Cloudflare R2 / any S3-compatible). Falls back to local disk.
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

export const features = {
  github: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
  google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
  ai: Boolean(env.GOOGLE_GENERATIVE_AI_API_KEY),
  email: Boolean(env.RESEND_API_KEY),
  objectStorage: Boolean(env.S3_ENDPOINT && env.S3_BUCKET && env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY),
} as const;

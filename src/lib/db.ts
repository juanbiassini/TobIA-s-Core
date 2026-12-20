import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "@/lib/env";
import * as schema from "@/db/schema";

/**
 * Single pooled PostgreSQL client, reused across hot reloads in development
 * and across invocations of a warm serverless instance in production.
 * Works with Neon (pooled URL), Supabase (pooler) and local Docker.
 */
const globalForDb = globalThis as unknown as { pgClient?: ReturnType<typeof postgres> };

const client =
  globalForDb.pgClient ??
  postgres(env.DATABASE_URL, {
    max: env.NODE_ENV === "production" ? 5 : 10,
    prepare: false, // required for transaction-mode poolers (Neon / Supabase)
    idle_timeout: 20,
  });

if (env.NODE_ENV !== "production") globalForDb.pgClient = client;

export const db = drizzle(client, { schema, casing: "snake_case" });
export type Database = typeof db;

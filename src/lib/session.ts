import "server-only";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { userProfile } from "@/db/schema";

export async function getOptionalSession() {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch {
    return null;
  }
}

export async function requireUser() {
  const session = await getOptionalSession();
  if (!session?.user) {
    redirect("/login");
  }
  return session;
}

export async function requireApiUser() {
  const session = await getOptionalSession();
  if (!session?.user) {
    return null;
  }
  return session;
}

export async function getUserWithProfile(userId: string) {
  const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, userId)).limit(1);
  return profile ?? null;
}

export function slugifyUsername(input: string): string {
  const cleaned = input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return cleaned || "builder";
}

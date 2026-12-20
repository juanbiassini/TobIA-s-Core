import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { interviewSession, userProfile } from "@/db/schema";
import { requireUser } from "@/lib/session";
import {
  InterviewsClient,
  type InterviewRole,
  type InterviewSessionItem,
} from "@/components/bootcamp/interviews-client";

export const metadata = { title: "Entrevistas IA — Simulador Técnico" };

function mapDefaultRole(role?: string | null): InterviewRole {
  if (role === "Frontend" || role === "Backend" || role === "Full Stack" || role === "AI Engineer") {
    return role;
  }
  return "Full Stack";
}

export default async function InterviewsPage() {
  const session = await requireUser();

  const [rows, [profile]] = await Promise.all([
    db
      .select()
      .from(interviewSession)
      .where(eq(interviewSession.userId, session.user.id))
      .orderBy(desc(interviewSession.updatedAt)),
    db
      .select({ targetRole: userProfile.targetRole })
      .from(userProfile)
      .where(eq(userProfile.userId, session.user.id))
      .limit(1),
  ]);

  const serializedSessions: InterviewSessionItem[] = rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    role: row.role,
    difficulty: row.difficulty,
    status: row.status,
    messages: row.messages,
    liveCode: row.liveCode,
    rubric: row.rubric ?? null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  return (
    <InterviewsClient
      initialSessions={serializedSessions}
      defaultRole={mapDefaultRole(profile?.targetRole)}
    />
  );
}

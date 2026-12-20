import { desc, eq } from "drizzle-orm";
import { LabClient, type CodeReviewSubmissionDTO } from "@/components/bootcamp/lab-client";
import { codeReviewSubmission } from "@/db/schema";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Lab & AI Code Reviewer" };

export default async function BootcampLabPage() {
  const session = await requireUser();

  const rows = await db
    .select()
    .from(codeReviewSubmission)
    .where(eq(codeReviewSubmission.userId, session.user.id))
    .orderBy(desc(codeReviewSubmission.createdAt))
    .limit(12);

  const initialSubmissions: CodeReviewSubmissionDTO[] = rows.map((row) => ({
    id: row.id,
    title: row.title,
    language: row.language,
    sourceUrl: row.sourceUrl,
    code: row.code,
    score: row.score,
    summary: row.summary,
    issues: row.issues,
    positives: row.positives,
    createdAt: row.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Práctica Guiada &amp; Calidad de Producción
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Lab &amp; AI Code Reviewer</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Someté tus Pull Requests a un Tech Lead exigente con detección de riesgos OWASP y practicá retos de
          ingeniería por niveles.
        </p>
      </div>

      <LabClient initialSubmissions={initialSubmissions} />
    </div>
  );
}

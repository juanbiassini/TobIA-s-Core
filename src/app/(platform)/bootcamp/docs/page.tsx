import { asc, desc, eq } from "drizzle-orm";
import {
  DocsClient,
  type CurriculumUpdateDTO,
  type DocChunkDTO,
} from "@/components/bootcamp/docs-client";
import { curriculumUpdate, docChunk, userUpdateRead } from "@/db/schema";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Docs RAG & Actualizaciones Delta" };

export default async function BootcampDocsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await requireUser();
  const { tab } = await searchParams;

  const docsRows = await db
    .select({
      id: docChunk.id,
      slug: docChunk.slug,
      technology: docChunk.technology,
      versionLabel: docChunk.versionLabel,
      title: docChunk.title,
      sourceUrl: docChunk.sourceUrl,
      content: docChunk.content,
      tags: docChunk.tags,
    })
    .from(docChunk)
    .orderBy(asc(docChunk.technology), asc(docChunk.title));

  const updateRows = await db
    .select()
    .from(curriculumUpdate)
    .orderBy(asc(curriculumUpdate.phaseNumber), desc(curriculumUpdate.publishedAt));

  const readRows = await db
    .select({ updateId: userUpdateRead.updateId })
    .from(userUpdateRead)
    .where(eq(userUpdateRead.userId, session.user.id));

  const readIds = new Set(readRows.map((r) => r.updateId));

  const initialDocs: DocChunkDTO[] = docsRows;
  const initialUpdates: CurriculumUpdateDTO[] = updateRows.map((u) => ({
    id: u.id,
    slug: u.slug,
    lessonSlug: u.lessonSlug,
    phaseNumber: u.phaseNumber,
    technology: u.technology,
    versionLabel: u.versionLabel,
    title: u.title,
    summary: u.summary,
    deltaMarkdown: u.deltaMarkdown,
    estimatedMinutes: u.estimatedMinutes,
    publishedAt: u.publishedAt.toISOString(),
    read: readIds.has(u.id),
  }));

  const initialTab = tab === "updates" ? "updates" : "rag";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Documentación Curada &amp; Delta Learning
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Docs RAG &amp; Actualizaciones Delta</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Consultá documentación oficial indexada con <code className="font-mono text-foreground">pgvector</code> para
          evitar sintaxis deprecada y revisá solo los cambios delta de cada versión.
        </p>
      </div>

      <DocsClient initialDocs={initialDocs} initialUpdates={initialUpdates} initialTab={initialTab} />
    </div>
  );
}

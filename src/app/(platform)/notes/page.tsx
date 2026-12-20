import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { knowledgeNote } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { NotesClient, type KnowledgeNoteItem } from "@/components/notes/notes-client";

export const metadata = { title: "Cuaderno de Notas y Conocimiento — Second Brain" };

export default async function NotesPage() {
  const session = await requireUser();

  const rows = await db
    .select()
    .from(knowledgeNote)
    .where(eq(knowledgeNote.userId, session.user.id))
    .orderBy(desc(knowledgeNote.updatedAt));

  const serializedNotes: KnowledgeNoteItem[] = rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    title: row.title,
    contentMarkdown: row.contentMarkdown,
    sourceType: row.sourceType,
    sourceRef: row.sourceRef ?? null,
    tags: row.tags,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));

  return <NotesClient initialNotes={serializedNotes} />;
}

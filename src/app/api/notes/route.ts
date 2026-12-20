import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { knowledgeNote } from "@/db/schema";
import { requireApiUser } from "@/lib/session";

const createSchema = z.object({
  title: z.string().min(1).max(200),
  contentMarkdown: z.string().min(1).max(50000),
  sourceType: z.enum(["alis_bootcamp", "alis_venture", "manual", "lesson"]).default("manual"),
  sourceRef: z.string().max(200).optional().nullable(),
  tags: z.array(z.string().max(40)).max(12).default([]),
});

const patchSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200).optional(),
  contentMarkdown: z.string().min(1).max(50000).optional(),
  tags: z.array(z.string().max(40)).max(12).optional(),
});

export async function GET() {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const notes = await db
    .select()
    .from(knowledgeNote)
    .where(eq(knowledgeNote.userId, session.user.id))
    .orderBy(desc(knowledgeNote.updatedAt));

  return Response.json({ notes });
}

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = createSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Nota inválida" }, { status: 400 });

  const [created] = await db
    .insert(knowledgeNote)
    .values({
      id: nanoid(),
      userId: session.user.id,
      title: parsed.data.title,
      contentMarkdown: parsed.data.contentMarkdown,
      sourceType: parsed.data.sourceType,
      sourceRef: parsed.data.sourceRef ?? null,
      tags: parsed.data.tags,
    })
    .returning();

  return Response.json({ note: created }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Datos inválidos" }, { status: 400 });

  const [updated] = await db
    .update(knowledgeNote)
    .set({
      ...(parsed.data.title !== undefined && { title: parsed.data.title }),
      ...(parsed.data.contentMarkdown !== undefined && { contentMarkdown: parsed.data.contentMarkdown }),
      ...(parsed.data.tags !== undefined && { tags: parsed.data.tags }),
    })
    .where(and(eq(knowledgeNote.id, parsed.data.id), eq(knowledgeNote.userId, session.user.id)))
    .returning();

  if (!updated) return Response.json({ error: "Nota no encontrada" }, { status: 404 });
  return Response.json({ note: updated });
}

export async function DELETE(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return Response.json({ error: "Falta id" }, { status: 400 });

  await db
    .delete(knowledgeNote)
    .where(and(eq(knowledgeNote.id, id), eq(knowledgeNote.userId, session.user.id)));

  return Response.json({ ok: true });
}

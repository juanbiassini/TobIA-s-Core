import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { bootcampProject, userProject } from "@/db/schema";
import { requireApiUser, slugifyUsername } from "@/lib/session";

const createSchema = z.object({
  title: z.string().min(2).max(120),
  tagline: z.string().min(2).max(220),
  description: z.string().max(3000).default(""),
  stack: z.array(z.string().max(40)).max(12).default([]),
  repoUrl: z.string().url().optional().or(z.literal("")),
  demoUrl: z.string().url().optional().or(z.literal("")),
  status: z.enum(["pending", "in_progress", "completed"]).default("completed"),
  featuredInPortfolio: z.boolean().default(true),
});

const restoreSchema = z.object({
  action: z.literal("restore_catalog"),
});

const patchSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(2).max(120).optional(),
  tagline: z.string().min(2).max(240).optional(),
  description: z.string().max(3000).optional(),
  stack: z.array(z.string().max(40)).max(12).optional(),
  status: z.enum(["pending", "in_progress", "completed"]).optional(),
  repoUrl: z.string().max(300).optional().nullable(),
  demoUrl: z.string().max(300).optional().nullable(),
  featuredInPortfolio: z.boolean().optional(),
  architectureSummary: z.string().max(5000).optional().nullable(),
  resetGeneratedArtifacts: z.boolean().optional(),
});

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json().catch(() => ({}));

  const restoreParsed = restoreSchema.safeParse(body);
  if (restoreParsed.success) {
    const catalog = await db.select().from(bootcampProject);
    const existing = await db
      .select({ slug: userProject.slug, bootcampProjectId: userProject.bootcampProjectId })
      .from(userProject)
      .where(eq(userProject.userId, session.user.id));

    const existingSlugs = new Set(existing.map((e) => e.slug));
    const existingCatalogIds = new Set(existing.map((e) => e.bootcampProjectId).filter(Boolean));
    let restored = 0;

    for (const item of catalog) {
      if (existingSlugs.has(item.slug) || existingCatalogIds.has(item.id)) continue;
      await db
        .insert(userProject)
        .values({
          id: nanoid(),
          userId: session.user.id,
          bootcampProjectId: item.id,
          slug: item.slug,
          title: item.title,
          tagline: item.tagline,
          description: item.businessProblem,
          status: "pending",
          isExternal: false,
          featuredInPortfolio: false,
          stack: item.stack,
          prdMarkdown: item.samplePrd,
          architectureSummary: item.sampleArchitectureNotes,
        })
        .onConflictDoNothing();
      restored += 1;
    }

    const projects = await db.select().from(userProject).where(eq(userProject.userId, session.user.id));
    return Response.json({ restored, projects });
  }

  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Revisá los campos del proyecto." }, { status: 400 });

  const slug = `${slugifyUsername(parsed.data.title)}-${nanoid(4).toLowerCase()}`;
  const [created] = await db
    .insert(userProject)
    .values({
      id: nanoid(),
      userId: session.user.id,
      slug,
      title: parsed.data.title,
      tagline: parsed.data.tagline,
      description: parsed.data.description,
      status: parsed.data.status,
      isExternal: true,
      featuredInPortfolio: parsed.data.featuredInPortfolio,
      stack: parsed.data.stack,
      repoUrl: parsed.data.repoUrl || null,
      demoUrl: parsed.data.demoUrl || null,
      completedAt: parsed.data.status === "completed" ? new Date() : null,
    })
    .returning();

  return Response.json({ project: created }, { status: 201 });
}

export async function PATCH(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = patchSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return Response.json({ error: "Datos inválidos" }, { status: 400 });

  const autoFeatured =
    parsed.data.featuredInPortfolio !== undefined
      ? parsed.data.featuredInPortfolio
      : parsed.data.status === "in_progress" || parsed.data.status === "completed"
        ? true
        : parsed.data.status === "pending"
          ? false
          : undefined;

  const [updated] = await db
    .update(userProject)
    .set({
      ...(parsed.data.title !== undefined && { title: parsed.data.title }),
      ...(parsed.data.tagline !== undefined && { tagline: parsed.data.tagline }),
      ...(parsed.data.description !== undefined && { description: parsed.data.description }),
      ...(parsed.data.stack !== undefined && { stack: parsed.data.stack }),
      ...(parsed.data.status !== undefined && {
        status: parsed.data.status,
        completedAt: parsed.data.status === "completed" ? new Date() : null,
      }),
      ...(parsed.data.repoUrl !== undefined && { repoUrl: parsed.data.repoUrl || null }),
      ...(parsed.data.demoUrl !== undefined && { demoUrl: parsed.data.demoUrl || null }),
      ...(autoFeatured !== undefined && { featuredInPortfolio: autoFeatured }),
      ...(parsed.data.architectureSummary !== undefined && {
        architectureSummary: parsed.data.architectureSummary,
      }),
      ...(parsed.data.resetGeneratedArtifacts === true && {
        prdMarkdown: null,
        architectureDefenseMarkdown: null,
        architectureFeedback: null,
        seedScript: null,
      }),
    })
    .where(and(eq(userProject.id, parsed.data.id), eq(userProject.userId, session.user.id)))
    .returning();

  if (!updated) return Response.json({ error: "Proyecto no encontrado" }, { status: 404 });
  return Response.json({ project: updated });
}

export async function DELETE(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  let id = searchParams.get("id")?.trim() ?? "";
  if (!id) {
    const body = (await req.json().catch(() => ({}))) as { id?: string };
    id = typeof body.id === "string" ? body.id.trim() : "";
  }
  if (!id) return Response.json({ error: "Falta el ID del proyecto." }, { status: 400 });

  const [deleted] = await db
    .delete(userProject)
    .where(and(eq(userProject.id, id), eq(userProject.userId, session.user.id)))
    .returning({ id: userProject.id });

  if (!deleted) return Response.json({ error: "Proyecto no encontrado" }, { status: 404 });
  return Response.json({ deleted: true, id: deleted.id });
}

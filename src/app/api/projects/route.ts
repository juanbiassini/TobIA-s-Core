import { and, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { z } from "zod";
import { db } from "@/lib/db";
import { userProject } from "@/db/schema";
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

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["pending", "in_progress", "completed"]).optional(),
  repoUrl: z.string().max(300).optional().nullable(),
  demoUrl: z.string().max(300).optional().nullable(),
  featuredInPortfolio: z.boolean().optional(),
  architectureSummary: z.string().max(5000).optional().nullable(),
  tagline: z.string().max(240).optional(),
});

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const parsed = createSchema.safeParse(await req.json().catch(() => ({})));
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
      ...(parsed.data.tagline !== undefined && { tagline: parsed.data.tagline }),
    })
    .where(and(eq(userProject.id, parsed.data.id), eq(userProject.userId, session.user.id)))
    .returning();

  if (!updated) return Response.json({ error: "Proyecto no encontrado" }, { status: 404 });
  return Response.json({ project: updated });
}

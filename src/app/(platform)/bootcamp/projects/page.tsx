import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db } from "@/lib/db";
import { bootcampProject, userProject } from "@/db/schema";
import { ProjectsBoardClient } from "@/components/bootcamp/projects-board-client";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Fábrica de Proyectos Reales" };

export default async function BootcampProjectsPage() {
  const session = await requireUser();
  let projects = await db.select().from(userProject).where(eq(userProject.userId, session.user.id));

  // Auto-provision Day-0 catalog if user skipped onboarding
  if (projects.length === 0) {
    const catalog = await db.select().from(bootcampProject);
    for (const item of catalog) {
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
          featuredInPortfolio: true,
          stack: item.stack,
          prdMarkdown: item.samplePrd,
          architectureSummary: item.sampleArchitectureNotes,
        })
        .onConflictDoNothing();
    }
    projects = await db.select().from(userProject).where(eq(userProject.userId, session.user.id));
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">El Portafolio desde el Día 0</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Fábrica de Proyectos Reales</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Seguí qué proyectos ya lograste y cuáles quedan pendientes. Cada proyecto incluye Generador de PRD, Arquitecto
          de Software Interactivo (SQL/API) y Generador de Datos de Carga &amp; Casos Borde.
        </p>
      </div>

      <ProjectsBoardClient initialProjects={projects} />
    </div>
  );
}

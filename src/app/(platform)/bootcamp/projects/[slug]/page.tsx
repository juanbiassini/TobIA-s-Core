import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { userProject } from "@/db/schema";
import { AlisContextualPanel } from "@/components/alis/alis-contextual-panel";
import { ProjectStudioClient } from "@/components/bootcamp/project-studio-client";
import { requireUser } from "@/lib/session";

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const session = await requireUser();
  const { slug } = await params;

  const [proj] = await db
    .select()
    .from(userProject)
    .where(and(eq(userProject.userId, session.user.id), eq(userProject.slug, slug)))
    .limit(1);

  if (!proj) notFound();

  return (
    <div className="space-y-6">
      <ProjectStudioClient project={proj} />

      <AlisContextualPanel
        contextType="project"
        contextSlug={proj.slug}
        contextTitle={proj.title}
        quickPrompts={[
          "¿Qué caso borde crítico debería contemplar primero?",
          "Ayudame a redactar un bullet de impacto ATS para este proyecto",
        ]}
      />
    </div>
  );
}

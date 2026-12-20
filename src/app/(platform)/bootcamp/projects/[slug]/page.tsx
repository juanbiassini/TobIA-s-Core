import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { userProject } from "@/db/schema";
import { AlisContextualPanel } from "@/components/alis/alis-contextual-panel";
import { ProjectStudioClient } from "@/components/bootcamp/project-studio-client";
import { TechBadge } from "@/components/common/tech-icon";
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
      <div>
        <Link href="/bootcamp/projects" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver a Fábrica de Proyectos
        </Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">{proj.title}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{proj.description || proj.tagline}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {proj.stack.map((s) => (
            <TechBadge key={s} name={s} />
          ))}
        </div>
      </div>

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

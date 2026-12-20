import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, desc, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { venture, ventureEvidence, ventureModule } from "@/db/schema";
import { AlisContextualPanel } from "@/components/alis/alis-contextual-panel";
import { VentureWorkspaceClient } from "@/components/ventures/venture-workspace-client";
import { requireUser } from "@/lib/session";

export default async function VentureDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireUser();
  const { id } = await params;

  const [v] = await db
    .select()
    .from(venture)
    .where(and(eq(venture.id, id), eq(venture.userId, session.user.id)))
    .limit(1);
  if (!v) notFound();

  const modules = await db
    .select()
    .from(ventureModule)
    .where(eq(ventureModule.ventureId, v.id))
    .orderBy(asc(ventureModule.orderIndex));

  const evidences = await db
    .select()
    .from(ventureEvidence)
    .where(eq(ventureEvidence.ventureId, v.id))
    .orderBy(desc(ventureEvidence.createdAt));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/ventures" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver a Emprendimientos
        </Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">{v.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{v.ideaSummary}</p>
      </div>

      <VentureWorkspaceClient
        venture={v}
        initialModules={modules}
        initialEvidences={evidences.map((e) => ({
          ...e,
          createdAt: e.createdAt.toISOString(),
        }))}
      />

      <AlisContextualPanel
        contextType="venture"
        contextSlug={v.id}
        contextTitle={v.name}
        quickPrompts={[
          "Ayudame a validar este emprendimiento con $0 esta semana",
          "¿Qué pregunta difícil debería hacerle a mi primer cliente?",
        ]}
      />
    </div>
  );
}

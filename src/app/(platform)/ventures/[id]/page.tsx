import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, desc, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { venture, ventureEvidence, ventureModule } from "@/db/schema";
import { AlisContextualPanel } from "@/components/alis/alis-contextual-panel";
import { TechIcon } from "@/components/common/tech-icon";
import { Badge } from "@/components/ui/badge";
import { VentureWorkspaceClient } from "@/components/ventures/venture-workspace-client";
import { getArchetypeBlueprint } from "@/lib/venture-archetypes";
import { requireUser } from "@/lib/session";
import { cn } from "@/lib/utils";

function getQuickPromptsForArchetype(archetype: string): string[] {
  if (archetype === "creator_media") {
    return [
      "¿Cómo mejorar la retención de los primeros 30 segundos y el CTR?",
      "Proponeme una estructura de guion y 3 títulos para mi próximo video",
      "¿Qué métricas semanales priorizar antes de monetizar el canal?",
    ];
  }
  if (archetype === "ecommerce_d2c") {
    return [
      "¿Cómo mejorar la conversión de ficha de producto y ticket promedio?",
      "Ayudame a calcular margen unitario real incluyendo envíos",
    ];
  }
  if (archetype === "education_community") {
    return [
      "¿Cómo estructurar una cohorte piloto con alta tasa de finalización?",
      "Ayudame a definir el temario mínimo y formato de feedback",
    ];
  }
  if (archetype === "local_physical") {
    return [
      "¿Qué acciones locales generan reservas recurrentes con bajo presupuesto?",
      "Cómo organizar horarios, costos fijos y reseñas en Google Maps",
    ];
  }
  return [
    "¿Qué experimento de validación de bajo costo conviene ejecutar esta semana?",
    "Ayudame a detectar el principal riesgo operativo o de adopción",
  ];
}

export default async function VentureDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireUser();
  const { id } = await params;

  const [v] = await db
    .select()
    .from(venture)
    .where(and(eq(venture.id, id), eq(venture.userId, session.user.id)))
    .limit(1);
  if (!v) notFound();

  const bp = getArchetypeBlueprint(v.archetype);
  const intakeEntries = Object.entries(v.intakeAnswers ?? {}).filter(([, val]) => Boolean(val?.trim()));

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
      <div className="space-y-2.5">
        <Link href="/ventures" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver a Emprendimientos
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={cn("gap-1.5 text-xs", bp.accentClass)} data-testid="venture-archetype-badge">
            <TechIcon name={bp.iconName} size={13} />
            {bp.shortLabel}
          </Badge>
          <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
            {v.weeklyHours} h/semana
          </Badge>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight">{v.name}</h1>
        <p className="text-sm text-muted-foreground">{v.ideaSummary}</p>
        {intakeEntries.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {intakeEntries.map(([key, val]) => (
              <span
                key={key}
                className="rounded-md border border-border/70 bg-muted/40 px-2.5 py-1 text-[11px] text-foreground/85"
              >
                <span className="font-semibold text-muted-foreground">{key}: </span>
                {val}
              </span>
            ))}
          </div>
        ) : null}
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
        quickPrompts={getQuickPromptsForArchetype(v.archetype)}
      />
    </div>
  );
}

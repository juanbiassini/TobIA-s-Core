import { and, asc, desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { venture, ventureEvidence, ventureModule } from "@/db/schema";
import { AlisContextualPanel } from "@/components/alis/alis-contextual-panel";
import { VentureWorkspaceClient } from "@/components/ventures/venture-workspace-client";
import { requireUser } from "@/lib/session";

function getQuickPromptsForArchetype(archetype: string): string[] {
  switch (archetype) {
    case "creator_media":
      return [
        "¿Cómo mejorar la retención de los primeros 30 segundos y el CTR?",
        "Proponeme una estructura de guion y 3 títulos para mi próximo video",
        "¿Qué métricas semanales priorizar antes de monetizar el canal?",
      ];
    case "ecommerce_d2c":
      return [
        "¿Cómo mejorar la conversión de ficha de producto y ticket promedio?",
        "Ayudame a calcular margen unitario real incluyendo envíos",
      ];
    case "mobile_gaming":
      return [
        "¿Cómo validar el core loop en los primeros 2 minutos de playtest?",
        "Proponeme un plan de devlogs cortos para sumar wishlists/descargas",
      ];
    case "marketplace_platform":
      return [
        "¿Cómo destrabar la liquidez inicial sin dispersar zonas ni categorías?",
        "¿Qué mecanismos evitan que oferta y demanda salten la plataforma?",
      ];
    case "hardware_industrial":
      return [
        "¿Qué riesgos de BOM y proveedores conviene mitigar antes del lote piloto?",
        "¿Cómo estructurar una preventa o carta de intención B2B?",
      ];
    case "health_wellness":
      return [
        "¿Cómo aumentar la adherencia semanal de pacientes o alumnos?",
        "¿Qué límites éticos y disclaimers son indispensables en el onboarding?",
      ];
    case "arts_events":
      return [
        "¿Cómo calcular el punto de equilibrio con buffer de imprevistos?",
        "Armame una estructura breve de media kit / dosier para sponsors",
      ];
    case "nonprofit_impact":
      return [
        "¿Cómo definir una línea base simple para medir impacto antes/después?",
        "¿Cómo estructurar un reporte de transparencia de 1 página para aliados?",
      ];
    case "education_community":
      return [
        "¿Cómo estructurar una cohorte piloto con alta tasa de finalización?",
        "Ayudame a definir el temario mínimo y formato de feedback",
      ];
    case "local_physical":
      return [
        "¿Qué acciones locales generan reservas recurrentes con bajo presupuesto?",
        "Cómo organizar horarios, costos fijos y reseñas en Google Maps",
      ];
    default:
      return [
        "¿Qué experimento de validación de bajo costo conviene ejecutar esta semana?",
        "Ayudame a detectar el principal riesgo operativo o de adopción",
      ];
  }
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

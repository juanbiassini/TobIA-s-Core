"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Infinity as InfinityIcon,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type {
  LeanCanvasData,
  VentureArchetypeId,
  VentureChecklistItem,
  VentureCustomMetric,
  VentureMetrics,
  VentureScenarioTrack,
} from "@/db/schema";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { TechIcon } from "@/components/common/tech-icon";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  VENTURE_ARCHETYPES,
  VENTURE_ARCHETYPE_LIST,
  buildInitialCustomMetrics,
  detectVentureArchetype,
  getArchetypeBlueprint,
} from "@/lib/venture-archetypes";
import { cn } from "@/lib/utils";

interface VentureModuleDTO {
  id: string;
  orderIndex: number;
  cycleNumber: number;
  isEvolutionCycle: boolean;
  title: string;
  objective: string;
  estimatedHours: number;
  status: string;
  actionSteps: VentureChecklistItem[];
  deliverablePrompt: string;
}

interface VentureEvidenceDTO {
  id: string;
  moduleId: string;
  title: string;
  evidenceType: string;
  content: string;
  attachmentUrl: string | null;
  aiVerdict: string;
  aiScore: number;
  aiCritique: string;
  aiNextActions: string[];
  createdAt: string;
}

interface VentureDetailData {
  id: string;
  name: string;
  tagline: string;
  ideaSummary: string;
  targetMarket: string;
  founderSkills: string;
  capitalAvailable: string;
  weeklyHours: number;
  selectedTrack: string;
  estimatedMonthsToLaunch: number;
  status: string;
  archetype?: string;
  intakeAnswers?: Record<string, string>;
  canvasLabels?: Partial<Record<keyof LeanCanvasData, string>>;
  customMetrics?: VentureCustomMetric[];
  scenarios: VentureScenarioTrack[];
  leanCanvas: LeanCanvasData;
  metrics: VentureMetrics;
}

interface VentureDetailProps {
  venture: VentureDetailData;
  initialModules: VentureModuleDTO[];
  initialEvidences: VentureEvidenceDTO[];
}

const VERDICT_META: Record<string, { label: string; style: string }> = {
  on_track: { label: "✓ Por buen camino", style: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400" },
  iterate: { label: "↻ Iterar evidencia", style: "border-amber-500/40 bg-amber-500/10 text-amber-400" },
  pivot: { label: "⚠ Replantear enfoque", style: "border-rose-500/40 bg-rose-500/10 text-rose-400" },
};

const STATUS_LABELS: Record<string, string> = {
  active: "Activo",
  launched: "Lanzado",
  paused: "En pausa",
};

const CANVAS_KEYS: Array<keyof LeanCanvasData> = [
  "problem",
  "solution",
  "uniqueValueProp",
  "customerSegments",
  "channels",
  "unfairAdvantage",
  "keyMetrics",
  "costStructure",
  "revenueStreams",
];

function getEvidencePlaceholders(archetype: string): { title: string; content: string } {
  switch (archetype) {
    case "creator_media":
      return {
        title: "Ej: Guion + retención del episodio piloto #1",
        content: "Pegá enlace al video/canal, CTR de miniatura, retención media (AVD) y comentarios reales de la audiencia...",
      };
    case "ecommerce_d2c":
      return {
        title: "Ej: Prueba de catálogo y margen de envío",
        content: "Registrá visitas, tasa de conversión, margen unitario con envío y consultas reales de compradores...",
      };
    case "mobile_gaming":
      return {
        title: "Ej: Playtest de vertical slice #1",
        content: "Registrá duración de sesión, wishlists/descargas, retención D1/D7 y bloqueos reportados por jugadores...",
      };
    case "marketplace_platform":
      return {
        title: "Ej: Primeros 5 matches concierge",
        content: "Detallá proveedores activos, solicitudes recibidas, tasa de cierre y fricciones de pago o confianza...",
      };
    case "hardware_industrial":
      return {
        title: "Ej: Prueba de campo y tabla BOM v1",
        content: "Subí mediciones del prototipo, costo BOM unitario, incidencias y preventas o cartas de intención...",
      };
    case "health_wellness":
      return {
        title: "Ej: Adherencia semana 2 del grupo piloto",
        content: "Registrá asistencia, cumplimiento de pautas, obstáculos reportados (sin datos privados) y renovaciones...",
      };
    case "arts_events":
      return {
        title: "Ej: Balance preventa primera edición",
        content: "Indicá entradas/copias vendidas, costos reales vs punto de equilibrio y reacción del público...",
      };
    case "nonprofit_impact":
      return {
        title: "Ej: Resultados antes/después piloto local",
        content: "Detallá beneficiarios directos, métrica de impacto medida, costos cubiertos y feedback territorial...",
      };
    case "education_community":
      return {
        title: "Ej: Cohorte piloto y tasa de finalización",
        content: "Describí asistencia, entregables completados, dudas frecuentes y comentarios de participantes...",
      };
    case "local_physical":
      return {
        title: "Ej: Demanda semanal y reservas locales",
        content: "Detallá reservas recibidas, ticket promedio, costos fijos del local y reseñas verificadas...",
      };
    default:
      return {
        title: "Ej: 6 pruebas o entrevistas de validación",
        content: "Pegá los resultados reales, métricas observadas, enlaces o citas textuales de usuarios...",
      };
  }
}

export function VentureWorkspaceClient({
  venture: initialVenture,
  initialModules,
  initialEvidences,
}: VentureDetailProps) {
  const router = useRouter();
  const [venture, setVenture] = React.useState<VentureDetailData>(initialVenture);
  const bp = getArchetypeBlueprint(venture.archetype);
  const placeholders = getEvidencePlaceholders(venture.archetype ?? bp.id);

  const [selectedTrack, setSelectedTrack] = React.useState(initialVenture.selectedTrack);
  const [modules, setModules] = React.useState(initialModules);
  const [evidences, setEvidences] = React.useState(initialEvidences);
  const [activeModId, setActiveModId] = React.useState(initialModules[0]?.id ?? "");

  // Evidence form
  const [evTitle, setEvTitle] = React.useState("");
  const [evType, setEvType] = React.useState<"text" | "screenshot" | "link" | "metrics">("text");
  const [evContent, setEvContent] = React.useState("");
  const [evAttachment, setEvAttachment] = React.useState<string | null>(null);
  const [auditing, setAuditing] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [evolving, setEvolving] = React.useState(false);

  // Domain-adapted custom metrics
  const [customMetrics, setCustomMetrics] = React.useState<VentureCustomMetric[]>(() =>
    initialVenture.customMetrics && initialVenture.customMetrics.length > 0
      ? initialVenture.customMetrics
      : buildInitialCustomMetrics(bp.id),
  );
  const [savingMetrics, setSavingMetrics] = React.useState(false);

  // Edit venture dialog state
  const [editOpen, setEditOpen] = React.useState(false);
  const [editArchetype, setEditArchetype] = React.useState<VentureArchetypeId | "auto">("auto");
  const [editName, setEditName] = React.useState(initialVenture.name);
  const [editIdea, setEditIdea] = React.useState(initialVenture.ideaSummary);
  const [editMarket, setEditMarket] = React.useState(initialVenture.targetMarket);
  const [editSkills, setEditSkills] = React.useState(initialVenture.founderSkills);
  const [editCapital, setEditCapital] = React.useState(initialVenture.capitalAvailable);
  const [editHours, setEditHours] = React.useState(initialVenture.weeklyHours);
  const [editStatus, setEditStatus] = React.useState<"active" | "launched" | "paused">("active");
  const [editIntake, setEditIntake] = React.useState<Record<string, string>>(initialVenture.intakeAnswers ?? {});
  const [savingEdit, setSavingEdit] = React.useState<"save" | "regen" | null>(null);

  // Regenerate & Delete confirmation dialogs
  const [regenConfirmOpen, setRegenConfirmOpen] = React.useState(false);
  const [regeneratingQuick, setRegeneratingQuick] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  // Inline module editor
  const [editingMod, setEditingMod] = React.useState(false);
  const [modDraftTitle, setModDraftTitle] = React.useState("");
  const [modDraftObjective, setModDraftObjective] = React.useState("");
  const [modDraftSteps, setModDraftSteps] = React.useState<VentureChecklistItem[]>([]);
  const [savingMod, setSavingMod] = React.useState(false);

  // Inline canvas editor
  const [editingCanvas, setEditingCanvas] = React.useState(false);
  const [canvasDraft, setCanvasDraft] = React.useState<LeanCanvasData>(initialVenture.leanCanvas);
  const [savingCanvas, setSavingCanvas] = React.useState(false);

  const activeModule = modules.find((m) => m.id === activeModId) ?? modules[0];
  const moduleEvidences = evidences.filter((e) => e.moduleId === activeModule?.id);
  const intakeEntries = Object.entries(venture.intakeAnswers ?? {}).filter(([, val]) => Boolean(val?.trim()));

  const resolvedEditArchetypeId = React.useMemo(
    () =>
      detectVentureArchetype({
        explicit: editArchetype,
        name: editName,
        ideaSummary: editIdea,
        targetMarket: editMarket,
      }),
    [editArchetype, editName, editIdea, editMarket],
  );
  const editBlueprint = VENTURE_ARCHETYPES[resolvedEditArchetypeId];

  const openEditDialog = () => {
    const validArch =
      venture.archetype && venture.archetype in VENTURE_ARCHETYPES
        ? (venture.archetype as VentureArchetypeId)
        : "auto";
    setEditArchetype(validArch);
    setEditName(venture.name);
    setEditIdea(venture.ideaSummary);
    setEditMarket(venture.targetMarket);
    setEditSkills(venture.founderSkills ?? "");
    setEditCapital(venture.capitalAvailable || "$0 USD");
    setEditHours(venture.weeklyHours || 6);
    setEditStatus(
      venture.status === "launched" || venture.status === "paused" ? venture.status : "active",
    );
    setEditIntake({ ...(venture.intakeAnswers ?? {}) });
    setEditOpen(true);
  };

  const applyRegeneratedData = (data: {
    venture: VentureDetailData;
    modules: VentureModuleDTO[];
    evidences: VentureEvidenceDTO[];
  }) => {
    setVenture(data.venture);
    setSelectedTrack(data.venture.selectedTrack);
    setModules(data.modules);
    setEvidences(data.evidences);
    setActiveModId(data.modules[0]?.id ?? "");
    const nextBp = getArchetypeBlueprint(data.venture.archetype);
    setCustomMetrics(
      data.venture.customMetrics && data.venture.customMetrics.length > 0
        ? data.venture.customMetrics
        : buildInitialCustomMetrics(nextBp.id),
    );
    setCanvasDraft(data.venture.leanCanvas);
    setEditingMod(false);
    setEditingCanvas(false);
    router.refresh();
  };

  const handleSaveEdit = async (regenerate: boolean) => {
    if (editName.trim().length < 2 || editIdea.trim().length < 10 || editMarket.trim().length < 2) {
      toast.error("Completá nombre, descripción (mín. 10 caracteres) y mercado/audiencia.");
      return;
    }
    setSavingEdit(regenerate ? "regen" : "save");
    try {
      if (regenerate) {
        const res = await fetch("/api/ai/venture-regenerate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ventureId: venture.id,
            name: editName.trim(),
            ideaSummary: editIdea.trim(),
            targetMarket: editMarket.trim(),
            founderSkills: editSkills.trim(),
            capitalAvailable: editCapital.trim() || "$0 USD",
            weeklyHours: editHours,
            archetype: editArchetype,
            intakeAnswers: editIntake,
          }),
        });
        const data = (await res.json()) as {
          venture?: VentureDetailData;
          modules?: VentureModuleDTO[];
          evidences?: VentureEvidenceDTO[];
          error?: string;
        };
        if (!res.ok || !data.venture || !data.modules) {
          throw new Error(data.error || "No se pudo regenerar el plan.");
        }
        applyRegeneratedData({
          venture: data.venture,
          modules: data.modules,
          evidences: data.evidences ?? [],
        });
        setEditOpen(false);
        toast.success(
          `Proyecto regenerado desde cero (${getArchetypeBlueprint(data.venture.archetype).shortLabel}).`,
        );
      } else {
        const res = await fetch(`/api/ventures/${venture.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "update_details",
            name: editName.trim(),
            ideaSummary: editIdea.trim(),
            targetMarket: editMarket.trim(),
            founderSkills: editSkills.trim(),
            capitalAvailable: editCapital.trim() || "$0 USD",
            weeklyHours: editHours,
            archetype: editArchetype,
            intakeAnswers: editIntake,
            status: editStatus,
          }),
        });
        const data = (await res.json()) as { venture?: VentureDetailData; error?: string };
        if (!res.ok || !data.venture) throw new Error(data.error || "No se pudo actualizar.");
        setVenture(data.venture);
        setEditOpen(false);
        toast.success("Proyecto actualizado correctamente.");
        router.refresh();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error guardando cambios.");
    } finally {
      setSavingEdit(null);
    }
  };

  const handleQuickRegenerate = async () => {
    setRegeneratingQuick(true);
    try {
      const validArch =
        venture.archetype && venture.archetype in VENTURE_ARCHETYPES
          ? (venture.archetype as VentureArchetypeId)
          : "auto";
      const res = await fetch("/api/ai/venture-regenerate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ventureId: venture.id,
          name: venture.name,
          ideaSummary: venture.ideaSummary,
          targetMarket: venture.targetMarket,
          founderSkills: venture.founderSkills ?? "",
          capitalAvailable: venture.capitalAvailable || "$0 USD",
          weeklyHours: venture.weeklyHours || 6,
          archetype: validArch,
          intakeAnswers: venture.intakeAnswers ?? {},
        }),
      });
      const data = (await res.json()) as {
        venture?: VentureDetailData;
        modules?: VentureModuleDTO[];
        evidences?: VentureEvidenceDTO[];
        error?: string;
      };
      if (!res.ok || !data.venture || !data.modules) {
        throw new Error(data.error || "No se pudo regenerar el plan.");
      }
      applyRegeneratedData({
        venture: data.venture,
        modules: data.modules,
        evidences: data.evidences ?? [],
      });
      setRegenConfirmOpen(false);
      toast.success("Plan completo regenerado desde cero.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error regenerando plan.");
    } finally {
      setRegeneratingQuick(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/ventures/${venture.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success(`Proyecto "${venture.name}" eliminado.`);
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/ventures");
    } catch {
      toast.error("No se pudo eliminar el proyecto.");
      setDeleting(false);
    }
  };

  const selectTrack = async (trackId: VentureScenarioTrack["id"]) => {
    setSelectedTrack(trackId);
    try {
      await fetch(`/api/ventures/${venture.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "select_track", selectedTrack: trackId }),
      });
      toast.success("Ruta estratégica actualizada.");
    } catch {
      toast.error("No se pudo actualizar la ruta.");
    }
  };

  const toggleStep = async (modId: string, stepId: string, done: boolean) => {
    setModules((prev) =>
      prev.map((m) =>
        m.id === modId
          ? { ...m, actionSteps: m.actionSteps.map((s) => (s.id === stepId ? { ...s, done } : s)) }
          : m,
      ),
    );
    try {
      await fetch(`/api/ventures/${venture.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle_step", moduleId: modId, stepId, done }),
      });
    } catch {
      toast.error("Error guardando progreso.");
    }
  };

  const startEditModule = () => {
    if (!activeModule) return;
    setModDraftTitle(activeModule.title);
    setModDraftObjective(activeModule.objective);
    setModDraftSteps(activeModule.actionSteps.map((s) => ({ ...s })));
    setEditingMod(true);
  };

  const saveModuleEdits = async () => {
    if (!activeModule) return;
    const cleanedSteps = modDraftSteps.filter((s) => s.label.trim().length > 0);
    if (modDraftTitle.trim().length < 2 || cleanedSteps.length === 0) {
      toast.error("El módulo necesita título y al menos un paso accionable.");
      return;
    }
    setSavingMod(true);
    try {
      const res = await fetch(`/api/ventures/${venture.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_module",
          moduleId: activeModule.id,
          title: modDraftTitle.trim(),
          objective: modDraftObjective.trim(),
          actionSteps: cleanedSteps,
        }),
      });
      const data = (await res.json()) as { module?: VentureModuleDTO };
      if (!res.ok || !data.module) throw new Error();
      setModules((prev) => prev.map((m) => (m.id === data.module!.id ? data.module! : m)));
      setEditingMod(false);
      toast.success("Módulo actualizado.");
    } catch {
      toast.error("No se pudo guardar el módulo.");
    } finally {
      setSavingMod(false);
    }
  };

  const saveCanvasEdits = async () => {
    setSavingCanvas(true);
    try {
      const res = await fetch(`/api/ventures/${venture.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_canvas",
          leanCanvas: canvasDraft,
        }),
      });
      const data = (await res.json()) as { venture?: VentureDetailData };
      if (!res.ok || !data.venture) throw new Error();
      setVenture(data.venture);
      setEditingCanvas(false);
      toast.success("Canvas estratégico actualizado.");
    } catch {
      toast.error("No se pudo guardar el canvas.");
    } finally {
      setSavingCanvas(false);
    }
  };

  const handleUploadEvidence = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "evidences");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string };
      if (!res.ok || !data.url) throw new Error();
      setEvAttachment(data.url);
      setEvType("screenshot");
      toast.success("Evidencia adjuntada.");
    } catch {
      toast.error("Error subiendo archivo.");
    } finally {
      setUploading(false);
    }
  };

  const submitEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModule) return;
    setAuditing(true);
    try {
      const res = await fetch("/api/ai/venture-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ventureId: venture.id,
          moduleId: activeModule.id,
          title: evTitle,
          evidenceType: evType,
          content: evContent,
          attachmentUrl: evAttachment,
        }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { evidence: VentureEvidenceDTO };
      setEvidences((prev) => [data.evidence, ...prev]);
      setEvTitle("");
      setEvContent("");
      setEvAttachment(null);
      toast.success(
        `Auditoría completada: ${VERDICT_META[data.evidence.aiVerdict]?.label ?? "Evaluada"} (${data.evidence.aiScore}/100)`,
      );
      router.refresh();
    } catch {
      toast.error("Error auditando evidencia.");
    } finally {
      setAuditing(false);
    }
  };

  const launchEvolution = async () => {
    setEvolving(true);
    try {
      const res = await fetch(`/api/ventures/${venture.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "launch_evolution_cycle" }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { module: VentureModuleDTO };
      setModules((prev) => [...prev, data.module]);
      setActiveModId(data.module.id);
      toast.success("Nuevo ciclo de evolución continua creado.");
    } catch {
      toast.error("Error iniciando ciclo.");
    } finally {
      setEvolving(false);
    }
  };

  const saveCustomMetrics = async () => {
    setSavingMetrics(true);
    try {
      const res = await fetch(`/api/ventures/${venture.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_custom_metrics", customMetrics }),
      });
      if (!res.ok) throw new Error();
      toast.success("Métricas del proyecto guardadas.");
    } catch {
      toast.error("Error guardando métricas.");
    } finally {
      setSavingMetrics(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Live-reactive Venture Header with Edit / Regenerate / Delete */}
      <div className="space-y-3">
        <Link href="/ventures" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver a Emprendimientos
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className={cn("gap-1.5 text-xs", bp.accentClass)} data-testid="venture-archetype-badge">
                <TechIcon name={bp.iconName} size={13} />
                {bp.shortLabel}
              </Badge>
              <Badge variant="outline" className="font-mono text-xs text-muted-foreground">
                {venture.weeklyHours} h/semana
              </Badge>
              <Badge variant="outline" className="text-xs text-muted-foreground">
                {STATUS_LABELS[venture.status] ?? venture.status}
              </Badge>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight">{venture.name}</h1>
            <p className="text-sm text-muted-foreground">{venture.ideaSummary}</p>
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

          <div className="flex shrink-0 flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={openEditDialog} data-testid="venture-edit-button">
              <Pencil className="mr-1.5 h-3.5 w-3.5" />
              Editar proyecto
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setRegenConfirmOpen(true)}
              data-testid="venture-regenerate-button"
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Regenerar plan
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setDeleteOpen(true)}
              data-testid="venture-delete-button"
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" />
              Eliminar
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="modules" className="space-y-6">
        <TabsList className="flex h-auto flex-wrap gap-1 bg-muted/50 p-1">
          <TabsTrigger value="modules">Módulos y Evidencias ({modules.length})</TabsTrigger>
          <TabsTrigger value="tracks">3 Rutas Multi-Escenario</TabsTrigger>
          <TabsTrigger value="canvas">Canvas Estratégico</TabsTrigger>
          <TabsTrigger value="metrics">Métricas ({bp.shortLabel})</TabsTrigger>
        </TabsList>

        {/* MODULES & AUDIT */}
        <TabsContent value="modules" className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            {modules.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setActiveModId(m.id);
                  setEditingMod(false);
                }}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-xl border p-3.5 text-left transition-colors",
                  activeModule?.id === m.id
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40",
                )}
              >
                <CheckCircle2
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    m.status === "completed" ? "text-emerald-400" : "text-muted-foreground/40",
                  )}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold leading-snug text-foreground">{m.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {m.estimatedHours} h · {m.isEvolutionCycle ? "Evolución Continua" : `Ciclo ${m.cycleNumber}`}
                  </p>
                </div>
              </button>
            ))}

            <Button
              type="button"
              variant="outline"
              className="mt-3 w-full gap-1.5"
              onClick={launchEvolution}
              disabled={evolving}
            >
              {evolving ? <Loader2 className="h-4 w-4 animate-spin" /> : <InfinityIcon className="h-4 w-4 text-sky-400" />}
              Nuevo ciclo de Evolución Continua
            </Button>
          </div>

          {activeModule ? (
            <div className="space-y-6 lg:col-span-8">
              <div className="rounded-2xl border border-border bg-card p-6">
                {editingMod ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-bold text-primary">Editar módulo</h3>
                      <Button type="button" size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditingMod(false)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div>
                      <Label className="text-xs">Título del módulo</Label>
                      <Input value={modDraftTitle} onChange={(e) => setModDraftTitle(e.target.value)} className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-xs">Objetivo</Label>
                      <Textarea value={modDraftObjective} onChange={(e) => setModDraftObjective(e.target.value)} rows={2} className="mt-1" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs">Pasos accionables</Label>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs"
                          onClick={() =>
                            setModDraftSteps((prev) => [
                              ...prev,
                              { id: `step-${Date.now()}`, label: "", done: false },
                            ])
                          }
                        >
                          <Plus className="mr-1 h-3 w-3" />
                          Agregar paso
                        </Button>
                      </div>
                      {modDraftSteps.map((s, idx) => (
                        <div key={s.id} className="flex items-center gap-2">
                          <Input
                            value={s.label}
                            placeholder={`Paso ${idx + 1}`}
                            onChange={(e) =>
                              setModDraftSteps((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)),
                              )
                            }
                          />
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                            onClick={() => setModDraftSteps((prev) => prev.filter((_, i) => i !== idx))}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button type="button" size="sm" variant="outline" onClick={() => setEditingMod(false)}>
                        Cancelar
                      </Button>
                      <Button type="button" size="sm" onClick={saveModuleEdits} disabled={savingMod}>
                        {savingMod ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Save className="mr-1.5 h-3.5 w-3.5" />}
                        Guardar módulo
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-xl font-bold">{activeModule.title}</h2>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{activeModule.estimatedHours} h estimadas</Badge>
                        <Button type="button" size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={startEditModule}>
                          <Pencil className="mr-1 h-3 w-3" />
                          Editar
                        </Button>
                      </div>
                    </div>
                    <p className="mt-1.5 text-sm text-muted-foreground">{activeModule.objective}</p>

                    <div className="mt-5 space-y-2.5">
                      {activeModule.actionSteps.map((step) => (
                        <label
                          key={step.id}
                          className="flex cursor-pointer items-start gap-3 rounded-xl border border-border/70 bg-background/40 px-4 py-3 text-sm"
                        >
                          <Checkbox
                            checked={step.done}
                            onCheckedChange={(v) => toggleStep(activeModule.id, step.id, Boolean(v))}
                            className="mt-0.5"
                          />
                          <span className={cn(step.done && "text-muted-foreground line-through")}>{step.label}</span>
                        </label>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Evidence Audit Form */}
              <form onSubmit={submitEvidence} className="space-y-4 rounded-2xl border border-primary/30 bg-card p-6">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-sky-400" />
                  <h3 className="font-display text-base font-bold">Auditoría Crítica de Evidencias</h3>
                </div>
                <p className="text-xs text-muted-foreground">{activeModule.deliverablePrompt}</p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label>Título de la evidencia</Label>
                    <Input
                      required
                      value={evTitle}
                      onChange={(e) => setEvTitle(e.target.value)}
                      placeholder={placeholders.title}
                      className="mt-1"
                      data-testid="venture-evidence-title"
                    />
                  </div>
                  <div>
                    <Label>Tipo</Label>
                    <select
                      value={evType}
                      onChange={(e) => setEvType(e.target.value as typeof evType)}
                      className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    >
                      <option value="text">Texto / Notas</option>
                      <option value="screenshot">Captura / Foto</option>
                      <option value="link">Enlace / Publicación</option>
                      <option value="metrics">Métricas / Resultados</option>
                    </select>
                  </div>
                </div>

                <div>
                  <Label>Detalle, resultados o métricas observadas</Label>
                  <Textarea
                    required
                    rows={4}
                    value={evContent}
                    onChange={(e) => setEvContent(e.target.value)}
                    placeholder={placeholders.content}
                    className="mt-1"
                    data-testid="venture-evidence-content"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium hover:border-primary/50">
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5 text-primary" />
                    )}
                    {evAttachment ? "Captura adjuntada ✓" : "Subir foto / captura"}
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadEvidence(f);
                      }}
                    />
                  </label>
                  <Button type="submit" disabled={auditing}>
                    {auditing ? (
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="mr-1.5 h-4 w-4" />
                    )}
                    Auditar evidencia con IA
                  </Button>
                </div>
              </form>

              {moduleEvidences.length > 0 ? (
                <div className="space-y-4">
                  {moduleEvidences.map((ev) => {
                    const meta = VERDICT_META[ev.aiVerdict] ?? VERDICT_META.iterate;
                    return (
                      <div key={ev.id} className="space-y-3 rounded-2xl border border-border bg-card p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-bold text-foreground">{ev.title}</h4>
                          <Badge variant="outline" className={meta.style}>
                            {meta.label} · {ev.aiScore}/100
                          </Badge>
                        </div>
                        <MarkdownRenderer content={ev.aiCritique} className="text-sm" />
                        {ev.aiNextActions.length > 0 ? (
                          <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">
                            {ev.aiNextActions.map((a, idx) => (
                              <li key={idx}>{a}</li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}
        </TabsContent>

        {/* 3 SCENARIO TRACKS */}
        <TabsContent value="tracks" className="grid gap-5 md:grid-cols-3">
          {venture.scenarios.map((sc) => {
            const active = selectedTrack === sc.id;
            return (
              <div
                key={sc.id}
                data-testid={`venture-track-${sc.id}`}
                className={cn(
                  "flex flex-col rounded-2xl border p-6 transition-colors",
                  active ? "border-primary bg-primary/8" : "border-border bg-card",
                )}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold">{sc.name}</h3>
                  <Badge variant="outline">{sc.riskLevel}</Badge>
                </div>
                <p className="mt-2 font-mono text-xl font-bold text-sky-400">{sc.initialBudget}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Validar: {sc.timeToValidate} · Monetizar: {sc.timeToMonetize}
                </p>
                <p className="mt-3 text-sm leading-6 text-foreground/85">{sc.summary}</p>
                <ul className="mt-4 list-disc space-y-1.5 pl-4 text-xs text-muted-foreground">
                  {sc.keyMoves.map((km, i) => (
                    <li key={i}>{km}</li>
                  ))}
                </ul>
                <p className="mt-4 text-xs">
                  <strong className="text-foreground">Canal principal:</strong> {sc.firstRevenueChannel}
                </p>
                <div className="mt-auto pt-5">
                  <Button
                    type="button"
                    variant={active ? "default" : "outline"}
                    className="w-full"
                    onClick={() => selectTrack(sc.id)}
                  >
                    {active ? "Ruta activa" : "Elegir esta ruta"}
                  </Button>
                </div>
              </div>
            );
          })}
        </TabsContent>

        {/* DOMAIN-ADAPTED 9-BLOCK STRATEGIC CANVAS */}
        <TabsContent value="canvas" className="rounded-2xl border border-border bg-card p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold">
                Canvas Estratégico ({bp.shortLabel}) — {venture.name}
              </h2>
              <p className="text-xs text-muted-foreground">
                Bloques adaptados al vocabulario y dinámica real de: {bp.label}.
              </p>
            </div>
            {editingCanvas ? (
              <div className="flex gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => setEditingCanvas(false)}>
                  Cancelar
                </Button>
                <Button type="button" size="sm" onClick={saveCanvasEdits} disabled={savingCanvas}>
                  {savingCanvas ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Save className="mr-1.5 h-3.5 w-3.5" />}
                  Guardar Canvas
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setCanvasDraft(venture.leanCanvas);
                  setEditingCanvas(true);
                }}
              >
                <Pencil className="mr-1.5 h-3.5 w-3.5" />
                Editar Canvas
              </Button>
            )}
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {CANVAS_KEYS.map((key) => {
              const label = venture.canvasLabels?.[key] ?? bp.canvasLabels[key];
              const val = editingCanvas ? canvasDraft[key] : venture.leanCanvas[key];
              return (
                <div key={key} className="rounded-xl border border-border/80 bg-background/50 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-sky-400">{label}</p>
                  {editingCanvas ? (
                    <Textarea
                      value={val}
                      rows={3}
                      onChange={(e) => setCanvasDraft((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="mt-2 text-xs"
                    />
                  ) : (
                    <p className="mt-2 text-xs leading-5 text-foreground/90">{val}</p>
                  )}
                </div>
              );
            })}
          </div>
        </TabsContent>

        {/* DOMAIN-ADAPTED KPIs */}
        <TabsContent value="metrics" className="space-y-5 rounded-2xl border border-border bg-card p-6">
          <div>
            <h2 className="font-display text-lg font-bold">Indicadores clave — {bp.shortLabel}</h2>
            <p className="text-xs text-muted-foreground">
              Métricas específicas definidas para evaluar tracción real en {venture.name}.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {customMetrics.map((m, idx) => (
              <div key={m.key} className="rounded-xl border border-border/70 bg-background/40 p-3.5">
                <Label className="text-xs text-muted-foreground">
                  {m.label}
                  {m.unit ? <span className="ml-1 font-mono text-[10px] text-sky-400">({m.unit})</span> : null}
                </Label>
                <Input
                  type="number"
                  min={0}
                  step="any"
                  value={m.value}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setCustomMetrics((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, value: Number.isFinite(val) ? val : 0 } : item)),
                    );
                  }}
                  className="mt-1.5 font-mono"
                />
              </div>
            ))}
          </div>
          <Button type="button" onClick={saveCustomMetrics} disabled={savingMetrics}>
            {savingMetrics ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}
            Guardar métricas
          </Button>
        </TabsContent>
      </Tabs>

      {/* Edit / Regenerate Venture Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Editar o regenerar proyecto desde cero</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label className="text-xs">Categoría ({VENTURE_ARCHETYPE_LIST.length} sectores globales)</Label>
              <div className="mt-1.5 grid max-h-44 grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setEditArchetype("auto")}
                  data-testid="venture-edit-archetype-auto"
                  className={cn(
                    "flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition-colors",
                    editArchetype === "auto"
                      ? "border-primary bg-primary/12 text-foreground"
                      : "border-border bg-background/50 text-muted-foreground hover:border-primary/40",
                  )}
                >
                  <Wand2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span className="truncate">Auto-detectar</span>
                </button>
                {VENTURE_ARCHETYPE_LIST.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`venture-edit-archetype-${item.id}`}
                    onClick={() => setEditArchetype(item.id)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition-colors",
                      editArchetype === item.id
                        ? "border-primary bg-primary/12 text-foreground"
                        : "border-border bg-background/50 text-muted-foreground hover:border-primary/40",
                    )}
                  >
                    <TechIcon name={item.iconName} size={13} />
                    <span className="truncate">{item.shortLabel}</span>
                  </button>
                ))}
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Categoría seleccionada: <strong className="text-foreground">{editBlueprint.label}</strong>
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="vw-name">Nombre del proyecto</Label>
                <Input id="vw-name" value={editName} onChange={(e) => setEditName(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="vw-market">Audiencia / Mercado objetivo</Label>
                <Input id="vw-market" value={editMarket} onChange={(e) => setEditMarket(e.target.value)} className="mt-1" />
              </div>
            </div>

            <div>
              <Label htmlFor="vw-idea">Idea inicial / Descripción</Label>
              <Textarea id="vw-idea" rows={3} value={editIdea} onChange={(e) => setEditIdea(e.target.value)} className="mt-1" />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <Label htmlFor="vw-capital">Capital inicial</Label>
                <Input id="vw-capital" value={editCapital} onChange={(e) => setEditCapital(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="vw-hours">Horas / semana</Label>
                <Input
                  id="vw-hours"
                  type="number"
                  min={2}
                  max={60}
                  value={editHours}
                  onChange={(e) => setEditHours(Math.max(2, Math.min(60, Number(e.target.value) || 6)))}
                  className="mt-1 font-mono"
                />
              </div>
              <div>
                <Label htmlFor="vw-status">Estado</Label>
                <select
                  id="vw-status"
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as typeof editStatus)}
                  className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="active">Activo</option>
                  <option value="launched">Lanzado</option>
                  <option value="paused">En pausa</option>
                </select>
              </div>
            </div>

            <div>
              <Label htmlFor="vw-skills">Habilidades, herramientas o recursos</Label>
              <Input id="vw-skills" value={editSkills} onChange={(e) => setEditSkills(e.target.value)} className="mt-1" />
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 p-3 text-xs text-muted-foreground">
              <strong className="text-amber-400">Guardar cambios</strong> conserva tus módulos y evidencias actuales.{" "}
              <strong className="text-foreground">Guardar y regenerar desde cero</strong> vuelve a generar las 3 rutas,
              el canvas, las métricas y los 7 módulos acorde a la idea editada.
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)} disabled={Boolean(savingEdit)}>
                Cancelar
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => handleSaveEdit(false)}
                disabled={Boolean(savingEdit)}
                data-testid="venture-edit-save-only"
              >
                {savingEdit === "save" ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}
                Guardar cambios
              </Button>
              <Button
                type="button"
                onClick={() => handleSaveEdit(true)}
                disabled={Boolean(savingEdit)}
                data-testid="venture-edit-regenerate"
              >
                {savingEdit === "regen" ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-1.5 h-4 w-4" />
                )}
                Guardar y regenerar desde cero
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Quick Regenerate Confirmation */}
      <AlertDialog open={regenConfirmOpen} onOpenChange={setRegenConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Regenerar el plan desde cero?</AlertDialogTitle>
            <AlertDialogDescription>
              Se volverán a crear las 3 rutas estratégicas, el Canvas, las métricas y los 7 módulos a partir de la idea
              y categoría actual de &ldquo;{venture.name}&rdquo;. Las evidencias previas se reemplazarán.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus disabled={regeneratingQuick}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void handleQuickRegenerate();
              }}
              disabled={regeneratingQuick}
            >
              {regeneratingQuick ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1.5 h-4 w-4" />}
              Regenerar desde cero
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Venture Confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar &ldquo;{venture.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción borra el proyecto, sus módulos, canvas estratégico y evidencias auditadas de forma
              permanente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus disabled={deleting}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              data-testid="venture-delete-confirm"
              onClick={(e) => {
                e.preventDefault();
                void handleConfirmDelete();
              }}
              disabled={deleting}
            >
              {deleting ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Trash2 className="mr-1.5 h-4 w-4" />}
              Eliminar definitivamente
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

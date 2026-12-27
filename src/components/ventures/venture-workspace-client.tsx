"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Infinity as InfinityIcon,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import type {
  LeanCanvasData,
  VentureChecklistItem,
  VentureCustomMetric,
  VentureMetrics,
  VentureScenarioTrack,
} from "@/db/schema";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { buildInitialCustomMetrics, getArchetypeBlueprint } from "@/lib/venture-archetypes";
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

interface VentureDetailProps {
  venture: {
    id: string;
    name: string;
    tagline: string;
    targetMarket: string;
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
  };
  initialModules: VentureModuleDTO[];
  initialEvidences: VentureEvidenceDTO[];
}

const VERDICT_META: Record<string, { label: string; style: string }> = {
  on_track: { label: "✓ Por buen camino", style: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400" },
  iterate: { label: "↻ Iterar evidencia", style: "border-amber-500/40 bg-amber-500/10 text-amber-400" },
  pivot: { label: "⚠ Replantear enfoque", style: "border-rose-500/40 bg-rose-500/10 text-rose-400" },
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
  if (archetype === "creator_media") {
    return {
      title: "Ej: Guion + retención del episodio piloto #1",
      content: "Pegá enlace al video/canal, CTR de miniatura, retención media (AVD) y comentarios reales de la audiencia...",
    };
  }
  if (archetype === "ecommerce_d2c") {
    return {
      title: "Ej: Prueba de catálogo y margen de envío",
      content: "Registrá visitas, tasa de conversión, margen unitario con envío y consultas reales de compradores...",
    };
  }
  if (archetype === "education_community") {
    return {
      title: "Ej: Cohorte piloto y tasa de finalización",
      content: "Describí asistencia, entregables completados, dudas frecuentes y comentarios de participantes...",
    };
  }
  if (archetype === "local_physical") {
    return {
      title: "Ej: Demanda semanal y reservas locales",
      content: "Detallá reservas recibidas, ticket promedio, costos fijos del local y reseñas verificadas...",
    };
  }
  return {
    title: "Ej: 6 pruebas o entrevistas de validación",
    content: "Pegá los resultados reales, métricas observadas, enlaces o citas textuales de usuarios...",
  };
}

export function VentureWorkspaceClient({
  venture,
  initialModules,
  initialEvidences,
}: VentureDetailProps) {
  const router = useRouter();
  const bp = getArchetypeBlueprint(venture.archetype);
  const placeholders = getEvidencePlaceholders(venture.archetype ?? bp.id);

  const [selectedTrack, setSelectedTrack] = React.useState(venture.selectedTrack);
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
    venture.customMetrics && venture.customMetrics.length > 0
      ? venture.customMetrics
      : buildInitialCustomMetrics(bp.id),
  );
  const [savingMetrics, setSavingMetrics] = React.useState(false);

  const activeModule = modules.find((m) => m.id === activeModId) ?? modules[0];
  const moduleEvidences = evidences.filter((e) => e.moduleId === activeModule?.id);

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
              onClick={() => setActiveModId(m.id)}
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold">{activeModule.title}</h2>
                <Badge variant="outline">{activeModule.estimatedHours} h estimadas</Badge>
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
        <div className="mb-4">
          <h2 className="font-display text-lg font-bold">
            Canvas Estratégico ({bp.shortLabel}) — {venture.name}
          </h2>
          <p className="text-xs text-muted-foreground">
            Bloques adaptados al vocabulario y dinámica real de: {bp.label}.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {CANVAS_KEYS.map((key) => {
            const label = venture.canvasLabels?.[key] ?? bp.canvasLabels[key];
            const val = venture.leanCanvas[key];
            return (
              <div key={key} className="rounded-xl border border-border/80 bg-background/50 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-sky-400">{label}</p>
                <p className="mt-2 text-xs leading-5 text-foreground/90">{val}</p>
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
  );
}

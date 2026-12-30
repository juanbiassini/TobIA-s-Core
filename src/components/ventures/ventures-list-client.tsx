"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Rocket,
  Search,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import type { VentureArchetypeId } from "@/db/schema";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import {
  VENTURE_ARCHETYPES,
  VENTURE_ARCHETYPE_LIST,
  detectVentureArchetype,
  getArchetypeBlueprint,
} from "@/lib/venture-archetypes";
import { cn } from "@/lib/utils";

export interface VentureListItem {
  id: string;
  name: string;
  tagline: string;
  ideaSummary: string;
  targetMarket: string;
  founderSkills: string;
  capitalAvailable: string;
  weeklyHours: number;
  archetype?: string;
  intakeAnswers?: Record<string, string>;
  selectedTrack: string;
  estimatedMonthsToLaunch: number;
  status: string;
}

const TRACK_LABELS: Record<string, string> = {
  bootstrap_zero: "Ruta Bootstrap $0",
  low_capital: "Ruta Capital Bajo",
  accelerated: "Ruta Acelerada",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Activo",
  launched: "Lanzado",
  paused: "En pausa",
};

export function VenturesListClient({ initialVentures }: { initialVentures: VentureListItem[] }) {
  const router = useRouter();
  const [ventures, setVentures] = React.useState(initialVentures);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all");

  // Create wizard state
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [creating, setCreating] = React.useState(false);

  const [archetypeChoice, setArchetypeChoice] = React.useState<VentureArchetypeId | "auto">("auto");
  const [name, setName] = React.useState("");
  const [ideaSummary, setIdeaSummary] = React.useState("");
  const [targetMarket, setTargetMarket] = React.useState("");
  const [intakeAnswers, setIntakeAnswers] = React.useState<Record<string, string>>({});
  const [founderSkills, setFounderSkills] = React.useState("");
  const [capitalAvailable, setCapitalAvailable] = React.useState("$0 USD");
  const [weeklyHours, setWeeklyHours] = React.useState(6);

  // Edit dialog state
  const [editingVenture, setEditingVenture] = React.useState<VentureListItem | null>(null);
  const [editArchetype, setEditArchetype] = React.useState<VentureArchetypeId | "auto">("auto");
  const [editName, setEditName] = React.useState("");
  const [editIdea, setEditIdea] = React.useState("");
  const [editMarket, setEditMarket] = React.useState("");
  const [editSkills, setEditSkills] = React.useState("");
  const [editCapital, setEditCapital] = React.useState("$0 USD");
  const [editHours, setEditHours] = React.useState(6);
  const [editStatus, setEditStatus] = React.useState<"active" | "launched" | "paused">("active");
  const [editIntake, setEditIntake] = React.useState<Record<string, string>>({});
  const [savingEdit, setSavingEdit] = React.useState<"save" | "regen" | null>(null);

  // Delete dialog state
  const [deletingVenture, setDeletingVenture] = React.useState<VentureListItem | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const resolvedArchetypeId = React.useMemo(
    () =>
      detectVentureArchetype({
        explicit: archetypeChoice,
        name,
        ideaSummary,
        targetMarket,
      }),
    [archetypeChoice, name, ideaSummary, targetMarket],
  );
  const activeBlueprint = VENTURE_ARCHETYPES[resolvedArchetypeId];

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

  const visibleVentures = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ventures.filter((v) => {
      if (categoryFilter !== "all" && v.archetype !== categoryFilter) return false;
      if (!q) return true;
      return `${v.name} ${v.tagline} ${v.targetMarket} ${v.ideaSummary}`.toLowerCase().includes(q);
    });
  }, [ventures, searchQuery, categoryFilter]);

  const presentCategories = React.useMemo(() => {
    const ids = new Set(ventures.map((v) => v.archetype).filter(Boolean) as string[]);
    return VENTURE_ARCHETYPE_LIST.filter((bp) => ids.has(bp.id));
  }, [ventures]);

  const resetWizard = () => {
    setStep(1);
    setArchetypeChoice("auto");
    setName("");
    setIdeaSummary("");
    setTargetMarket("");
    setIntakeAnswers({});
    setFounderSkills("");
    setCapitalAvailable("$0 USD");
    setWeeklyHours(6);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) resetWizard();
  };

  const openEditDialog = (v: VentureListItem) => {
    setEditingVenture(v);
    const validArch =
      v.archetype && v.archetype in VENTURE_ARCHETYPES ? (v.archetype as VentureArchetypeId) : "auto";
    setEditArchetype(validArch);
    setEditName(v.name);
    setEditIdea(v.ideaSummary);
    setEditMarket(v.targetMarket);
    setEditSkills(v.founderSkills ?? "");
    setEditCapital(v.capitalAvailable || "$0 USD");
    setEditHours(v.weeklyHours || 6);
    setEditStatus(
      v.status === "launched" || v.status === "paused" ? v.status : "active",
    );
    setEditIntake({ ...(v.intakeAnswers ?? {}) });
  };

  const setAnswer = (key: string, value: string) => {
    setIntakeAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const handleNextStep1 = () => {
    if (name.trim().length < 2) {
      toast.error("Ingresá un nombre para tu proyecto, canal o marca.");
      return;
    }
    if (ideaSummary.trim().length < 10) {
      toast.error("Describí brevemente tu proyecto (mínimo 10 caracteres).");
      return;
    }
    setStep(2);
  };

  const handleNextStep2 = () => {
    if (targetMarket.trim().length < 2) {
      toast.error(
        resolvedArchetypeId === "creator_media"
          ? "Indicá la audiencia o nicho objetivo de tu canal."
          : "Indicá el mercado o segmento objetivo.",
      );
      return;
    }
    setStep(3);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/ai/venture-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          ideaSummary: ideaSummary.trim(),
          targetMarket: targetMarket.trim(),
          founderSkills: founderSkills.trim(),
          capitalAvailable: capitalAvailable.trim() || "$0 USD",
          weeklyHours,
          archetype: archetypeChoice,
          intakeAnswers,
        }),
      });
      const data = (await res.json()) as { venture?: VentureListItem; error?: string };
      if (!res.ok || !data.venture) throw new Error(data.error || "No se pudo generar el plan.");
      setVentures((prev) => [data.venture!, ...prev]);
      handleOpenChange(false);
      toast.success(`Plan adaptado (${activeBlueprint.shortLabel}) generado con 3 rutas y 7 módulos.`);
      router.push(`/ventures/${data.venture.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error creando emprendimiento.");
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEdit = async (regenerate: boolean) => {
    if (!editingVenture) return;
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
            ventureId: editingVenture.id,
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
        const data = (await res.json()) as { venture?: VentureListItem; error?: string };
        if (!res.ok || !data.venture) throw new Error(data.error || "No se pudo regenerar el plan.");
        setVentures((prev) => prev.map((item) => (item.id === data.venture!.id ? data.venture! : item)));
        toast.success(`Plan regenerado desde cero (${getArchetypeBlueprint(data.venture.archetype).shortLabel}).`);
        setEditingVenture(null);
        router.push(`/ventures/${data.venture.id}`);
      } else {
        const res = await fetch(`/api/ventures/${editingVenture.id}`, {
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
        const data = (await res.json()) as { venture?: VentureListItem; error?: string };
        if (!res.ok || !data.venture) throw new Error(data.error || "No se pudo guardar.");
        setVentures((prev) => prev.map((item) => (item.id === data.venture!.id ? data.venture! : item)));
        toast.success("Datos del proyecto actualizados.");
        setEditingVenture(null);
        router.refresh();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error actualizando proyecto.");
    } finally {
      setSavingEdit(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingVenture) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/ventures/${deletingVenture.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setVentures((prev) => prev.filter((item) => item.id !== deletingVenture.id));
      toast.success(`Proyecto "${deletingVenture.name}" eliminado.`);
      setDeletingVenture(null);
      router.refresh();
    } catch {
      toast.error("No se pudo eliminar el proyecto.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-muted-foreground">
            {ventures.length} proyecto{ventures.length === 1 ? "" : "s"} en tu estudio
          </p>
          {ventures.length >= 2 ? (
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar proyectos..."
                className="h-8 w-48 pl-8 text-xs"
              />
            </div>
          ) : null}
        </div>

        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button data-testid="new-venture-button">
              <Plus className="mr-1.5 h-4 w-4" />
              Nuevo emprendimiento
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between gap-2 font-display">
                <span className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Diseño adaptativo de proyecto
                </span>
                <span className="font-mono text-xs font-normal text-muted-foreground">Paso {step} de 3</span>
              </DialogTitle>
              <div className="mt-2 flex gap-1.5">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className={cn(
                      "h-1.5 flex-1 rounded-full transition-colors",
                      step >= n ? "bg-primary" : "bg-muted",
                    )}
                  />
                ))}
              </div>
            </DialogHeader>

            <form onSubmit={handleCreate} className="space-y-5 pt-2">
              {step === 1 ? (
                <div className="space-y-4">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <Label>Categoría de proyecto ({VENTURE_ARCHETYPE_LIST.length} sectores globales)</Label>
                      {archetypeChoice === "auto" && (name.trim() || ideaSummary.trim()) ? (
                        <Badge variant="outline" className={cn("text-[10px]", activeBlueprint.accentClass)}>
                          <Wand2 className="mr-1 h-3 w-3" />
                          Detectado: {activeBlueprint.shortLabel}
                        </Badge>
                      ) : null}
                    </div>
                    <div className="grid max-h-60 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                      <button
                        type="button"
                        onClick={() => setArchetypeChoice("auto")}
                        data-testid="venture-archetype-auto"
                        className={cn(
                          "flex flex-col items-start gap-1 rounded-xl border p-2.5 text-left transition-colors",
                          archetypeChoice === "auto"
                            ? "border-primary bg-primary/12 text-foreground"
                            : "border-border bg-background/50 text-muted-foreground hover:border-primary/40",
                        )}
                      >
                        <Wand2 className="h-4 w-4 text-sky-400" />
                        <span className="text-[11px] font-semibold leading-tight">Auto-detectar</span>
                        <span className="line-clamp-1 text-[10px] opacity-75">Según tu descripción</span>
                      </button>
                      {VENTURE_ARCHETYPE_LIST.map((bp) => {
                        const selected = archetypeChoice === bp.id;
                        return (
                          <button
                            key={bp.id}
                            type="button"
                            data-testid={`venture-archetype-${bp.id}`}
                            onClick={() => {
                              setArchetypeChoice(bp.id);
                              setIntakeAnswers({});
                            }}
                            title={bp.description}
                            className={cn(
                              "flex flex-col items-start gap-1 rounded-xl border p-2.5 text-left transition-colors",
                              selected
                                ? "border-primary bg-primary/12 text-foreground"
                                : "border-border bg-background/50 text-muted-foreground hover:border-primary/40",
                            )}
                          >
                            <TechIcon name={bp.iconName} size={15} />
                            <span className="text-[11px] font-semibold leading-tight">{bp.shortLabel}</span>
                            <span className="line-clamp-1 text-[10px] opacity-75">{bp.description}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="v-name">Nombre del proyecto, canal o marca</Label>
                    <Input
                      id="v-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={activeBlueprint.examples.name}
                      className="mt-1.5"
                    />
                  </div>

                  <div>
                    <Label htmlFor="v-idea">¿En qué consiste tu proyecto y qué valor aporta?</Label>
                    <Textarea
                      id="v-idea"
                      required
                      rows={3}
                      value={ideaSummary}
                      onChange={(e) => setIdeaSummary(e.target.value)}
                      placeholder={activeBlueprint.examples.idea}
                      className="mt-1.5"
                    />
                  </div>

                  <div className="flex justify-end pt-1">
                    <Button type="button" onClick={handleNextStep1} data-testid="venture-step-1-next">
                      Continuar a preguntas específicas
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-border/80 bg-muted/30 p-3">
                    <div className="flex items-center gap-2">
                      <TechIcon name={activeBlueprint.iconName} size={16} />
                      <span className="text-xs font-bold text-foreground">{activeBlueprint.label}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      Estas preguntas adaptan los 7 módulos, el canvas estratégico y las métricas a tu sector real.
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="v-market">
                      {resolvedArchetypeId === "creator_media"
                        ? "Audiencia y nicho objetivo"
                        : "Mercado o segmento objetivo"}
                    </Label>
                    <Input
                      id="v-market"
                      required
                      value={targetMarket}
                      onChange={(e) => setTargetMarket(e.target.value)}
                      placeholder={activeBlueprint.examples.market}
                      className="mt-1.5"
                    />
                  </div>

                  <div className="space-y-3.5">
                    {activeBlueprint.intakeFields.map((field) => {
                      const currentVal = intakeAnswers[field.key] ?? "";
                      return (
                        <div key={field.key}>
                          <Label htmlFor={`v-intake-${field.key}`} className="text-xs font-semibold">
                            {field.label}
                          </Label>
                          {field.options && field.options.length > 0 ? (
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {field.options.map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => setAnswer(field.key, opt)}
                                  className={cn(
                                    "rounded-full border px-2.5 py-1 text-[11px] transition-colors",
                                    currentVal === opt
                                      ? "border-primary bg-primary/15 text-primary"
                                      : "border-border bg-background text-muted-foreground hover:text-foreground",
                                  )}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                          ) : null}
                          <Input
                            id={`v-intake-${field.key}`}
                            value={currentVal}
                            onChange={(e) => setAnswer(field.key, e.target.value)}
                            placeholder={field.placeholder}
                            className="mt-1.5"
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <Button type="button" variant="outline" onClick={() => setStep(1)}>
                      <ArrowLeft className="mr-1.5 h-4 w-4" />
                      Atrás
                    </Button>
                    <Button type="button" onClick={handleNextStep2} data-testid="venture-step-2-next">
                      Continuar a recursos
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="v-capital">Capital inicial disponible</Label>
                      <Input
                        id="v-capital"
                        value={capitalAvailable}
                        onChange={(e) => setCapitalAvailable(e.target.value)}
                        placeholder="$0 USD / $200 USD / $1.500+"
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="v-goal90">Objetivo concreto a 90 días</Label>
                      <Input
                        id="v-goal90"
                        value={intakeAnswers.goal90Days ?? ""}
                        onChange={(e) => setAnswer("goal90Days", e.target.value)}
                        placeholder={
                          resolvedArchetypeId === "creator_media"
                            ? "Ej: Publicar 12 videos y superar 1.000 suscriptores"
                            : "Ej: Validar propuesta con usuarios reales y lanzar v1"
                        }
                        className="mt-1.5"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="v-skills">Habilidades, herramientas o experiencia previa</Label>
                    <Input
                      id="v-skills"
                      value={founderSkills}
                      onChange={(e) => setFounderSkills(e.target.value)}
                      placeholder="Ej: edición de video, programación TypeScript, diseño, comunicación..."
                      className="mt-1.5"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-sm">
                      <Label>Horas semanales reales para dedicar</Label>
                      <span className="font-mono font-bold text-primary">{weeklyHours} h/sem</span>
                    </div>
                    <Slider
                      className="mt-3"
                      min={2}
                      max={40}
                      step={1}
                      value={[weeklyHours]}
                      onValueChange={(v) => setWeeklyHours(v[0] ?? 6)}
                    />
                  </div>

                  <div className="rounded-xl border border-primary/25 bg-primary/8 p-3.5 text-xs text-foreground/90">
                    Se generarán <strong>3 rutas estratégicas</strong>, un <strong>canvas adaptado</strong>,{" "}
                    <strong>métricas de {activeBlueprint.shortLabel}</strong> y <strong>7 módulos específicos</strong>{" "}
                    sin plantillas genéricas.
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <Button type="button" variant="outline" onClick={() => setStep(2)}>
                      <ArrowLeft className="mr-1.5 h-4 w-4" />
                      Atrás
                    </Button>
                    <Button type="submit" disabled={creating} data-testid="venture-submit-button">
                      {creating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                      Generar plan adaptado (3 rutas + Canvas + 7 módulos)
                    </Button>
                  </div>
                </div>
              ) : null}
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Category filter chips when multiple categories exist */}
      {presentCategories.length >= 2 ? (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              categoryFilter === "all"
                ? "border-primary bg-primary/15 text-primary"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            Todas ({ventures.length})
          </button>
          {presentCategories.map((bp) => (
            <button
              key={bp.id}
              type="button"
              onClick={() => setCategoryFilter(bp.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                categoryFilter === bp.id
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              <TechIcon name={bp.iconName} size={12} />
              {bp.shortLabel}
            </button>
          ))}
        </div>
      ) : null}

      {ventures.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-12 text-center">
          <Rocket className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 font-display text-lg font-bold">Creá tu primer plan de proyecto</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
            Elegí entre 13 categorías globales (YouTube/Media, SaaS, E-Commerce, Apps &amp; Gaming, Marketplace,
            Hardware/IoT, Salud/Wellness, Arte/Eventos, Impacto/Agro, Agencia, Educación, Local o Personalizado).
          </p>
        </div>
      ) : visibleVentures.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-8 text-center text-sm text-muted-foreground">
          No hay proyectos que coincidan con el filtro actual.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {visibleVentures.map((v) => {
            const bp = getArchetypeBlueprint(v.archetype);
            return (
              <div
                key={v.id}
                className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/45"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline" className={cn("gap-1 text-[10px]", bp.accentClass)}>
                      <TechIcon name={bp.iconName} size={12} />
                      {bp.shortLabel}
                    </Badge>
                    <Badge variant="outline" className="border-primary/30 bg-primary/10 text-[10px] text-sky-400">
                      {TRACK_LABELS[v.selectedTrack] ?? v.selectedTrack}
                    </Badge>
                    {v.status && v.status !== "active" ? (
                      <Badge variant="outline" className="text-[10px] text-muted-foreground">
                        {STATUS_LABELS[v.status] ?? v.status}
                      </Badge>
                    ) : null}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />~{v.estimatedMonthsToLaunch} meses
                  </span>
                </div>

                <Link href={`/ventures/${v.id}`} className="mt-3 block">
                  <h3 className="font-display text-xl font-bold tracking-tight transition-colors group-hover:text-primary">
                    {v.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{v.tagline}</p>
                </Link>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-4 mt-5">
                  <span className="truncate text-xs text-muted-foreground">
                    {v.targetMarket} · {v.weeklyHours} h/sem
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      title="Editar o regenerar proyecto"
                      aria-label={`Editar ${v.name}`}
                      data-testid={`venture-card-edit-${v.id}`}
                      onClick={() => openEditDialog(v)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      title="Eliminar proyecto"
                      aria-label={`Eliminar ${v.name}`}
                      data-testid={`venture-card-delete-${v.id}`}
                      onClick={() => setDeletingVenture(v)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button size="sm" variant="outline" asChild className="h-8">
                      <Link href={`/ventures/${v.id}`}>
                        Abrir
                        <ArrowRight className="ml-1 h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit / Regenerate Venture Dialog */}
      <Dialog open={Boolean(editingVenture)} onOpenChange={(next) => (!next ? setEditingVenture(null) : undefined)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Editar o regenerar proyecto</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label className="text-xs">Categoría del proyecto</Label>
              <div className="mt-1.5 grid max-h-40 grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setEditArchetype("auto")}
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
                {VENTURE_ARCHETYPE_LIST.map((bp) => (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => setEditArchetype(bp.id)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition-colors",
                      editArchetype === bp.id
                        ? "border-primary bg-primary/12 text-foreground"
                        : "border-border bg-background/50 text-muted-foreground hover:border-primary/40",
                    )}
                  >
                    <TechIcon name={bp.iconName} size={13} />
                    <span className="truncate">{bp.shortLabel}</span>
                  </button>
                ))}
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Arquetipo activo: <strong className="text-foreground">{editBlueprint.label}</strong>
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="ve-name">Nombre</Label>
                <Input id="ve-name" value={editName} onChange={(e) => setEditName(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="ve-market">Mercado / Audiencia</Label>
                <Input id="ve-market" value={editMarket} onChange={(e) => setEditMarket(e.target.value)} className="mt-1" />
              </div>
            </div>

            <div>
              <Label htmlFor="ve-idea">Idea inicial / Descripción</Label>
              <Textarea id="ve-idea" rows={3} value={editIdea} onChange={(e) => setEditIdea(e.target.value)} className="mt-1" />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <Label htmlFor="ve-capital">Capital</Label>
                <Input id="ve-capital" value={editCapital} onChange={(e) => setEditCapital(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="ve-hours">Horas / semana</Label>
                <Input
                  id="ve-hours"
                  type="number"
                  min={2}
                  max={60}
                  value={editHours}
                  onChange={(e) => setEditHours(Math.max(2, Math.min(60, Number(e.target.value) || 6)))}
                  className="mt-1 font-mono"
                />
              </div>
              <div>
                <Label htmlFor="ve-status">Estado</Label>
                <select
                  id="ve-status"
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
              <Label htmlFor="ve-skills">Habilidades / Recursos</Label>
              <Input id="ve-skills" value={editSkills} onChange={(e) => setEditSkills(e.target.value)} className="mt-1" />
            </div>

            <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 p-3 text-xs text-muted-foreground">
              <strong className="text-amber-400">Guardar cambios</strong> actualiza los datos sin tocar tus módulos ni
              evidencias. <strong className="text-foreground">Guardar y regenerar desde cero</strong> reconstruye las 3
              rutas, el canvas, las métricas y los 7 módulos acorde a la idea editada (reemplaza módulos y evidencias
              previas).
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setEditingVenture(null)} disabled={Boolean(savingEdit)}>
                Cancelar
              </Button>
              <Button type="button" variant="secondary" onClick={() => handleSaveEdit(false)} disabled={Boolean(savingEdit)}>
                {savingEdit === "save" ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}
                Guardar cambios
              </Button>
              <Button type="button" onClick={() => handleSaveEdit(true)} disabled={Boolean(savingEdit)}>
                {savingEdit === "regen" ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1.5 h-4 w-4" />}
                Guardar y regenerar desde cero
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation AlertDialog */}
      <AlertDialog open={Boolean(deletingVenture)} onOpenChange={(next) => (!next ? setDeletingVenture(null) : undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar &ldquo;{deletingVenture?.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará permanentemente el proyecto junto con todos sus módulos, rutas, canvas y evidencias
              auditadas. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus disabled={deleting}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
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

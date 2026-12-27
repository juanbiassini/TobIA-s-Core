"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Loader2,
  Plus,
  Rocket,
  Sparkles,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import type { VentureArchetypeId } from "@/db/schema";
import { TechIcon } from "@/components/common/tech-icon";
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

interface VentureListItem {
  id: string;
  name: string;
  tagline: string;
  targetMarket: string;
  selectedTrack: string;
  estimatedMonthsToLaunch: number;
  status: string;
  weeklyHours: number;
  capitalAvailable: string;
  archetype?: string;
}

const TRACK_LABELS: Record<string, string> = {
  bootstrap_zero: "Ruta Bootstrap $0",
  low_capital: "Ruta Capital Bajo",
  accelerated: "Ruta Acelerada",
};

export function VenturesListClient({ initialVentures }: { initialVentures: VentureListItem[] }) {
  const router = useRouter();
  const [ventures, setVentures] = React.useState(initialVentures);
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
    if (!nextOpen) {
      resetWizard();
    }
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {ventures.length} proyecto{ventures.length === 1 ? "" : "s"} en tu estudio
        </p>

        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button data-testid="new-venture-button">
              <Plus className="mr-1.5 h-4 w-4" />
              Nuevo emprendimiento
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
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
                      <Label>Tipo de proyecto</Label>
                      {archetypeChoice === "auto" && (name.trim() || ideaSummary.trim()) ? (
                        <Badge variant="outline" className={cn("text-[10px]", activeBlueprint.accentClass)}>
                          <Wand2 className="mr-1 h-3 w-3" />
                          Detectado: {activeBlueprint.shortLabel}
                        </Badge>
                      ) : null}
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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
                            className={cn(
                              "flex flex-col items-start gap-1 rounded-xl border p-2.5 text-left transition-colors",
                              selected
                                ? "border-primary bg-primary/12 text-foreground"
                                : "border-border bg-background/50 text-muted-foreground hover:border-primary/40",
                            )}
                          >
                            <TechIcon name={bp.iconName} size={15} />
                            <span className="text-[11px] font-semibold leading-tight">{bp.shortLabel}</span>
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
                      Las preguntas siguientes adaptan los 7 módulos, el canvas estratégico y las métricas a este sector.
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

      {ventures.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-12 text-center">
          <Rocket className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 font-display text-lg font-bold">Creá tu primer plan de proyecto</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
            Elegí el tipo de iniciativa (YouTube/Media, SaaS, E-Commerce, Agencia, Comunidad o Comercio Físico),
            respondé 3 preguntas específicas y armamos un plan 100% pertinente con métricas propias.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {ventures.map((v) => {
            const bp = getArchetypeBlueprint(v.archetype);
            return (
              <Link
                key={v.id}
                href={`/ventures/${v.id}`}
                className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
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
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />~{v.estimatedMonthsToLaunch} meses
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold tracking-tight group-hover:text-primary">
                  {v.name}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{v.tagline}</p>
                <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-4 mt-5 text-xs text-muted-foreground">
                  <span className="truncate">
                    {v.targetMarket} · {v.weeklyHours} h/sem
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-medium text-primary">
                    Abrir espacio
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

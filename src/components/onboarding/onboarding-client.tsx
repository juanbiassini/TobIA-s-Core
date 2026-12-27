"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, CalendarClock, CheckCircle2, Layers, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { AlisBookIcon } from "@/components/brand/alis-book-icon";
import { PhoenixLogo } from "@/components/brand/phoenix-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { computeAdaptiveSchedule } from "@/lib/curriculum-logic";
import { cn } from "@/lib/utils";

const EXPERIENCE_LEVELS = [
  "Nivel Inicial / Fundamentos",
  "Formación Técnica o Académica",
  "Desarrollador Junior",
  "Semi-Senior / Transición de Stack",
];

const TARGET_ROLES = [
  { id: "Full Stack", desc: "Frontend, Backend, SQL y Cloud de extremo a punta." },
  { id: "Frontend", desc: "React 19, Next.js App Router, UX y testing E2E." },
  { id: "Backend", desc: "Node.js, NestJS, PostgreSQL profundo y seguridad OWASP." },
  { id: "AI Engineer", desc: "LLMs, RAG con pgvector, agentes y evaluación." },
];

const WEEKLY_PLAN_PRESETS = [
  {
    hours: 6,
    label: "Sostenido",
    tag: "Compatible con empleo o facultad",
    desc: "Avance gradual con foco en constancia semanal.",
  },
  {
    hours: 12,
    label: "Estándar",
    tag: "Recomendado",
    desc: "Equilibrio entre teoría, quizzes y sprints prácticos.",
  },
  {
    hours: 20,
    label: "Intensivo",
    tag: "Ritmo acelerado",
    desc: "Múltiples lecciones y proyectos por semana.",
  },
  {
    hours: 30,
    label: "Inmersivo",
    tag: "Dedicación principal",
    desc: "Ejecución intensiva orientada a portfolio rápido.",
  },
];

export function OnboardingClient({ baseDateIso }: { baseDateIso: string }) {
  const [step, setStep] = React.useState<1 | 2>(1);
  const [alias, setAlias] = React.useState("");
  const [country, setCountry] = React.useState("Uruguay");
  const [experienceLevel, setExperienceLevel] = React.useState("Formación Técnica o Académica");
  const [targetRole, setTargetRole] = React.useState("Full Stack");
  const [weeklyHours, setWeeklyHours] = React.useState(12);
  const [saving, setSaving] = React.useState(false);

  const schedule = computeAdaptiveSchedule(300, weeklyHours, new Date(baseDateIso));
  const finishFormatted = new Date(schedule.estimatedFinishDate).toLocaleDateString("es-UY", {
    month: "long",
    year: "numeric",
  });

  const handleFinish = async () => {
    if (!alias.trim()) {
      toast.error("Ingresá un nombre o alias para configurar tu perfil.");
      setStep(1);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alias: alias.trim(),
          experienceLevel,
          targetRole,
          weeklyHours,
          country: country.trim() || "Uruguay",
        }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(d.error || "Error guardando perfil");
      }
      toast.success(`Perfil configurado. Tu plan semanal de ${weeklyHours} h/sem está listo.`);
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo completar la configuración inicial.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between">
          <PhoenixLogo size={34} subtitle="Configuración inicial" />
          <span className="font-mono text-xs text-muted-foreground">Paso {step} de 2</span>
        </div>

        <div className="mt-6 flex gap-2">
          <div className="h-1.5 flex-1 rounded-full bg-primary" />
          <div className={cn("h-1.5 flex-1 rounded-full transition-colors", step === 2 ? "bg-primary" : "bg-muted")} />
        </div>

        <div className="mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xl">
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-primary/25 bg-primary/5 p-3.5">
            <AlisBookIcon size={38} />
            <p className="text-sm leading-5 text-foreground/90">
              {step === 1
                ? "Configurá tu perfil técnico inicial para calibrar los resúmenes, el enfoque del temario y la estructura base de tu portafolio."
                : "Seleccioná tu plan semanal de estudio. El currículo se dividirá automáticamente en semanas; podrás avanzar más rápido o ajustar las horas en cualquier momento."}
            </p>
          </div>

          {step === 1 ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="onb-alias">Nombre corto o alias</Label>
                  <Input
                    id="onb-alias"
                    value={alias}
                    onChange={(e) => setAlias(e.target.value)}
                    placeholder="Ej: Alex, Martín, Lucía"
                    className="mt-1.5"
                    autoFocus
                  />
                </div>
                <div>
                  <Label htmlFor="onb-country">País de residencia</Label>
                  <Input
                    id="onb-country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="Uruguay"
                    className="mt-1.5"
                  />
                </div>
              </div>

              <div>
                <Label>Nivel de experiencia actual</Label>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setExperienceLevel(lvl)}
                      className={cn(
                        "rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors",
                        experienceLevel === lvl
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border bg-background/50 text-muted-foreground hover:border-primary/40",
                      )}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label>Perfil técnico objetivo</Label>
                <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                  {TARGET_ROLES.map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setTargetRole(role.id)}
                      className={cn(
                        "rounded-xl border px-4 py-3 text-left transition-colors",
                        targetRole === role.id
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border bg-background/50 text-muted-foreground hover:border-primary/40",
                      )}
                    >
                      <span className="block text-sm font-semibold">{role.id}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{role.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  size="lg"
                  onClick={() => {
                    if (!alias.trim()) {
                      toast.error("Ingresá un nombre o alias para continuar.");
                      return;
                    }
                    setStep(2);
                  }}
                >
                  Siguiente paso
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <Label className="text-base">Elegí tu plan semanal de dedicación</Label>
                <p className="mt-1 text-xs text-muted-foreground">
                  No se bloquean semanas futuras: el plan organiza tu compromiso y te permite completar varias semanas
                  si disponés de más tiempo.
                </p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {WEEKLY_PLAN_PRESETS.map((preset) => {
                    const selected = weeklyHours === preset.hours;
                    const presetWeeks = Math.ceil(300 / preset.hours);
                    return (
                      <button
                        key={preset.hours}
                        type="button"
                        data-testid={`weekly-preset-${preset.hours}`}
                        onClick={() => setWeeklyHours(preset.hours)}
                        className={cn(
                          "relative rounded-xl border p-4 text-left transition-all",
                          selected
                            ? "border-primary bg-primary/10 shadow-sm ring-1 ring-primary/30"
                            : "border-border bg-background/50 hover:border-primary/40",
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-foreground">{preset.label}</span>
                          <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-semibold text-sky-400">
                            {preset.hours} h/sem
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] font-medium text-primary">{preset.tag} · ~{presetWeeks} sem.</p>
                        <p className="mt-1 text-xs text-muted-foreground">{preset.desc}</p>
                        {selected ? (
                          <CheckCircle2 className="absolute right-3 bottom-3 h-4 w-4 text-primary" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-border/70 bg-background/40 p-4">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Ajuste fino (horas por semana)</Label>
                  <span className="rounded-full bg-primary/15 px-3 py-1 font-mono text-sm font-bold text-primary">
                    {weeklyHours} h / semana
                  </span>
                </div>
                <div className="mt-4 px-1">
                  <Slider
                    min={4}
                    max={40}
                    step={1}
                    value={[weeklyHours]}
                    onValueChange={(vals) => setWeeklyHours(vals[0] ?? 12)}
                  />
                  <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
                    <span>4 h (Mínimo)</span>
                    <span>12–20 h (Recomendado)</span>
                    <span>40 h (Dedicación completa)</span>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 rounded-2xl border border-border bg-background/60 p-5 sm:grid-cols-3">
                <div className="flex items-start gap-2.5">
                  <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                  <div>
                    <p className="text-[11px] text-muted-foreground">Duración proyectada</p>
                    <p className="font-display text-lg font-bold text-foreground">{schedule.totalWeeks} semanas</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Layers className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <div>
                    <p className="text-[11px] text-muted-foreground">Carga total</p>
                    <p className="font-display text-lg font-bold text-foreground">300 h · 5 Fases</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  <div>
                    <p className="text-[11px] text-muted-foreground">Finalización estimada</p>
                    <p className="font-display text-lg font-bold capitalize text-foreground">{finishFormatted}</p>
                  </div>
                </div>
              </div>

              <p className="text-xs leading-5 text-muted-foreground">
                Al finalizar se inicializará tu tablero con los 6 proyectos prácticos (estado inicial{" "}
                <strong className="text-foreground">Pendiente</strong>), tu plan dividido semana por semana y tu
                portafolio público listo para compartir cuando decidas publicar avances.
              </p>

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Atrás
                </Button>
                <Button type="button" size="lg" onClick={handleFinish} disabled={saving}>
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Entrar al panel
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarClock, Loader2, Sparkles } from "lucide-react";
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
  "Desde cero",
  "Estudiante universitario",
  "Junior buscando primer empleo",
  "Semi-Senior/Transición",
];

const TARGET_ROLES = [
  { id: "Full Stack", desc: "Frontend, Backend, SQL y Cloud de punta a punta." },
  { id: "Frontend", desc: "React 19, Next.js App Router, UX y testing E2E." },
  { id: "Backend", desc: "Node.js, NestJS, PostgreSQL profundo y seguridad OWASP." },
  { id: "AI Engineer", desc: "LLMs, RAG con pgvector, agentes y evaluación." },
];

export function OnboardingClient({ baseDateIso }: { baseDateIso: string }) {
  const router = useRouter();
  const [step, setStep] = React.useState<1 | 2>(1);
  const [alias, setAlias] = React.useState("");
  const [country, setCountry] = React.useState("Uruguay");
  const [experienceLevel, setExperienceLevel] = React.useState("Estudiante universitario");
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
      toast.error("Contale a Alis cómo preferís que te llame.");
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
      toast.success(`¡Bienvenido/a, ${alias.trim()}! Tu plan está listo.`);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No pudimos completar el onboarding.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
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
            <p className="text-sm text-foreground/90">
              {step === 1
                ? "¡Hola! Soy Alis 💙 Antes de empezar, contame un poquito sobre vos así adapto el bootcamp a tu realidad."
                : "¡Excelente! Ahora ajustemos tu disponibilidad semanal para calcular un calendario realista y sostenible."}
            </p>
          </div>

          {step === 1 ? (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="onb-alias">¿Cómo querés que te llame Alis?</Label>
                  <Input
                    id="onb-alias"
                    value={alias}
                    onChange={(e) => setAlias(e.target.value)}
                    placeholder="Ej: Alex, Juan, Sofi..."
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
                <Label>Tu nivel de experiencia actual</Label>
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
                <Label>Rol objetivo</Label>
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
                <div className="flex items-center justify-between">
                  <Label className="text-base">Disponibilidad semanal para estudiar</Label>
                  <span className="rounded-full bg-primary/15 px-3 py-1 font-mono text-sm font-bold text-primary">
                    {weeklyHours} h / semana
                  </span>
                </div>
                <div className="mt-5 px-1">
                  <Slider
                    min={4}
                    max={40}
                    step={1}
                    value={[weeklyHours]}
                    onValueChange={(vals) => setWeeklyHours(vals[0] ?? 12)}
                  />
                  <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
                    <span>4 h (Con trabajo full-time)</span>
                    <span>15 h (Ritmo intenso)</span>
                    <span>40 h (Full-time)</span>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 rounded-2xl border border-border bg-background/60 p-5 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <CalendarClock className="mt-0.5 h-5 w-5 text-sky-400" />
                  <div>
                    <p className="text-xs text-muted-foreground">Duración estimada (300 h totales)</p>
                    <p className="text-xl font-bold text-foreground">{schedule.totalWeeks} semanas</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-5 w-5 text-emerald-400" />
                  <div>
                    <p className="text-xs text-muted-foreground">Meta estimada de finalización</p>
                    <p className="text-xl font-bold capitalize text-foreground">{finishFormatted}</p>
                  </div>
                </div>
              </div>

              <p className="text-xs leading-5 text-muted-foreground">
                Al finalizar creamos automáticamente tu tablero de los 6 proyectos reales del Día 0, tu portafolio
                público inicial y tu estructura de CV ATS. Podrás cambiar tus horas cuando quieras.
              </p>

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Atrás
                </Button>
                <Button type="button" size="lg" onClick={handleFinish} disabled={saving}>
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Entrar a TobIA&apos;s Core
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

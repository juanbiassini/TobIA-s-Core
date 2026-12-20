"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Clock, Loader2, Plus, Rocket, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";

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
  const [creating, setCreating] = React.useState(false);

  const [name, setName] = React.useState("");
  const [ideaSummary, setIdeaSummary] = React.useState("");
  const [targetMarket, setTargetMarket] = React.useState("");
  const [founderSkills, setFounderSkills] = React.useState("");
  const [capitalAvailable, setCapitalAvailable] = React.useState("$0 USD");
  const [weeklyHours, setWeeklyHours] = React.useState(6);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/ai/venture-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          ideaSummary,
          targetMarket,
          founderSkills,
          capitalAvailable,
          weeklyHours,
        }),
      });
      const data = (await res.json()) as { venture?: VentureListItem; error?: string };
      if (!res.ok || !data.venture) throw new Error(data.error || "No se pudo generar el plan.");
      setVentures((prev) => [data.venture!, ...prev]);
      setOpen(false);
      toast.success("Plan multi-escenario y 7 módulos creados. ¡A validar con evidencia real!");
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
          {ventures.length} emprendimiento{ventures.length === 1 ? "" : "s"} en tu estudio
        </p>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="new-venture-button">
              <Plus className="mr-1.5 h-4 w-4" />
              Nuevo emprendimiento
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Descubrimiento interactivo de emprendimiento
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <Label htmlFor="v-name">Nombre de la idea / marca</Label>
                <Input
                  id="v-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: NutriSync, StockYa, StudioWeb UY..."
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="v-idea">¿Qué querés emprender y qué problema resuelve?</Label>
                <Textarea
                  id="v-idea"
                  required
                  rows={3}
                  value={ideaSummary}
                  onChange={(e) => setIdeaSummary(e.target.value)}
                  placeholder="Describí tu idea con honestidad: quién sufre el problema hoy y cómo pensás cobrar..."
                  className="mt-1"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="v-market">Mercado / Cliente ideal</Label>
                  <Input
                    id="v-market"
                    required
                    value={targetMarket}
                    onChange={(e) => setTargetMarket(e.target.value)}
                    placeholder="Ej: PyMEs y comercios en Uruguay"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="v-capital">Capital inicial disponible</Label>
                  <Input
                    id="v-capital"
                    value={capitalAvailable}
                    onChange={(e) => setCapitalAvailable(e.target.value)}
                    placeholder="$0 USD / $200 USD / $1.500+"
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="v-skills">¿Qué habilidades o contactos ya tenés?</Label>
                <Input
                  id="v-skills"
                  value={founderSkills}
                  onChange={(e) => setFounderSkills(e.target.value)}
                  placeholder="Ej: desarrollo web, ventas minoristas/mayoristas, nutrición..."
                  className="mt-1"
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
              <Button type="submit" className="w-full" disabled={creating}>
                {creating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                Generar 3 rutas + Lean Canvas + 7 Módulos
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {ventures.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 p-12 text-center">
          <Rocket className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-4 text-lg font-bold">Creá tu primer emprendimiento realista</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
            Respondé 5 preguntas y armamos automáticamente la Ruta Bootstrap $0, Capital Bajo y Acelerada junto con tu
            Lean Canvas y auditoría continua de evidencias.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {ventures.map((v) => (
            <Link
              key={v.id}
              href={`/ventures/${v.id}`}
              className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline" className="border-primary/30 bg-primary/10 text-sky-400">
                  {TRACK_LABELS[v.selectedTrack] ?? v.selectedTrack}
                </Badge>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />~{v.estimatedMonthsToLaunch} meses
                </span>
              </div>
              <h3 className="mt-3 text-xl font-bold tracking-tight group-hover:text-primary">{v.name}</h3>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{v.tagline}</p>
              <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-4 mt-5 text-xs text-muted-foreground">
                <span>
                  {v.targetMarket} · {v.weeklyHours} h/sem
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-primary">
                  Abrir espacio
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

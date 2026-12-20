"use client";

import * as React from "react";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { Button } from "@/components/ui/button";

const MODES = [
  { id: "analogy", label: "Analogía rápida" },
  { id: "deep_dive", label: "Profundización Pro" },
  { id: "comparison", label: "Comparativa" },
  { id: "mental_model", label: "Modelo mental" },
] as const;

export function JustInTimePanel({ topic, lessonContext }: { topic: string; lessonContext?: string }) {
  const [loading, setLoading] = React.useState(false);
  const [mode, setMode] = React.useState<(typeof MODES)[number]["id"]>("analogy");
  const [result, setResult] = React.useState<{ title: string; markdown: string } | null>(null);

  const handleGenerate = async (chosen: (typeof MODES)[number]["id"]) => {
    setMode(chosen);
    setLoading(true);
    try {
      const res = await fetch("/api/ai/just-in-time", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, mode: chosen, lessonContext }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { title: string; markdown: string };
      setResult(data);
    } catch {
      toast.error("No pudimos generar la cápsula Just-in-Time.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-primary/25 bg-primary/5 p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-sky-400" />
          <h3 className="text-sm font-bold text-foreground">Generador de Teoría &ldquo;Just-in-Time&rdquo;</h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <Button
              key={m.id}
              type="button"
              size="sm"
              variant={result && mode === m.id ? "default" : "outline"}
              disabled={loading}
              onClick={() => handleGenerate(m.id)}
              className="h-7 text-xs"
            >
              {loading && mode === m.id ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : null}
              {m.label}
            </Button>
          ))}
        </div>
      </div>

      {result ? (
        <div className="mt-4 rounded-xl border border-border bg-card p-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-sky-400">{result.title}</p>
          <MarkdownRenderer content={result.markdown} className="text-sm" />
        </div>
      ) : (
        <p className="mt-2 text-xs text-muted-foreground">
          Elegí un formato para generar una explicación a medida adaptada a tu nivel actual.
        </p>
      )}
    </section>
  );
}

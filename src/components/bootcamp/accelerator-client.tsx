"use client";

import * as React from "react";
import {
  AlertCircle,
  Bug,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Lightbulb,
  Loader2,
  Send,
  ShieldAlert,
  Sparkles,
  TerminalSquare,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { TechBadge } from "@/components/common/tech-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  AI_AUDIT_EXERCISES,
  PROMPT_TEMPLATES,
  type AiAuditExercise,
  type PromptTemplate,
} from "@/content/projects-and-lab";
import { formatDuration } from "@/lib/curriculum-logic";
import { cn } from "@/lib/utils";

interface AuditResult {
  score: number;
  passed: boolean;
  matchedCount: number;
  totalBugs: number;
  feedback: string;
}

function getCategoryStyle(category: AiAuditExercise["category"]) {
  switch (category) {
    case "Security":
    case "Frontend Security":
      return "border-rose-500/35 bg-rose-500/10 text-rose-400";
    case "Concurrency":
      return "border-amber-500/35 bg-amber-500/10 text-amber-400";
    case "Authorization":
      return "border-purple-500/35 bg-purple-500/10 text-purple-400";
    case "Performance":
      return "border-sky-500/35 bg-sky-500/10 text-sky-400";
  }
}

function getDifficultyStyle(difficulty: AiAuditExercise["difficulty"]) {
  switch (difficulty) {
    case "Intermedio":
      return "border-sky-500/35 bg-sky-500/10 text-sky-400";
    case "Avanzado":
      return "border-amber-500/35 bg-amber-500/10 text-amber-400";
    case "Producción":
      return "border-purple-500/35 bg-purple-500/10 text-purple-400";
  }
}

export function AcceleratorClient() {
  const [activeTab, setActiveTab] = React.useState("audit");

  // Audit state
  const [selectedAuditId, setSelectedAuditId] = React.useState<string>(AI_AUDIT_EXERCISES[0]?.id ?? "");
  const [findingsById, setFindingsById] = React.useState<Record<string, string>>({});
  const [patchesById, setPatchesById] = React.useState<Record<string, string>>({});
  const [resultsById, setResultsById] = React.useState<Record<string, AuditResult>>({});
  const [revealedById, setRevealedById] = React.useState<Record<string, boolean>>({});
  const [evaluating, setEvaluating] = React.useState(false);

  // Prompt templates state
  const [promptCategory, setPromptCategory] = React.useState<string>("Todas");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [varValues, setVarValues] = React.useState<Record<string, Record<string, string>>>({});
  const [customizingId, setCustomizingId] = React.useState<string | null>(null);

  const selectedExercise = React.useMemo(
    () => AI_AUDIT_EXERCISES.find((ex) => ex.id === selectedAuditId) ?? AI_AUDIT_EXERCISES[0],
    [selectedAuditId],
  );

  const promptCategories = React.useMemo(
    () => ["Todas", ...Array.from(new Set(PROMPT_TEMPLATES.map((t) => t.category)))],
    [],
  );

  const filteredPrompts = React.useMemo(
    () =>
      promptCategory === "Todas"
        ? PROMPT_TEMPLATES
        : PROMPT_TEMPLATES.filter((t) => t.category === promptCategory),
    [promptCategory],
  );

  const currentFindings = selectedExercise ? findingsById[selectedExercise.id] ?? "" : "";
  const currentPatch = selectedExercise ? patchesById[selectedExercise.id] ?? "" : "";
  const currentResult = selectedExercise ? resultsById[selectedExercise.id] : undefined;
  const isRevealed = selectedExercise ? Boolean(revealedById[selectedExercise.id]) : false;

  const handleAuditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExercise) return;

    if (currentFindings.trim().length < 10) {
      toast.error("Describí al menos un hallazgo con 10 caracteres o más antes de evaluar.");
      return;
    }

    setEvaluating(true);
    try {
      const res = await fetch("/api/ai/ai-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseTitle: selectedExercise.title,
          plantedBugs: selectedExercise.plantedBugs,
          userFindings: currentFindings.trim(),
          userPatch: currentPatch.trim() || undefined,
        }),
      });
      const data = (await res.json()) as Partial<AuditResult> & { error?: string };
      if (!res.ok || typeof data.score !== "number") {
        toast.error(data.error ?? "No se pudo evaluar tu auditoría.");
        return;
      }

      const result: AuditResult = {
        score: data.score,
        passed: Boolean(data.passed),
        matchedCount: data.matchedCount ?? 0,
        totalBugs: data.totalBugs ?? selectedExercise.plantedBugs.length,
        feedback: data.feedback ?? "",
      };

      setResultsById((prev) => ({ ...prev, [selectedExercise.id]: result }));
      if (result.passed) {
        toast.success(`¡Auditoría aprobada! Puntaje: ${result.score}/100`);
      } else {
        toast.info(`Puntaje: ${result.score}/100. Revisá el feedback para detectar los bugs restantes.`);
      }
    } catch {
      toast.error("Error de red al evaluar la auditoría.");
    } finally {
      setEvaluating(false);
    }
  };

  const renderInterpolatedTemplate = (tpl: PromptTemplate) => {
    const vars = varValues[tpl.id] ?? {};
    let output = tpl.template;
    for (const v of tpl.variables) {
      const val = vars[v]?.trim();
      if (val) {
        output = output.replaceAll(`{{${v}}}`, val);
      }
    }
    return output;
  };

  const handleCopyPrompt = async (tpl: PromptTemplate) => {
    const text = renderInterpolatedTemplate(tpl);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(tpl.id);
      toast.success(`Plantilla "${tpl.title}" copiada al portapapeles.`);
      setTimeout(() => setCopiedId((curr) => (curr === tpl.id ? null : curr)), 2000);
    } catch {
      toast.error("No se pudo acceder al portapapeles en este navegador.");
    }
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
      <TabsList className="h-auto flex-wrap gap-1 border border-border bg-card/80 p-1">
        <TabsTrigger value="audit" className="gap-2 px-4 py-2 text-sm">
          <ShieldAlert className="h-4 w-4 text-rose-400" />
          Auditoría de Código IA ({AI_AUDIT_EXERCISES.length})
        </TabsTrigger>
        <TabsTrigger value="prompts" className="gap-2 px-4 py-2 text-sm">
          <Wand2 className="h-4 w-4 text-sky-400" />
          Flujos de Prompting ({PROMPT_TEMPLATES.length})
        </TabsTrigger>
      </TabsList>

      {/* TAB 1: AI CODE AUDIT */}
      <TabsContent value="audit" className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Exercise selector */}
          <div className="space-y-3 lg:col-span-4">
            <Card className="border-border bg-card">
              <CardHeader className="border-b border-border/60">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Bug className="h-4 w-4 text-rose-400" />
                  Casos de Código Buggy
                </CardTitle>
                <CardDescription>
                  Cada snippet fue generado con errores reales de seguridad, concurrencia o rendimiento.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5 pt-4">
                {AI_AUDIT_EXERCISES.map((ex) => {
                  const res = resultsById[ex.id];
                  const active = selectedExercise?.id === ex.id;
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => setSelectedAuditId(ex.id)}
                      className={cn(
                        "w-full rounded-xl border p-3.5 text-left transition-all",
                        active
                          ? "border-primary/70 bg-primary/10 shadow-sm"
                          : "border-border/70 bg-background/50 hover:border-primary/40 hover:bg-secondary/40",
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <Badge variant="outline" className={cn("text-[11px]", getCategoryStyle(ex.category))}>
                          {ex.category}
                        </Badge>
                        {res ? (
                          <Badge
                            variant="outline"
                            className={cn(
                              "font-mono text-[11px]",
                              res.passed
                                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                                : "border-amber-500/40 bg-amber-500/15 text-amber-400",
                            )}
                          >
                            {res.score}%
                          </Badge>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">
                            {formatDuration(ex.estimatedMinutes)}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-sm font-semibold leading-snug text-foreground">{ex.title}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">Dificultad: {ex.difficulty}</p>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* Active exercise */}
          {selectedExercise ? (
            <div className="space-y-6 lg:col-span-8">
              <Card className="border-border bg-card">
                <CardHeader className="border-b border-border/60">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className={getCategoryStyle(selectedExercise.category)}>
                      {selectedExercise.category}
                    </Badge>
                    <Badge variant="outline" className={getDifficultyStyle(selectedExercise.difficulty)}>
                      {selectedExercise.difficulty}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDuration(selectedExercise.estimatedMinutes)}
                    </span>
                    <TechBadge name="TypeScript" className="ml-auto" />
                  </div>
                  <CardTitle className="mt-2 text-xl">{selectedExercise.title}</CardTitle>
                  <CardDescription>
                    Inspeccioná el snippet generado por IA, detectá las fallas ocultas antes de que lleguen a{" "}
                    <code className="font-mono text-foreground">main</code> y proponé una mitigación concreta.
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-5 pt-4">
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-3 text-xs text-amber-200/90">
                    <strong className="font-semibold text-amber-300">Misión del Auditor:</strong> Identificá al menos{" "}
                    {selectedExercise.plantedBugs.length} problemas críticos sembrados en este código y explicá cómo
                    corregirlos.
                  </div>

                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Código a auditar
                    </p>
                    <MarkdownRenderer content={`\`\`\`tsx\n${selectedExercise.buggyCode}\n\`\`\``} />
                  </div>

                  <form onSubmit={handleAuditSubmit} className="space-y-4 border-t border-border/60 pt-5">
                    <div className="space-y-1.5">
                      <Label htmlFor="audit-findings">Hallazgos detectados (vulnerabilidades, bugs, riesgos)</Label>
                      <Textarea
                        id="audit-findings"
                        value={currentFindings}
                        onChange={(e) =>
                          setFindingsById((prev) => ({
                            ...prev,
                            [selectedExercise.id]: e.target.value,
                          }))
                        }
                        placeholder="Ej: 1) SQL Injection por usar sql.raw interpolando query y tenantId; 2) ORDER BY dinámico sin whitelist..."
                        className="min-h-[120px] bg-background/60 text-sm"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="audit-patch">Parche o corrección propuesta (opcional, +20 pts bonus)</Label>
                      <Textarea
                        id="audit-patch"
                        value={currentPatch}
                        onChange={(e) =>
                          setPatchesById((prev) => ({
                            ...prev,
                            [selectedExercise.id]: e.target.value,
                          }))
                        }
                        placeholder="Pegá o bosquejá el código corregido (ej. Drizzle query builder, db.transaction, whitelist, ReactMarkdown)..."
                        className="min-h-[140px] bg-background/60 font-mono text-xs leading-relaxed"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setRevealedById((prev) => ({
                            ...prev,
                            [selectedExercise.id]: !prev[selectedExercise.id],
                          }))
                        }
                      >
                        {isRevealed ? (
                          <>
                            <EyeOff className="mr-1.5 h-3.5 w-3.5" />
                            Ocultar solución de referencia
                          </>
                        ) : (
                          <>
                            <Eye className="mr-1.5 h-3.5 w-3.5" />
                            Revelar solución de referencia
                          </>
                        )}
                      </Button>

                      <Button type="submit" disabled={evaluating}>
                        {evaluating ? (
                          <>
                            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                            Evaluando auditoría...
                          </>
                        ) : (
                          <>
                            <Send className="mr-1.5 h-4 w-4" />
                            Enviar Auditoría
                          </>
                        )}
                      </Button>
                    </div>
                  </form>

                  {/* Evaluation feedback */}
                  {currentResult ? (
                    <div
                      className={cn(
                        "space-y-3 rounded-2xl border p-5",
                        currentResult.passed
                          ? "border-emerald-500/35 bg-emerald-500/8"
                          : "border-amber-500/35 bg-amber-500/8",
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {currentResult.passed ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-amber-400" />
                          )}
                          <span className="text-base font-bold text-foreground">
                            {currentResult.passed ? "Auditoría Aprobada" : "Revisión Incompleta"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={cn(
                              "font-mono text-xs font-bold",
                              currentResult.passed
                                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                                : "border-amber-500/40 bg-amber-500/15 text-amber-400",
                            )}
                          >
                            Score: {currentResult.score}/100
                          </Badge>
                          <Badge variant="secondary" className="font-mono text-xs">
                            {currentResult.matchedCount}/{currentResult.totalBugs} bugs clave
                          </Badge>
                        </div>
                      </div>
                      <MarkdownRenderer content={currentResult.feedback} />
                    </div>
                  ) : null}

                  {/* Reference Fix */}
                  {isRevealed ? (
                    <div className="space-y-4 rounded-2xl border border-primary/30 bg-primary/5 p-5">
                      <div className="flex items-center gap-2 text-sm font-bold text-primary">
                        <Sparkles className="h-4 w-4" />
                        Solución y Bugs Sembrados de Referencia
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Bugs sembrados en este ejercicio
                        </p>
                        <ul className="space-y-1.5">
                          {selectedExercise.plantedBugs.map((bug, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 rounded-lg border border-border/60 bg-background/60 p-2.5 text-xs leading-5 text-foreground/90"
                            >
                              <Bug className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                              <span>{bug}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-border/60 bg-background/60 p-3.5 text-xs leading-6 text-foreground/90">
                        <strong className="text-foreground">Resumen de corrección esperada: </strong>
                        {selectedExercise.expectedFixSummary}
                      </div>

                      <div>
                        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Código de referencia seguro
                        </p>
                        <MarkdownRenderer content={`\`\`\`tsx\n${selectedExercise.referenceFix}\n\`\`\``} />
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </div>
          ) : null}
        </div>
      </TabsContent>

      {/* TAB 2: PROMPT WORKFLOWS */}
      <TabsContent value="prompts" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center gap-2">
            {promptCategories.map((cat) => (
              <Button
                key={cat}
                type="button"
                size="sm"
                variant={promptCategory === cat ? "default" : "outline"}
                onClick={() => setPromptCategory(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            {filteredPrompts.length} plantillas listas para copiar
          </span>
        </div>

        <div className="grid gap-6">
          {filteredPrompts.map((tpl) => {
            const isCopied = copiedId === tpl.id;
            const isCustomizing = customizingId === tpl.id;
            const rendered = renderInterpolatedTemplate(tpl);
            return (
              <Card key={tpl.id} className="border-border bg-card">
                <CardHeader className="border-b border-border/60">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="border-primary/35 bg-primary/10 text-sky-400">
                          <TerminalSquare className="mr-1 h-3 w-3" />
                          {tpl.category}
                        </Badge>
                        {tpl.variables.map((v) => (
                          <Badge key={v} variant="secondary" className="font-mono text-[11px]">
                            {`{{${v}}}`}
                          </Badge>
                        ))}
                      </div>
                      <CardTitle className="text-xl">{tpl.title}</CardTitle>
                      <CardDescription>{tpl.useCase}</CardDescription>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setCustomizingId(isCustomizing ? null : tpl.id)}
                      >
                        {isCustomizing ? "Ocultar variables" : "Completar variables"}
                      </Button>
                      <Button type="button" size="sm" onClick={() => handleCopyPrompt(tpl)}>
                        {isCopied ? (
                          <>
                            <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-300" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="mr-1.5 h-3.5 w-3.5" />
                            Copiar prompt
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-4">
                  {isCustomizing ? (
                    <div className="grid gap-3 rounded-xl border border-primary/25 bg-primary/5 p-4 sm:grid-cols-2">
                      {tpl.variables.map((v) => (
                        <div key={v} className="space-y-1">
                          <Label htmlFor={`${tpl.id}-${v}`} className="font-mono text-xs text-sky-300">
                            {`{{${v}}}`}
                          </Label>
                          <Input
                            id={`${tpl.id}-${v}`}
                            value={varValues[tpl.id]?.[v] ?? ""}
                            onChange={(e) =>
                              setVarValues((prev) => ({
                                ...prev,
                                [tpl.id]: {
                                  ...(prev[tpl.id] ?? {}),
                                  [v]: e.target.value,
                                },
                              }))
                            }
                            placeholder={`Valor para ${v}...`}
                            className="bg-background/80 font-mono text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  ) : null}

                  <div className="overflow-hidden rounded-xl border border-border bg-[#070b14]">
                    <div className="flex items-center justify-between border-b border-border/70 bg-card/60 px-4 py-2 text-xs">
                      <span className="font-mono font-medium uppercase tracking-wider text-sky-400">
                        Prompt Template
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(tpl)}
                        className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {isCopied ? "Copiado" : "Copiar"}
                      </button>
                    </div>
                    <pre className="overflow-x-auto whitespace-pre-wrap p-4 font-mono text-xs leading-relaxed text-slate-200">
                      <code>{rendered}</code>
                    </pre>
                  </div>

                  {tpl.tips.length > 0 ? (
                    <div className="space-y-2 rounded-xl border border-border/70 bg-background/40 p-4">
                      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
                        <Lightbulb className="h-3.5 w-3.5" />
                        Tips de ingeniería senior
                      </p>
                      <ul className="space-y-1.5 text-xs leading-5 text-muted-foreground">
                        {tpl.tips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </TabsContent>
    </Tabs>
  );
}

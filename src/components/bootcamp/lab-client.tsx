"use client";

import * as React from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Code2,
  GitPullRequest,
  History,
  Lightbulb,
  Loader2,
  Send,
  ShieldAlert,
  Sparkles,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { TechBadge } from "@/components/common/tech-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { LAB_CHALLENGES, type LabChallenge } from "@/content/projects-and-lab";
import type { CodeReviewIssue } from "@/db/schema";
import { formatDuration } from "@/lib/curriculum-logic";
import { cn } from "@/lib/utils";

export interface CodeReviewSubmissionDTO {
  id: string;
  title: string;
  language: string;
  sourceUrl: string | null;
  code: string;
  score: number;
  summary: string;
  issues: CodeReviewIssue[];
  positives: string[];
  createdAt: string;
}

interface LabClientProps {
  initialSubmissions: CodeReviewSubmissionDTO[];
}

const LEVELS: Array<"Todos" | LabChallenge["level"]> = [
  "Todos",
  "Fundamental",
  "Intermedio",
  "Avanzado",
  "Producción",
];

function getScoreStyle(score: number) {
  if (score >= 85) {
    return "border-emerald-500/40 bg-emerald-500/15 text-emerald-400";
  }
  if (score >= 65) {
    return "border-sky-500/40 bg-sky-500/15 text-sky-400";
  }
  return "border-rose-500/40 bg-rose-500/15 text-rose-400";
}

function getLevelStyle(level: LabChallenge["level"]) {
  switch (level) {
    case "Fundamental":
      return "border-emerald-500/35 bg-emerald-500/10 text-emerald-400";
    case "Intermedio":
      return "border-sky-500/35 bg-sky-500/10 text-sky-400";
    case "Avanzado":
      return "border-amber-500/35 bg-amber-500/10 text-amber-400";
    case "Producción":
      return "border-purple-500/35 bg-purple-500/10 text-purple-400";
  }
}

function getSeverityConfig(severity: CodeReviewIssue["severity"]) {
  switch (severity) {
    case "critical":
      return {
        label: "Crítico",
        container: "border-rose-500/35 bg-rose-500/8",
        badge: "border-rose-500/40 bg-rose-500/15 text-rose-400",
        icon: ShieldAlert,
        iconClass: "text-rose-400",
      };
    case "warning":
      return {
        label: "Advertencia",
        container: "border-amber-500/35 bg-amber-500/8",
        badge: "border-amber-500/40 bg-amber-500/15 text-amber-400",
        icon: AlertTriangle,
        iconClass: "text-amber-400",
      };
    case "suggestion":
      return {
        label: "Sugerencia",
        container: "border-sky-500/35 bg-sky-500/8",
        badge: "border-sky-500/40 bg-sky-500/15 text-sky-400",
        icon: Lightbulb,
        iconClass: "text-sky-400",
      };
  }
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("es-UY", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function LabClient({ initialSubmissions }: LabClientProps) {
  const [activeTab, setActiveTab] = React.useState("reviewer");
  const [submissions, setSubmissions] = React.useState<CodeReviewSubmissionDTO[]>(initialSubmissions);
  const [selectedId, setSelectedId] = React.useState<string | null>(initialSubmissions[0]?.id ?? null);

  // Form state
  const [title, setTitle] = React.useState("");
  const [language, setLanguage] = React.useState("typescript");
  const [sourceUrl, setSourceUrl] = React.useState("");
  const [code, setCode] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  // Challenges state
  const [levelFilter, setLevelFilter] = React.useState<"Todos" | LabChallenge["level"]>("Todos");
  const [openHints, setOpenHints] = React.useState<Record<string, boolean>>({});

  const activeReview = React.useMemo(
    () => submissions.find((s) => s.id === selectedId) ?? submissions[0] ?? null,
    [submissions, selectedId],
  );

  const filteredChallenges = React.useMemo(
    () => (levelFilter === "Todos" ? LAB_CHALLENGES : LAB_CHALLENGES.filter((c) => c.level === levelFilter)),
    [levelFilter],
  );

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      toast.error("Ingresá un título descriptivo para el Pull Request o módulo.");
      return;
    }
    if (!code.trim() && !sourceUrl.trim()) {
      toast.error("Pegá el código a revisar o ingresá una URL válida de GitHub.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/ai/code-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          language,
          code: code.trim() || undefined,
          sourceUrl: sourceUrl.trim(),
        }),
      });
      const data = (await res.json()) as {
        submission?: CodeReviewSubmissionDTO;
        error?: string;
      };
      if (!res.ok || !data.submission) {
        toast.error(data.error ?? "No se pudo completar la revisión de código.");
        return;
      }

      const created = data.submission;
      setSubmissions((prev) => [created, ...prev]);
      setSelectedId(created.id);
      toast.success(`Revisión completada: ${created.score}/100`);
    } catch {
      toast.error("Error de red al contactar al Revisor IA.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendChallengeToReviewer = (challenge: LabChallenge) => {
    setTitle(challenge.title);
    setLanguage(challenge.language);
    setCode(challenge.starterCode);
    setSourceUrl("");
    setActiveTab("reviewer");
    toast.info(`Reto "${challenge.title}" cargado en el Revisor IA. Completá tu solución y enviá el análisis.`);
  };

  const handleLoadIntoEditor = (sub: CodeReviewSubmissionDTO) => {
    setTitle(sub.title);
    setLanguage(sub.language);
    setSourceUrl(sub.sourceUrl ?? "");
    setCode(sub.code);
    toast.success("Código cargado en el editor para iterar.");
  };

  const toggleHint = (id: string) => {
    setOpenHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
      <TabsList className="h-auto flex-wrap gap-1 border border-border bg-card/80 p-1">
        <TabsTrigger value="reviewer" className="gap-2 px-4 py-2 text-sm">
          <GitPullRequest className="h-4 w-4 text-primary" />
          Revisor de Pull Requests (AI Code Reviewer)
        </TabsTrigger>
        <TabsTrigger value="challenges" className="gap-2 px-4 py-2 text-sm">
          <Trophy className="h-4 w-4 text-amber-400" />
          Retos por Niveles ({LAB_CHALLENGES.length})
        </TabsTrigger>
      </TabsList>

      {/* TAB 1: AI CODE REVIEWER */}
      <TabsContent value="reviewer" className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Form */}
          <Card className="border-border bg-card lg:col-span-7">
            <CardHeader className="border-b border-border/60">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="h-4 w-4 text-primary" />
                Enviar Pull Request o Módulo a Revisión
              </CardTitle>
              <CardDescription>
                Evaluación automática de tipado estricto, seguridad OWASP, concurrencia, complejidad y legibilidad.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="pr-title">Título del PR / Archivo</Label>
                    <Input
                      id="pr-title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ej: feat(billing): prorrateo exacto en centavos"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="pr-language">Lenguaje</Label>
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger id="pr-language" className="w-full">
                        <SelectValue placeholder="Lenguaje" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="typescript">TypeScript</SelectItem>
                        <SelectItem value="tsx">TSX / React</SelectItem>
                        <SelectItem value="sql">PostgreSQL / SQL</SelectItem>
                        <SelectItem value="python">Python</SelectItem>
                        <SelectItem value="javascript">JavaScript</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pr-url">URL de archivo en GitHub (opcional)</Label>
                  <Input
                    id="pr-url"
                    type="url"
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                    placeholder="https://github.com/usuario/repo/blob/main/src/index.ts"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Si dejás el código vacío, intentaremos descargarlo desde esa URL pública de GitHub.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="pr-code">Código fuente o diff</Label>
                    <span className="font-mono text-[11px] text-muted-foreground">{code.length} / 30000</span>
                  </div>
                  <Textarea
                    id="pr-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Pegá tu código TypeScript, SQL o Python acá..."
                    className="min-h-[260px] bg-background/60 font-mono text-xs leading-relaxed"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setTitle("");
                      setSourceUrl("");
                      setCode("");
                    }}
                    disabled={submitting}
                  >
                    Limpiar editor
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                        Analizando PR...
                      </>
                    ) : (
                      <>
                        <Send className="mr-1.5 h-4 w-4" />
                        Ejecutar Code Review IA
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Recent History */}
          <Card className="border-border bg-card lg:col-span-5">
            <CardHeader className="border-b border-border/60">
              <CardTitle className="flex items-center gap-2 text-lg">
                <History className="h-4 w-4 text-sky-400" />
                Historial reciente ({submissions.length})
              </CardTitle>
              <CardDescription>
                Seleccioná una revisión guardada para inspeccionar hallazgos y puntaje.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              {submissions.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border/80 bg-background/40 p-6 text-center text-xs text-muted-foreground">
                  Todavía no enviaste ningún Pull Request a revisión. Probá pegando tu código o enviando uno de los{" "}
                  <button
                    type="button"
                    onClick={() => setActiveTab("challenges")}
                    className="font-semibold text-primary underline underline-offset-4"
                  >
                    Retos por Niveles
                  </button>
                  .
                </div>
              ) : (
                <div className="max-h-[440px] space-y-2.5 overflow-y-auto pr-1">
                  {submissions.map((sub) => {
                    const isSelected = activeReview?.id === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setSelectedId(sub.id)}
                        className={cn(
                          "w-full rounded-xl border p-3 text-left transition-all",
                          isSelected
                            ? "border-primary/70 bg-primary/10 shadow-sm"
                            : "border-border/70 bg-background/50 hover:border-primary/40 hover:bg-secondary/40",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="line-clamp-1 text-sm font-semibold text-foreground">{sub.title}</p>
                          <Badge variant="outline" className={cn("shrink-0 font-mono text-xs", getScoreStyle(sub.score))}>
                            {sub.score}/100
                          </Badge>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <TechBadge name={sub.language} className="py-0 text-[11px]" />
                            <span>{sub.issues.length} hallazgos</span>
                          </div>
                          <span>{formatDate(sub.createdAt)}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Active Review Output */}
        {activeReview ? (
          <Card className="border-border bg-card">
            <CardHeader className="border-b border-border/60">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className={cn("font-mono text-sm font-bold", getScoreStyle(activeReview.score))}>
                      Score: {activeReview.score}/100
                    </Badge>
                    <TechBadge name={activeReview.language} />
                    <span className="text-xs text-muted-foreground">{formatDate(activeReview.createdAt)}</span>
                  </div>
                  <CardTitle className="text-xl">{activeReview.title}</CardTitle>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeReview.sourceUrl ? (
                    <Button variant="outline" size="sm" asChild>
                      <a href={activeReview.sourceUrl} target="_blank" rel="noopener noreferrer">
                        Ver en GitHub
                        <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                      </a>
                    </Button>
                  ) : null}
                  <Button variant="secondary" size="sm" onClick={() => handleLoadIntoEditor(activeReview)}>
                    <Code2 className="mr-1.5 h-3.5 w-3.5" />
                    Cargar en editor
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6 pt-5">
              {/* Summary */}
              <div className="rounded-xl border border-primary/25 bg-primary/8 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">Dictamen del Tech Lead</p>
                <p className="mt-1.5 text-sm leading-6 text-foreground/90">{activeReview.summary}</p>
              </div>

              {/* Issues */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Hallazgos y mejoras ({activeReview.issues.length})
                </h3>
                {activeReview.issues.length === 0 ? (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 text-sm text-emerald-300">
                    ¡Excelente! No se detectaron problemas críticos ni advertencias en esta entrega.
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {activeReview.issues.map((issue, idx) => {
                      const cfg = getSeverityConfig(issue.severity);
                      const Icon = cfg.icon;
                      return (
                        <div key={`${issue.title}-${idx}`} className={cn("rounded-xl border p-4", cfg.container)}>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Icon className={cn("h-4 w-4 shrink-0", cfg.iconClass)} />
                              <span className="text-sm font-semibold text-foreground">{issue.title}</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant="outline" className={cn("text-[11px]", cfg.badge)}>
                                {cfg.label}
                              </Badge>
                              <Badge variant="outline" className="font-mono text-[11px]">
                                {issue.category}
                              </Badge>
                              {issue.line ? (
                                <Badge variant="secondary" className="font-mono text-[11px]">
                                  Línea {issue.line}
                                </Badge>
                              ) : null}
                            </div>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-foreground/85">{issue.detail}</p>
                          <div className="mt-2.5 rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-xs text-muted-foreground">
                            <strong className="text-foreground">Recomendación: </strong>
                            {issue.recommendation}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Positives */}
              {activeReview.positives.length > 0 ? (
                <div className="space-y-2.5">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    Aspectos positivos destacados
                  </h3>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {activeReview.positives.map((pos, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-3 text-sm text-foreground/90"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{pos}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </CardContent>
          </Card>
        ) : null}
      </TabsContent>

      {/* TAB 2: LAB CHALLENGES */}
      <TabsContent value="challenges" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center gap-2">
            {LEVELS.map((lvl) => (
              <Button
                key={lvl}
                type="button"
                size="sm"
                variant={levelFilter === lvl ? "default" : "outline"}
                onClick={() => setLevelFilter(lvl)}
              >
                {lvl}
              </Button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            Mostrando <strong className="text-foreground">{filteredChallenges.length}</strong> de{" "}
            {LAB_CHALLENGES.length} retos
          </span>
        </div>

        <div className="grid gap-6">
          {filteredChallenges.map((challenge) => {
            const hintOpen = Boolean(openHints[challenge.id]);
            return (
              <Card key={challenge.id} className="border-border bg-card">
                <CardHeader className="border-b border-border/60">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className={getLevelStyle(challenge.level)}>
                          {challenge.level}
                        </Badge>
                        <TechBadge name={challenge.language} />
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {formatDuration(challenge.estimatedMinutes)}
                        </span>
                      </div>
                      <CardTitle className="text-xl">{challenge.title}</CardTitle>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleSendChallengeToReviewer(challenge)}
                      className="shrink-0"
                    >
                      <GitPullRequest className="mr-1.5 h-3.5 w-3.5" />
                      Enviar al Revisor IA
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-4">
                  <MarkdownRenderer content={challenge.description} />

                  <div className="flex flex-wrap gap-1.5">
                    {challenge.focusTopics.map((topic) => (
                      <Badge key={topic} variant="secondary" className="text-[11px]">
                        {topic}
                      </Badge>
                    ))}
                  </div>

                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Código base (Starter Code)
                    </p>
                    <MarkdownRenderer content={`\`\`\`${challenge.language}\n${challenge.starterCode}\n\`\`\``} />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => toggleHint(challenge.id)}>
                      <Lightbulb className="mr-1.5 h-3.5 w-3.5 text-amber-400" />
                      {hintOpen ? "Ocultar pista" : "Ver pista técnica"}
                    </Button>
                  </div>

                  {hintOpen ? (
                    <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-foreground/90">
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
                        Pista de diseño
                      </p>
                      <MarkdownRenderer content={challenge.hint} />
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

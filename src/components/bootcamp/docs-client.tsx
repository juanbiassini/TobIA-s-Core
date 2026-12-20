"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bell,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Clock,
  Database,
  ExternalLink,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { TechBadge } from "@/components/common/tech-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDuration } from "@/lib/curriculum-logic";
import { cn } from "@/lib/utils";

export interface DocChunkDTO {
  id: string;
  slug: string;
  technology: string;
  versionLabel: string;
  title: string;
  sourceUrl: string;
  content: string;
  tags: string[];
}

export interface CurriculumUpdateDTO {
  id: string;
  slug: string;
  lessonSlug: string;
  phaseNumber: number;
  technology: string;
  versionLabel: string;
  title: string;
  summary: string;
  deltaMarkdown: string;
  estimatedMinutes: number;
  publishedAt: string;
  read: boolean;
}

interface RagDocResult {
  title: string;
  technology: string;
  version: string;
  snippet: string;
  url: string;
  score: number;
}

interface RagSearchResponse {
  query: string;
  synthesis: string;
  docs: RagDocResult[];
  webSummary: string | null;
}

interface DocsClientProps {
  initialDocs: DocChunkDTO[];
  initialUpdates: CurriculumUpdateDTO[];
  initialTab: "rag" | "updates";
}

const SUGGESTED_QUERIES = [
  "Next.js 16 use cache y proxy.ts",
  "Vercel AI SDK v7 Output.object y stopWhen",
  "pgvector 0.8 iterative_scan HNSW multi-tenant",
  "React 19 useActionState y useOptimistic",
  "Tailwind CSS v4 @theme y container queries",
  "Drizzle ORM onConflictDoUpdate y transacciones",
];

function getSimilarityColor(score: number) {
  if (score >= 0.45) return "border-emerald-500/40 bg-emerald-500/15 text-emerald-400";
  if (score >= 0.25) return "border-sky-500/40 bg-sky-500/15 text-sky-400";
  return "border-border bg-secondary/70 text-muted-foreground";
}

export function DocsClient({ initialDocs, initialUpdates, initialTab }: DocsClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<"rag" | "updates">(initialTab);

  // RAG Search state
  const [query, setQuery] = React.useState("");
  const [searching, setSearching] = React.useState(false);
  const [searchResult, setSearchResult] = React.useState<RagSearchResponse | null>(null);

  // Catalog filter state
  const [techFilter, setTechFilter] = React.useState<string>("Todas");
  const [catalogSearch, setCatalogSearch] = React.useState("");

  // Delta updates state
  const [updates, setUpdates] = React.useState<CurriculumUpdateDTO[]>(initialUpdates);
  const [updateFilter, setUpdateFilter] = React.useState<"all" | "unread" | "read">("all");
  const [markingId, setMarkingId] = React.useState<string | null>(null);

  const unreadCount = React.useMemo(() => updates.filter((u) => !u.read).length, [updates]);

  const technologies = React.useMemo(
    () => ["Todas", ...Array.from(new Set(initialDocs.map((d) => d.technology)))],
    [initialDocs],
  );

  const filteredCatalog = React.useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return initialDocs.filter((doc) => {
      if (techFilter !== "Todas" && doc.technology !== techFilter) return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.technology.toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q) ||
        doc.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [initialDocs, techFilter, catalogSearch]);

  const filteredUpdates = React.useMemo(() => {
    if (updateFilter === "unread") return updates.filter((u) => !u.read);
    if (updateFilter === "read") return updates.filter((u) => u.read);
    return updates;
  }, [updates, updateFilter]);

  const runSearch = async (targetQuery: string) => {
    const cleaned = targetQuery.trim();
    if (cleaned.length < 2) {
      toast.error("Ingresá al menos 2 caracteres para buscar en el índice vectorial.");
      return;
    }

    setQuery(cleaned);
    setSearching(true);
    try {
      const res = await fetch("/api/ai/docs-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: cleaned }),
      });
      const data = (await res.json()) as Partial<RagSearchResponse> & { error?: string };
      if (!res.ok || !data.synthesis) {
        toast.error(data.error ?? "No pudimos completar la búsqueda RAG.");
        return;
      }

      setSearchResult({
        query: data.query ?? cleaned,
        synthesis: data.synthesis,
        docs: data.docs ?? [],
        webSummary: data.webSummary ?? null,
      });
    } catch {
      toast.error("Error de red al consultar /api/ai/docs-search.");
    } finally {
      setSearching(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  const handleMarkAsRead = async (updateId: string) => {
    setMarkingId(updateId);
    try {
      const res = await fetch("/api/bootcamp/lesson-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "update", updateId }),
      });
      if (!res.ok) {
        toast.error("No pudimos marcar la actualización como leída.");
        return;
      }

      setUpdates((prev) => prev.map((u) => (u.id === updateId ? { ...u, read: true } : u)));
      toast.success("Actualización delta marcada como leída.");
      router.refresh();
    } catch {
      toast.error("Error de red al guardar el estado de lectura.");
    } finally {
      setMarkingId(null);
    }
  };

  return (
    <Tabs
      value={activeTab}
      onValueChange={(v) => setActiveTab(v === "updates" ? "updates" : "rag")}
      className="space-y-6"
    >
      <TabsList className="h-auto flex-wrap gap-1 border border-border bg-card/80 p-1">
        <TabsTrigger value="rag" className="gap-2 px-4 py-2 text-sm">
          <Database className="h-4 w-4 text-primary" />
          Buscador &amp; Curador RAG (pgvector)
        </TabsTrigger>
        <TabsTrigger value="updates" className="gap-2 px-4 py-2 text-sm">
          <Bell className="h-4 w-4 text-sky-400" />
          Actualizaciones Delta
          {unreadCount > 0 ? (
            <Badge className="ml-1 h-5 rounded-full bg-sky-500 px-1.5 font-mono text-[10px] text-slate-950">
              {unreadCount}
            </Badge>
          ) : null}
        </TabsTrigger>
      </TabsList>

      {/* TAB 1: RAG SEARCH & DOC CATALOG */}
      <TabsContent value="rag" className="space-y-8">
        <Card className="border-border bg-card">
          <CardHeader className="border-b border-border/60">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-4 w-4 text-primary" />
              Consulta Semántica sobre Documentación Oficial 2026/2027
            </CardTitle>
            <CardDescription>
              Busca por similitud vectorial en <code className="font-mono text-foreground">doc_chunk</code> (
              <code className="font-mono text-foreground">pgvector</code> HNSW) y sintetiza una respuesta curada con
              citas verificables.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ej: ¿Cómo funciona use cache y proxy.ts en Next.js 16?"
                  className="h-10 bg-background/60 pl-9"
                />
              </div>
              <Button type="submit" disabled={searching} className="h-10 px-5">
                {searching ? (
                  <>
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    Buscando...
                  </>
                ) : (
                  <>
                    <Search className="mr-1.5 h-4 w-4" />
                    Buscar y sintetizar
                  </>
                )}
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">Consultas rápidas:</span>
              {SUGGESTED_QUERIES.map((sq) => (
                <button
                  key={sq}
                  type="button"
                  disabled={searching}
                  onClick={() => void runSearch(sq)}
                  className="rounded-full border border-border/80 bg-secondary/50 px-3 py-1 text-xs text-foreground/85 transition-colors hover:border-primary/50 hover:bg-primary/15 hover:text-primary"
                >
                  {sq}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* RAG Search Results */}
        {searchResult ? (
          <div className="space-y-5">
            <Card className="border-primary/35 bg-primary/5">
              <CardHeader className="border-b border-primary/20">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-lg text-foreground">
                    <Sparkles className="h-4 w-4 text-sky-400" />
                    Síntesis Curada para &ldquo;{searchResult.query}&rdquo;
                  </CardTitle>
                  <Badge variant="outline" className="border-primary/40 bg-primary/15 font-mono text-xs text-sky-300">
                    {searchResult.docs.length} fuentes citadas
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <MarkdownRenderer content={searchResult.synthesis} />
                {searchResult.webSummary ? (
                  <div className="rounded-xl border border-border/70 bg-background/60 p-3.5 text-xs leading-5 text-muted-foreground">
                    <strong className="text-foreground">Enriquecimiento web adicional: </strong>
                    {searchResult.webSummary}
                  </div>
                ) : null}
              </CardContent>
            </Card>

            {searchResult.docs.length > 0 ? (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Documentos recuperados por similitud coseno (`pgvector`)
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {searchResult.docs.map((doc, idx) => (
                    <Card key={`${doc.url}-${idx}`} className="border-border bg-card">
                      <CardHeader className="border-b border-border/60">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="secondary" className="font-mono text-[11px]">
                              [{idx + 1}]
                            </Badge>
                            <TechBadge name={doc.technology} />
                            <Badge variant="outline" className="font-mono text-[11px] text-sky-300">
                              {doc.version}
                            </Badge>
                          </div>
                          <Badge
                            variant="outline"
                            className={cn("font-mono text-[11px]", getSimilarityColor(doc.score))}
                          >
                            Similitud: {(doc.score * 100).toFixed(1)}% ({doc.score.toFixed(3)})
                          </Badge>
                        </div>
                        <CardTitle className="mt-2 text-base">{doc.title}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3 pt-4">
                        <p className="text-xs leading-6 text-muted-foreground">{doc.snippet}...</p>
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
                        >
                          Documentación oficial
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Initial Seeded docChunk Catalog */}
        <section className="space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight">
                <BookMarked className="h-5 w-5 text-primary" />
                Catálogo Vectorial Indexado ({initialDocs.length} fichas)
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Base curada en PostgreSQL + <code className="font-mono">pgvector</code> con versiones actualizadas del
                stack 2026/2027.
              </p>
            </div>
            <Input
              value={catalogSearch}
              onChange={(e) => setCatalogSearch(e.target.value)}
              placeholder="Filtrar catálogo por tema o tag..."
              className="h-9 bg-card sm:w-64"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {technologies.map((tech) => (
              <Button
                key={tech}
                type="button"
                size="sm"
                variant={techFilter === tech ? "default" : "outline"}
                onClick={() => setTechFilter(tech)}
              >
                {tech}
              </Button>
            ))}
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No hay fichas en el catálogo que coincidan con el filtro actual.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredCatalog.map((doc) => (
                <Card key={doc.id} className="flex flex-col justify-between border-border bg-card">
                  <CardHeader className="border-b border-border/60">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <TechBadge name={doc.technology} />
                      <Badge variant="outline" className="border-primary/30 bg-primary/10 font-mono text-[11px] text-sky-300">
                        {doc.versionLabel}
                      </Badge>
                    </div>
                    <CardTitle className="mt-2 text-base">{doc.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col justify-between space-y-4 pt-4">
                    <div className="space-y-3">
                      <p className="text-xs leading-6 text-foreground/85">{doc.content}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {doc.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="font-mono text-[10px]">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border/50 pt-3">
                      <a
                        href={doc.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                      >
                        Fuente oficial
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => void runSearch(`${doc.technology} ${doc.title}`)}
                      >
                        <Sparkles className="mr-1 h-3 w-3 text-primary" />
                        Sintetizar con IA
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </TabsContent>

      {/* TAB 2: DELTA UPDATES */}
      <TabsContent value="updates" className="space-y-6">
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={updateFilter === "all" ? "default" : "outline"}
              onClick={() => setUpdateFilter("all")}
            >
              Todas ({updates.length})
            </Button>
            <Button
              type="button"
              size="sm"
              variant={updateFilter === "unread" ? "default" : "outline"}
              onClick={() => setUpdateFilter("unread")}
            >
              Pendientes ({unreadCount})
            </Button>
            <Button
              type="button"
              size="sm"
              variant={updateFilter === "read" ? "default" : "outline"}
              onClick={() => setUpdateFilter("read")}
            >
              Leídas ({updates.length - unreadCount})
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Consumí únicamente los cambios clave entre versiones sin repetir lecciones completas.
          </p>
        </div>

        {filteredUpdates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-sm text-muted-foreground">
            {updateFilter === "unread"
              ? "¡Estás al día! Ya marcaste todas las actualizaciones delta como leídas."
              : "No hay actualizaciones delta disponibles en esta vista."}
          </div>
        ) : (
          <div className="space-y-6">
            {filteredUpdates.map((upd) => {
              const isMarking = markingId === upd.id;
              return (
                <Card
                  key={upd.id}
                  className={cn(
                    "border-border bg-card transition-colors",
                    !upd.read && "border-sky-500/40 shadow-sm shadow-sky-500/5",
                  )}
                >
                  <CardHeader className="border-b border-border/60">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {upd.read ? (
                            <Badge
                              variant="outline"
                              className="border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                            >
                              <CheckCircle2 className="mr-1 h-3 w-3" />
                              Leída
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="border-sky-500/40 bg-sky-500/15 text-sky-400">
                              <Bell className="mr-1 h-3 w-3" />
                              Nueva actualización
                            </Badge>
                          )}
                          <TechBadge name={upd.technology} />
                          <Badge variant="secondary" className="font-mono text-[11px]">
                            {upd.versionLabel}
                          </Badge>
                          <Badge variant="outline" className="font-mono text-[11px]">
                            Fase {upd.phaseNumber}
                          </Badge>
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDuration(upd.estimatedMinutes)}
                          </span>
                        </div>
                        <CardTitle className="text-xl">{upd.title}</CardTitle>
                        <CardDescription className="leading-6">{upd.summary}</CardDescription>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/bootcamp/lessons/${upd.lessonSlug}`}>
                            <BookOpen className="mr-1.5 h-3.5 w-3.5" />
                            Ir a la lección
                            <ArrowRight className="ml-1 h-3.5 w-3.5" />
                          </Link>
                        </Button>

                        <Button
                          type="button"
                          size="sm"
                          variant={upd.read ? "outline" : "default"}
                          disabled={upd.read || isMarking}
                          onClick={() => handleMarkAsRead(upd.id)}
                          className={upd.read ? "border-emerald-500/40 text-emerald-400" : ""}
                        >
                          {isMarking ? (
                            <>
                              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                              Guardando...
                            </>
                          ) : upd.read ? (
                            <>
                              <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                              Leída
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                              Marcar como leída
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-5">
                    <div className="rounded-xl border border-border/70 bg-background/40 p-5">
                      <MarkdownRenderer content={upd.deltaMarkdown} />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}

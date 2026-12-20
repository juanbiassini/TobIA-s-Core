"use client";

import * as React from "react";
import {
  BookOpen,
  Download,
  Edit3,
  Eye,
  FileDown,
  Loader2,
  NotebookPen,
  Plus,
  Rocket,
  Save,
  Search,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type NoteSourceType = "alis_bootcamp" | "alis_venture" | "manual" | "lesson";

export interface KnowledgeNoteItem {
  id: string;
  userId: string;
  title: string;
  contentMarkdown: string;
  sourceType: string;
  sourceRef: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

interface NotesClientProps {
  initialNotes: KnowledgeNoteItem[];
}

const SOURCE_META: Record<
  NoteSourceType,
  { label: string; className: string; icon: React.ComponentType<{ className?: string }> }
> = {
  alis_bootcamp: {
    label: "alis_bootcamp",
    className: "border-sky-500/40 bg-sky-500/10 text-sky-400",
    icon: Sparkles,
  },
  alis_venture: {
    label: "alis_venture",
    className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
    icon: Rocket,
  },
  lesson: {
    label: "lesson",
    className: "border-amber-500/40 bg-amber-500/10 text-amber-400",
    icon: BookOpen,
  },
  manual: {
    label: "manual",
    className: "border-primary/40 bg-primary/10 text-primary",
    icon: NotebookPen,
  },
};

function getSourceMeta(sourceType: string) {
  if (
    sourceType === "alis_bootcamp" ||
    sourceType === "alis_venture" ||
    sourceType === "lesson" ||
    sourceType === "manual"
  ) {
    return SOURCE_META[sourceType];
  }
  return SOURCE_META.manual;
}

function formatNoteDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("es-UY", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function slugifyFilename(title: string): string {
  const clean = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return clean || "nota";
}

function triggerMarkdownDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function formatNoteAsMarkdown(note: KnowledgeNoteItem): string {
  const tagsLine = note.tags.length > 0 ? note.tags.join(", ") : "sin etiquetas";
  const lines = [
    `# ${note.title}`,
    "",
    `> **Origen:** \`${note.sourceType}\`${note.sourceRef ? ` (${note.sourceRef})` : ""} · **Tags:** ${tagsLine} · **Actualizado:** ${formatNoteDate(note.updatedAt)}`,
    "",
    note.contentMarkdown.trim(),
    "",
  ];
  return lines.join("\n");
}

function parseTagsInput(raw: string): string[] {
  const unique = new Set<string>();
  for (const part of raw.split(",")) {
    const clean = part.trim().slice(0, 40);
    if (clean) unique.add(clean);
    if (unique.size >= 12) break;
  }
  return Array.from(unique);
}

export function NotesClient({ initialNotes }: NotesClientProps) {
  const [notes, setNotes] = React.useState<KnowledgeNoteItem[]>(initialNotes);
  const [selectedId, setSelectedId] = React.useState<string | null>(initialNotes[0]?.id ?? null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeTag, setActiveTag] = React.useState<string | null>(null);
  const [activeSource, setActiveSource] = React.useState<NoteSourceType | "all">("all");

  // Editor state ("view" | "create" | "edit")
  const [mode, setMode] = React.useState<"view" | "create" | "edit">(
    initialNotes.length === 0 ? "create" : "view",
  );
  const [draftTitle, setDraftTitle] = React.useState("");
  const [draftContent, setDraftContent] = React.useState("");
  const [draftTagsInput, setDraftTagsInput] = React.useState("");
  const [draftSourceType, setDraftSourceType] = React.useState<NoteSourceType>("manual");
  const [draftSourceRef, setDraftSourceRef] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  // Collect all unique tags with counts
  const allTags = React.useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of notes) {
      for (const t of n.tags) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0], "es"));
  }, [notes]);

  // Full-text + tag + sourceType filter
  const filteredNotes = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (activeTag && !n.tags.includes(activeTag)) return false;
      if (activeSource !== "all" && n.sourceType !== activeSource) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.contentMarkdown.toLowerCase().includes(q) ||
        (n.sourceRef ?? "").toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [notes, searchQuery, activeTag, activeSource]);

  const selectedNote = React.useMemo(
    () => notes.find((n) => n.id === selectedId) ?? null,
    [notes, selectedId],
  );

  const openCreateMode = () => {
    setMode("create");
    setDraftTitle("");
    setDraftContent("");
    setDraftTagsInput("");
    setDraftSourceType("manual");
    setDraftSourceRef("");
  };

  const openEditMode = (note: KnowledgeNoteItem) => {
    setSelectedId(note.id);
    setMode("edit");
    setDraftTitle(note.title);
    setDraftContent(note.contentMarkdown);
    setDraftTagsInput(note.tags.join(", "));
  };

  const handleSelectNote = (note: KnowledgeNoteItem) => {
    setSelectedId(note.id);
    setMode("view");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = draftTitle.trim();
    const contentMarkdown = draftContent.trim();
    const tags = parseTagsInput(draftTagsInput);

    if (!title) {
      toast.error("Agregá un título para la nota.");
      return;
    }
    if (!contentMarkdown) {
      toast.error("Escribí contenido Markdown antes de guardar.");
      return;
    }

    setSaving(true);
    try {
      if (mode === "create") {
        const res = await fetch("/api/notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            contentMarkdown,
            sourceType: draftSourceType,
            sourceRef: draftSourceRef.trim() || null,
            tags,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          note?: KnowledgeNoteItem;
          error?: string;
        };
        if (!res.ok || !data.note) {
          throw new Error(data.error || "No se pudo crear la nota");
        }
        setNotes((prev) => [data.note!, ...prev]);
        setSelectedId(data.note.id);
        setMode("view");
        toast.success("Nota guardada en tu Second Brain");
      } else if (mode === "edit" && selectedNote) {
        const res = await fetch("/api/notes", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: selectedNote.id,
            title,
            contentMarkdown,
            tags,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          note?: KnowledgeNoteItem;
          error?: string;
        };
        if (!res.ok || !data.note) {
          throw new Error(data.error || "No se pudo actualizar la nota");
        }
        setNotes((prev) => [data.note!, ...prev.filter((item) => item.id !== data.note!.id)]);
        setSelectedId(data.note.id);
        setMode("view");
        toast.success("Nota actualizada");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al guardar la nota.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (noteId: string) => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/notes?id=${encodeURIComponent(noteId)}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok) {
        throw new Error(data.error || "No se pudo eliminar la nota");
      }
      const remaining = notes.filter((n) => n.id !== noteId);
      setNotes(remaining);
      setSelectedId(remaining[0]?.id ?? null);
      setMode(remaining.length === 0 ? "create" : "view");
      toast.success("Nota eliminada");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al eliminar la nota.");
    } finally {
      setDeleting(false);
    }
  };

  const handleExportSingle = (note: KnowledgeNoteItem) => {
    const filename = `${slugifyFilename(note.title)}.md`;
    triggerMarkdownDownload(filename, formatNoteAsMarkdown(note));
    toast.success(`Descargado ${filename}`);
  };

  const handleExportAll = () => {
    const targetNotes = filteredNotes.length > 0 && (searchQuery || activeTag || activeSource !== "all")
      ? filteredNotes
      : notes;
    if (targetNotes.length === 0) {
      toast.info("No hay notas para exportar.");
      return;
    }
    const header = [
      "# Cuaderno de Notas y Conocimiento — TobIA's Core",
      "",
      `> Exportado el ${new Date().toLocaleString("es-UY")} · Total: ${targetNotes.length} nota${targetNotes.length === 1 ? "" : "s"}`,
      "",
      "---",
      "",
    ].join("\n");
    const body = targetNotes.map(formatNoteAsMarkdown).join("\n---\n\n");
    const dateStamp = new Date().toISOString().slice(0, 10);
    const filename = `tobias-core-second-brain-${dateStamp}.md`;
    triggerMarkdownDownload(filename, `${header}${body}`);
    toast.success(`Exportadas ${targetNotes.length} notas en ${filename}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Second Brain</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Cuaderno de Notas y Conocimiento</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Centralizá apuntes de lecciones, mentorías con Alis y tus propias notas técnicas en Markdown con búsqueda
            instantánea y exportación `.md`.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={handleExportAll} disabled={notes.length === 0}>
            <Download className="mr-1.5 h-4 w-4" />
            Exportar todo (.md)
          </Button>
          <Button type="button" onClick={openCreateMode}>
            <Plus className="mr-1.5 h-4 w-4" />
            Nueva nota
          </Button>
        </div>
      </div>

      {/* Search + Filters Bar */}
      <Card className="border-border bg-card">
        <CardContent className="space-y-4 pt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar en títulos, contenido Markdown, referencias o tags..."
                className="h-10 bg-background pl-9 pr-9"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Limpiar búsqueda"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <Select
              value={activeSource}
              onValueChange={(v) => setActiveSource(v as NoteSourceType | "all")}
            >
              <SelectTrigger className="h-10 w-full bg-background sm:w-52">
                <SelectValue placeholder="Filtrar por origen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los orígenes</SelectItem>
                <SelectItem value="manual">manual</SelectItem>
                <SelectItem value="alis_bootcamp">alis_bootcamp</SelectItem>
                <SelectItem value="alis_venture">alis_venture</SelectItem>
                <SelectItem value="lesson">lesson</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tag Filter Pills */}
          {allTags.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Tag className="h-3.5 w-3.5" />
                Tags:
              </span>
              <button
                type="button"
                onClick={() => setActiveTag(null)}
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
                  activeTag === null
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                Todas ({notes.length})
              </button>
              {allTags.map(([tag, count]) => {
                const active = activeTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setActiveTag(active ? null : tag)}
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
                      active
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    #{tag} <span className="opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Main Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left List of Notes */}
        <aside className="lg:col-span-4">
          <Card className="border-border bg-card">
            <CardHeader className="border-b border-border/70 pb-3">
              <CardTitle className="text-sm font-semibold">
                Notas ({filteredNotes.length}
                {filteredNotes.length !== notes.length ? ` de ${notes.length}` : ""})
              </CardTitle>
              <CardDescription className="text-xs">
                Seleccioná una nota para leer, editar o exportar.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3">
              {filteredNotes.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-6 text-center">
                  <p className="text-xs text-muted-foreground">
                    {notes.length === 0
                      ? "Tu Second Brain está vacío. Creá tu primera nota en Markdown."
                      : "No encontramos notas con esos filtros."}
                  </p>
                  {notes.length > 0 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="mt-2 text-xs"
                      onClick={() => {
                        setSearchQuery("");
                        setActiveTag(null);
                        setActiveSource("all");
                      }}
                    >
                      Limpiar filtros
                    </Button>
                  ) : null}
                </div>
              ) : (
                <div className="max-h-[600px] space-y-2 overflow-y-auto pr-1">
                  {filteredNotes.map((note) => {
                    const isSelected = mode !== "create" && note.id === selectedNote?.id;
                    const meta = getSourceMeta(note.sourceType);
                    const SourceIcon = meta.icon;
                    return (
                      <button
                        key={note.id}
                        type="button"
                        onClick={() => handleSelectNote(note)}
                        className={cn(
                          "w-full rounded-xl border p-3 text-left transition-colors",
                          isSelected
                            ? "border-primary bg-primary/10"
                            : "border-border/70 bg-background/40 hover:border-primary/40 hover:bg-secondary/40",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="line-clamp-1 text-sm font-semibold text-foreground">{note.title}</h3>
                          <Badge variant="outline" className={cn("shrink-0 text-[10px]", meta.className)}>
                            <SourceIcon className="mr-1 h-2.5 w-2.5" />
                            {meta.label}
                          </Badge>
                        </div>

                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {note.contentMarkdown.replace(/[#*`>_]/g, "").slice(0, 120)}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex flex-wrap gap-1">
                            {note.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                              >
                                #{tag}
                              </span>
                            ))}
                            {note.tags.length > 3 ? (
                              <span className="text-[10px] text-muted-foreground">+{note.tags.length - 3}</span>
                            ) : null}
                          </div>
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(note.updatedAt).toLocaleDateString("es-UY", {
                              day: "2-digit",
                              month: "short",
                            })}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </aside>

        {/* Right Detail Viewer / Markdown Editor */}
        <section className="lg:col-span-8">
          {mode === "create" || mode === "edit" ? (
            <Card className="border-border bg-card">
              <form onSubmit={handleSave}>
                <CardHeader className="border-b border-border/70 pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <CardTitle className="text-lg">
                        {mode === "create" ? "Nueva nota Markdown" : "Editar nota"}
                      </CardTitle>
                      <CardDescription>
                        Usá Markdown completo (encabezados, tablas, bloques de código con resaltado).
                      </CardDescription>
                    </div>
                    {notes.length > 0 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setMode("view")}
                      >
                        Cancelar
                      </Button>
                    ) : null}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4 pt-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="note-title">Título</Label>
                      <Input
                        id="note-title"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        placeholder="Ej: Patrones de concurrencia en PostgreSQL con Drizzle"
                        maxLength={200}
                        className="bg-background"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="note-tags">Etiquetas (separadas por coma)</Label>
                      <Input
                        id="note-tags"
                        value={draftTagsInput}
                        onChange={(e) => setDraftTagsInput(e.target.value)}
                        placeholder="nextjs, postgresql, arquitectura"
                        className="bg-background"
                      />
                    </div>

                    {mode === "create" ? (
                      <div className="space-y-1.5">
                        <Label>Origen (`sourceType`)</Label>
                        <Select
                          value={draftSourceType}
                          onValueChange={(v) => setDraftSourceType(v as NoteSourceType)}
                        >
                          <SelectTrigger className="w-full bg-background">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="manual">manual</SelectItem>
                            <SelectItem value="lesson">lesson</SelectItem>
                            <SelectItem value="alis_bootcamp">alis_bootcamp</SelectItem>
                            <SelectItem value="alis_venture">alis_venture</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <Label>Origen</Label>
                        <div className="flex h-8 items-center">
                          <Badge variant="outline" className={getSourceMeta(selectedNote?.sourceType ?? "manual").className}>
                            {selectedNote?.sourceType ?? "manual"}
                          </Badge>
                        </div>
                      </div>
                    )}
                  </div>

                  {mode === "create" ? (
                    <div className="space-y-1.5">
                      <Label htmlFor="note-ref">Referencia opcional (lección, URL o proyecto)</Label>
                      <Input
                        id="note-ref"
                        value={draftSourceRef}
                        onChange={(e) => setDraftSourceRef(e.target.value)}
                        placeholder="Ej: semana-4-pgvector"
                        maxLength={200}
                        className="bg-background"
                      />
                    </div>
                  ) : null}

                  <Tabs defaultValue="write" className="w-full">
                    <div className="flex items-center justify-between">
                      <Label>Contenido Markdown</Label>
                      <TabsList>
                        <TabsTrigger value="write">
                          <Edit3 className="h-3.5 w-3.5" />
                          Escribir
                        </TabsTrigger>
                        <TabsTrigger value="preview">
                          <Eye className="h-3.5 w-3.5" />
                          Vista previa
                        </TabsTrigger>
                      </TabsList>
                    </div>

                    <TabsContent value="write" className="mt-2">
                      <Textarea
                        value={draftContent}
                        onChange={(e) => setDraftContent(e.target.value)}
                        rows={14}
                        placeholder={`## Ideas clave\n\n- Validá siempre en el servidor con Zod.\n\n\`\`\`ts\nconst ok = schema.safeParse(body);\n\`\`\``}
                        className="min-h-[300px] bg-background font-mono text-[13px] leading-relaxed"
                      />
                    </TabsContent>

                    <TabsContent value="preview" className="mt-2">
                      <div className="min-h-[300px] rounded-xl border border-border bg-background/50 p-4">
                        {draftContent.trim() ? (
                          <MarkdownRenderer content={draftContent} />
                        ) : (
                          <p className="text-sm text-muted-foreground">
                            Escribí algo en la pestaña &quot;Escribir&quot; para previsualizar el Markdown renderizado.
                          </p>
                        )}
                      </div>
                    </TabsContent>
                  </Tabs>

                  <div className="flex justify-end gap-2 pt-2">
                    <Button type="submit" disabled={saving}>
                      {saving ? (
                        <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="mr-1.5 h-4 w-4" />
                      )}
                      {mode === "create" ? "Guardar nota" : "Guardar cambios"}
                    </Button>
                  </div>
                </CardContent>
              </form>
            </Card>
          ) : selectedNote ? (
            <Card className="border-border bg-card">
              <CardHeader className="border-b border-border/70 pb-4">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {(() => {
                        const meta = getSourceMeta(selectedNote.sourceType);
                        const SourceIcon = meta.icon;
                        return (
                          <Badge variant="outline" className={meta.className}>
                            <SourceIcon className="mr-1 h-3 w-3" />
                            {meta.label}
                          </Badge>
                        );
                      })()}
                      {selectedNote.sourceRef ? (
                        <Badge variant="secondary" className="font-mono text-[11px]">
                          {selectedNote.sourceRef}
                        </Badge>
                      ) : null}
                      <span className="text-xs text-muted-foreground">
                        Actualizado: {formatNoteDate(selectedNote.updatedAt)}
                      </span>
                    </div>
                    <CardTitle className="text-2xl font-bold tracking-tight">{selectedNote.title}</CardTitle>
                    {selectedNote.tags.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {selectedNote.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setActiveTag(tag)}
                            className="rounded-full border border-border bg-muted/50 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleExportSingle(selectedNote)}
                    >
                      <FileDown className="mr-1.5 h-3.5 w-3.5" />
                      Exportar .md
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditMode(selectedNote)}
                    >
                      <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                      Editar
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button type="button" variant="destructive" size="sm" disabled={deleting}>
                          <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                          Eliminar
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>¿Eliminar esta nota?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Se borrará permanentemente &quot;{selectedNote.title}&quot; de tu Cuaderno de Conocimiento.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            variant="destructive"
                            onClick={() => void handleDelete(selectedNote.id)}
                          >
                            {deleting ? "Eliminando..." : "Eliminar nota"}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-6">
                <MarkdownRenderer content={selectedNote.contentMarkdown} />
              </CardContent>
            </Card>
          ) : (
            <Card className="border-dashed border-border bg-card/60 py-14 text-center">
              <CardContent className="mx-auto max-w-md space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                  <NotebookPen className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold">Tu Second Brain está listo</h2>
                <p className="text-sm text-muted-foreground">
                  Creá una nota nueva o guardá respuestas desde el chat de Alis para construir tu base de
                  conocimiento técnica.
                </p>
                <Button type="button" onClick={openCreateMode}>
                  <Plus className="mr-1.5 h-4 w-4" />
                  Crear primera nota
                </Button>
              </CardContent>
            </Card>
          )}
        </section>
      </div>
    </div>
  );
}

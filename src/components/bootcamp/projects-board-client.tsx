"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ExternalLink,
  FolderGit2,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { CASE_STUDY_BRANDS, CaseStudyBrandCard } from "@/components/common/case-study-brands";
import { TechBadge } from "@/components/common/tech-icon";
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
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface UserProjectDTO {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  status: string;
  isExternal: boolean;
  featuredInPortfolio: boolean;
  stack: string[];
  repoUrl: string | null;
  demoUrl: string | null;
}

const STATUS_META: Record<string, { label: string; style: string }> = {
  completed: { label: "Completado", style: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400" },
  in_progress: { label: "En progreso", style: "border-sky-500/40 bg-sky-500/10 text-sky-400" },
  pending: { label: "Pendiente", style: "border-border bg-muted/40 text-muted-foreground" },
};

export function ProjectsBoardClient({ initialProjects }: { initialProjects: UserProjectDTO[] }) {
  const router = useRouter();
  const [projects, setProjects] = React.useState(initialProjects);
  const [filter, setFilter] = React.useState<"all" | "pending" | "in_progress" | "completed">("all");
  const [open, setOpen] = React.useState(false);
  const [creating, setCreating] = React.useState(false);
  const [restoring, setRestoring] = React.useState(false);

  // Create form
  const [title, setTitle] = React.useState("");
  const [tagline, setTagline] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [stackRaw, setStackRaw] = React.useState("Next.js, TypeScript, PostgreSQL");
  const [repoUrl, setRepoUrl] = React.useState("");
  const [demoUrl, setDemoUrl] = React.useState("");

  // Edit dialog state
  const [editing, setEditing] = React.useState<UserProjectDTO | null>(null);
  const [editTitle, setEditTitle] = React.useState("");
  const [editTagline, setEditTagline] = React.useState("");
  const [editDescription, setEditDescription] = React.useState("");
  const [editStackRaw, setEditStackRaw] = React.useState("");
  const [editRepo, setEditRepo] = React.useState("");
  const [editDemo, setEditDemo] = React.useState("");
  const [editStatus, setEditStatus] = React.useState<"pending" | "in_progress" | "completed">("pending");
  const [savingEdit, setSavingEdit] = React.useState(false);

  // Delete dialog state
  const [deleting, setDeleting] = React.useState<UserProjectDTO | null>(null);
  const [deleteBusy, setDeleteBusy] = React.useState(false);

  const visible = filter === "all" ? projects : projects.filter((p) => p.status === filter);
  const catalogCount = projects.filter((p) => !p.isExternal).length;

  const openEdit = (proj: UserProjectDTO) => {
    setEditing(proj);
    setEditTitle(proj.title);
    setEditTagline(proj.tagline);
    setEditDescription(proj.description);
    setEditStackRaw(proj.stack.join(", "));
    setEditRepo(proj.repoUrl ?? "");
    setEditDemo(proj.demoUrl ?? "");
    setEditStatus(
      proj.status === "completed" || proj.status === "in_progress" ? proj.status : "pending",
    );
  };

  const handleCreateExternal = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const stack = stackRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          tagline,
          description,
          stack,
          repoUrl,
          demoUrl,
          status: "completed",
          featuredInPortfolio: true,
        }),
      });
      if (!res.ok) throw new Error("No se pudo crear el proyecto");
      const data = (await res.json()) as { project: UserProjectDTO };
      setProjects((prev) => [data.project, ...prev]);
      setOpen(false);
      setTitle("");
      setTagline("");
      setDescription("");
      setRepoUrl("");
      setDemoUrl("");
      toast.success("Proyecto agregado y sincronizado con tu Portafolio Público");
      router.refresh();
    } catch {
      toast.error("Revisá los datos del proyecto (las URLs deben empezar con https://).");
    } finally {
      setCreating(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      const stack = editStackRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          title: editTitle.trim(),
          tagline: editTagline.trim(),
          description: editDescription.trim(),
          stack,
          status: editStatus,
          repoUrl: editRepo.trim(),
          demoUrl: editDemo.trim(),
        }),
      });
      const data = (await res.json()) as { project?: UserProjectDTO; error?: string };
      if (!res.ok || !data.project) throw new Error(data.error || "Error guardando");
      setProjects((prev) => prev.map((item) => (item.id === data.project!.id ? data.project! : item)));
      setEditing(null);
      toast.success("Proyecto actualizado correctamente.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudieron guardar los cambios.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const res = await fetch(`/api/projects?id=${encodeURIComponent(deleting.id)}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setProjects((prev) => prev.filter((item) => item.id !== deleting.id));
      toast.success(`Proyecto "${deleting.title}" eliminado.`);
      setDeleting(null);
      router.refresh();
    } catch {
      toast.error("No se pudo eliminar el proyecto.");
    } finally {
      setDeleteBusy(false);
    }
  };

  const handleRestoreCatalog = async () => {
    setRestoring(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore_catalog" }),
      });
      const data = (await res.json()) as { restored?: number; projects?: UserProjectDTO[] };
      if (!res.ok || !data.projects) throw new Error();
      setProjects(data.projects);
      toast.success(
        data.restored && data.restored > 0
          ? `Se restauraron ${data.restored} proyecto(s) del catálogo base.`
          : "El catálogo base ya está completo.",
      );
      router.refresh();
    } catch {
      toast.error("Error restaurando el catálogo base.");
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: `Todos (${projects.length})` },
            { id: "completed", label: `Completados (${projects.filter((p) => p.status === "completed").length})` },
            { id: "in_progress", label: `En progreso (${projects.filter((p) => p.status === "in_progress").length})` },
            { id: "pending", label: `Pendientes (${projects.filter((p) => p.status === "pending").length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                filter === tab.id
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {catalogCount < 6 ? (
            <Button size="sm" variant="outline" onClick={handleRestoreCatalog} disabled={restoring}>
              {restoring ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <RotateCcw className="mr-1.5 h-3.5 w-3.5" />}
              Restaurar catálogo base
            </Button>
          ) : null}

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-1.5 h-4 w-4" />
                Agregar proyecto externo
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Agregar proyecto externo al Portafolio</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateExternal} className="space-y-4">
                <div>
                  <Label>Título del proyecto</Label>
                  <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej: Plataforma Analytics" required className="mt-1" />
                </div>
                <div>
                  <Label>Resumen de impacto (1 línea)</Label>
                  <Input
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="Plataforma SaaS Full-Stack con RAG en pgvector..."
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Stack (separado por comas)</Label>
                  <Input value={stackRaw} onChange={(e) => setStackRaw(e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label>Descripción técnica</Label>
                  <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-1" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label>Repo GitHub (opcional)</Label>
                    <Input value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} placeholder="https://github.com/..." className="mt-1" />
                  </div>
                  <div>
                    <Label>Demo URL (opcional)</Label>
                    <Input value={demoUrl} onChange={(e) => setDemoUrl(e.target.value)} placeholder="https://..." className="mt-1" />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={creating}>
                  {creating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Guardar y publicar en portafolio
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((proj) => {
          const meta = STATUS_META[proj.status] ?? STATUS_META.pending;
          const brand = CASE_STUDY_BRANDS[proj.slug];
          return (
            <div key={proj.id} className="flex flex-col rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline" className={meta.style}>
                  {meta.label}
                </Badge>
                <div className="flex items-center gap-1">
                  {proj.isExternal ? (
                    <Badge variant="outline" className="text-[10px]">
                      Externo
                    </Badge>
                  ) : (
                    <FolderGit2 className="mr-1 h-4 w-4 text-muted-foreground" />
                  )}
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                    title="Editar proyecto"
                    aria-label={`Editar ${proj.title}`}
                    onClick={() => openEdit(proj)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    title="Eliminar proyecto"
                    aria-label={`Eliminar ${proj.title}`}
                    onClick={() => setDeleting(proj)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {brand ? <CaseStudyBrandCard brand={brand} compact className="mt-3" /> : null}

              <h3 className="mt-3 text-lg font-bold tracking-tight">{proj.title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{proj.tagline}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {proj.stack.slice(0, 5).map((s) => (
                  <TechBadge key={s} name={s} className="text-[11px]" />
                ))}
              </div>

              <div className="mt-auto flex items-center justify-between gap-2 border-t border-border/60 pt-4 mt-5">
                <Button size="sm" variant="outline" asChild>
                  <Link href={`/bootcamp/projects/${proj.slug}`}>
                    Abrir estudio IA
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Link>
                </Button>
                {proj.demoUrl ? (
                  <a
                    href={proj.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    Demo
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Project Dialog */}
      <Dialog open={Boolean(editing)} onOpenChange={(next) => (!next ? setEditing(null) : undefined)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar proyecto</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <Label>Título</Label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required className="mt-1" />
            </div>
            <div>
              <Label>Resumen de impacto (1 línea)</Label>
              <Input value={editTagline} onChange={(e) => setEditTagline(e.target.value)} required className="mt-1" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label>Stack (comas)</Label>
                <Input value={editStackRaw} onChange={(e) => setEditStackRaw(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label>Estado</Label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as typeof editStatus)}
                  className="mt-1 h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="pending">Pendiente</option>
                  <option value="in_progress">En progreso</option>
                  <option value="completed">Completado</option>
                </select>
              </div>
            </div>
            <div>
              <Label>Descripción técnica</Label>
              <Textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} rows={3} className="mt-1" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label>Repo GitHub</Label>
                <Input value={editRepo} onChange={(e) => setEditRepo(e.target.value)} placeholder="https://github.com/..." className="mt-1" />
              </div>
              <div>
                <Label>Demo URL</Label>
                <Input value={editDemo} onChange={(e) => setEditDemo(e.target.value)} placeholder="https://..." className="mt-1" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)} disabled={savingEdit}>
                Cancelar
              </Button>
              <Button type="submit" disabled={savingEdit}>
                {savingEdit ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Save className="mr-1.5 h-4 w-4" />}
                Guardar cambios
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={Boolean(deleting)} onOpenChange={(next) => (!next ? setDeleting(null) : undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar &ldquo;{deleting?.title}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              El proyecto dejará de aparecer en tu tablero y portafolio público. Si pertenece al catálogo base, podrás
              restaurarlo luego desde &ldquo;Restaurar catálogo base&rdquo;.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus disabled={deleteBusy}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={(e) => {
                e.preventDefault();
                void handleConfirmDelete();
              }}
              disabled={deleteBusy}
            >
              {deleteBusy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Trash2 className="mr-1.5 h-4 w-4" />}
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

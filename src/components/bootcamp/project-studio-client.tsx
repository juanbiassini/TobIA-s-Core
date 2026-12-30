"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Database,
  FileText,
  Loader2,
  Pencil,
  RefreshCw,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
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
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

interface ProjectDetailDTO {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  status: string;
  featuredInPortfolio: boolean;
  stack: string[];
  repoUrl: string | null;
  demoUrl: string | null;
  architectureSummary: string | null;
  prdMarkdown: string | null;
  architectureDefenseMarkdown: string | null;
  architectureFeedback: string | null;
  seedScript: string | null;
}

export function ProjectStudioClient({ project: initialProject }: { project: ProjectDetailDTO }) {
  const router = useRouter();
  const [project, setProject] = React.useState(initialProject);
  const [status, setStatus] = React.useState(initialProject.status);
  const [featured, setFeatured] = React.useState(initialProject.featuredInPortfolio);
  const [repoUrl, setRepoUrl] = React.useState(initialProject.repoUrl ?? "");
  const [demoUrl, setDemoUrl] = React.useState(initialProject.demoUrl ?? "");
  const [archSummary, setArchSummary] = React.useState(initialProject.architectureSummary ?? "");
  const [saving, setSaving] = React.useState(false);

  const [prd, setPrd] = React.useState(initialProject.prdMarkdown ?? "");
  const [proposal, setProposal] = React.useState(initialProject.architectureDefenseMarkdown ?? "");
  const [archFeedback, setArchFeedback] = React.useState(initialProject.architectureFeedback ?? "");
  const [seedScript, setSeedScript] = React.useState(initialProject.seedScript ?? "");
  const [aiBusy, setAiBusy] = React.useState<"prd" | "architect" | "seed" | null>(null);

  // Edit / Regenerate dialog
  const [editOpen, setEditOpen] = React.useState(false);
  const [editTitle, setEditTitle] = React.useState(initialProject.title);
  const [editTagline, setEditTagline] = React.useState(initialProject.tagline);
  const [editDesc, setEditDesc] = React.useState(initialProject.description);
  const [editStackRaw, setEditStackRaw] = React.useState(initialProject.stack.join(", "));
  const [editBusy, setEditBusy] = React.useState<"save" | "regen" | null>(null);

  // Delete & quick reset dialogs
  const [resetOpen, setResetOpen] = React.useState(false);
  const [resetBusy, setResetBusy] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [deleteBusy, setDeleteBusy] = React.useState(false);

  const openEditDialog = () => {
    setEditTitle(project.title);
    setEditTagline(project.tagline);
    setEditDesc(project.description);
    setEditStackRaw(project.stack.join(", "));
    setEditOpen(true);
  };

  const saveMeta = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: project.id,
          status,
          featuredInPortfolio: featured,
          repoUrl,
          demoUrl,
          architectureSummary: archSummary,
        }),
      });
      const data = (await res.json()) as { project?: ProjectDetailDTO };
      if (!res.ok) throw new Error();
      if (data.project) setProject(data.project);
      toast.success("Proyecto actualizado y sincronizado con tu portafolio.");
      router.refresh();
    } catch {
      toast.error("No pudimos guardar los cambios.");
    } finally {
      setSaving(false);
    }
  };

  const runTool = async (mode: "prd" | "architect" | "seed") => {
    setAiBusy(mode);
    try {
      const res = await fetch("/api/ai/project-tools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userProjectId: project.id,
          mode,
          userProposal: mode === "architect" ? proposal : undefined,
        }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { output: string };
      if (mode === "prd") setPrd(data.output);
      if (mode === "architect") setArchFeedback(data.output);
      if (mode === "seed") setSeedScript(data.output);
      toast.success(
        mode === "prd"
          ? "PRD realista generado"
          : mode === "architect"
            ? "Tu arquitectura fue auditada por el Tech Lead"
            : "Script de seeding y casos borde listo",
      );
    } catch {
      toast.error("Error ejecutando la herramienta IA.");
    } finally {
      setAiBusy(null);
    }
  };

  const handleSaveEdit = async (regenerateFromScratch: boolean) => {
    if (editTitle.trim().length < 2 || editTagline.trim().length < 2) {
      toast.error("Completá título y resumen de impacto.");
      return;
    }
    setEditBusy(regenerateFromScratch ? "regen" : "save");
    try {
      const stack = editStackRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: project.id,
          title: editTitle.trim(),
          tagline: editTagline.trim(),
          description: editDesc.trim(),
          stack,
          resetGeneratedArtifacts: regenerateFromScratch,
        }),
      });
      const data = (await res.json()) as { project?: ProjectDetailDTO };
      if (!res.ok || !data.project) throw new Error();
      setProject(data.project);

      if (regenerateFromScratch) {
        setPrd("");
        setProposal("");
        setArchFeedback("");
        setSeedScript("");
        const prdRes = await fetch("/api/ai/project-tools", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userProjectId: project.id, mode: "prd" }),
        });
        if (prdRes.ok) {
          const prdData = (await prdRes.json()) as { output: string };
          setPrd(prdData.output);
        }
        toast.success("Proyecto actualizado y PRD regenerado desde cero.");
      } else {
        toast.success("Datos del proyecto actualizados.");
      }
      setEditOpen(false);
      router.refresh();
    } catch {
      toast.error("No se pudieron guardar los cambios.");
    } finally {
      setEditBusy(null);
    }
  };

  const handleQuickReset = async () => {
    setResetBusy(true);
    try {
      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: project.id, resetGeneratedArtifacts: true }),
      });
      if (!res.ok) throw new Error();
      setPrd("");
      setProposal("");
      setArchFeedback("");
      setSeedScript("");
      const prdRes = await fetch("/api/ai/project-tools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userProjectId: project.id, mode: "prd" }),
      });
      if (prdRes.ok) {
        const prdData = (await prdRes.json()) as { output: string };
        setPrd(prdData.output);
      }
      setResetOpen(false);
      toast.success("Artefactos reiniciados y nuevo PRD generado desde cero.");
      router.refresh();
    } catch {
      toast.error("No se pudo regenerar el proyecto.");
    } finally {
      setResetBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleteBusy(true);
    try {
      const res = await fetch(`/api/projects?id=${encodeURIComponent(project.id)}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      toast.success(`Proyecto "${project.title}" eliminado.`);
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/bootcamp/projects");
    } catch {
      toast.error("No se pudo eliminar el proyecto.");
      setDeleteBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <Link href="/bootcamp/projects" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a Fábrica de Proyectos
          </Link>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">{project.title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{project.description || project.tagline}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {project.stack.map((s) => (
              <TechBadge key={s} name={s} />
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" onClick={openEditDialog}>
            <Pencil className="mr-1.5 h-3.5 w-3.5" />
            Editar proyecto
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setResetOpen(true)}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Regenerar desde cero
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            Eliminar
          </Button>
        </div>
      </div>

      <Tabs defaultValue="prd" className="space-y-6">
        <TabsList className="flex h-auto flex-wrap gap-1 bg-muted/50 p-1">
          <TabsTrigger value="prd" className="gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            Generador PRD
          </TabsTrigger>
          <TabsTrigger value="architect" className="gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5" />
            Arquitecto Interactivo
          </TabsTrigger>
          <TabsTrigger value="seed" className="gap-1.5">
            <Database className="h-3.5 w-3.5" />
            Seeding &amp; Casos Borde
          </TabsTrigger>
          <TabsTrigger value="publish" className="gap-1.5">
            <Save className="h-3.5 w-3.5" />
            Estado y Portafolio
          </TabsTrigger>
        </TabsList>

        <TabsContent value="prd" className="space-y-4 rounded-2xl border border-border bg-card p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold">Product Requirements Document (PRD)</h2>
              <p className="text-xs text-muted-foreground">
                Especificación con historias de usuario, concurrencia real y criterios de aceptación de nivel empresa.
              </p>
            </div>
            <Button type="button" onClick={() => runTool("prd")} disabled={aiBusy === "prd"}>
              {aiBusy === "prd" ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Sparkles className="mr-1.5 h-4 w-4" />}
              {prd ? "Regenerar PRD con IA" : "Generar PRD con IA"}
            </Button>
          </div>
          {prd ? (
            <div className="rounded-xl border border-border bg-background/50 p-5">
              <MarkdownRenderer content={prd} />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Tocá &ldquo;Generar PRD con IA&rdquo; para crear las especificaciones.</p>
          )}
        </TabsContent>

        <TabsContent value="architect" className="space-y-4 rounded-2xl border border-border bg-card p-6">
          <div>
            <h2 className="text-lg font-bold">Arquitecto de Software Interactivo</h2>
            <p className="text-xs text-muted-foreground">
              Antes de escribir código, defendé tu esquema SQL (tablas, índices, transacciones) y tu diseño de API.
            </p>
          </div>
          <Textarea
            value={proposal}
            onChange={(e) => setProposal(e.target.value)}
            rows={7}
            placeholder="Describí tus tablas PostgreSQL, claves únicas, índices, transacciones ACID y endpoints REST/Server Actions..."
            className="font-mono text-xs"
          />
          <Button type="button" onClick={() => runTool("architect")} disabled={aiBusy === "architect"}>
            {aiBusy === "architect" ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <ShieldAlert className="mr-1.5 h-4 w-4" />}
            Auditar mi arquitectura
          </Button>
          {archFeedback ? (
            <div className="rounded-xl border border-primary/30 bg-background/50 p-5">
              <MarkdownRenderer content={archFeedback} />
            </div>
          ) : null}
        </TabsContent>

        <TabsContent value="seed" className="space-y-4 rounded-2xl border border-border bg-card p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold">Generador de Datos Falsos (Seeding) y Casos Borde</h2>
              <p className="text-xs text-muted-foreground">
                Poblá tu base con miles de filas y probá concurrencia, unicode extremo, montos límite e inyecciones.
              </p>
            </div>
            <Button type="button" onClick={() => runTool("seed")} disabled={aiBusy === "seed"}>
              {aiBusy === "seed" ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Database className="mr-1.5 h-4 w-4" />}
              Generar script
            </Button>
          </div>
          {seedScript ? (
            <div className="rounded-xl border border-border bg-background/50 p-5">
              <MarkdownRenderer content={seedScript} />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Generá un script listo para copiar y probar tu app bajo carga.</p>
          )}
        </TabsContent>

        <TabsContent value="publish" className="space-y-5 rounded-2xl border border-border bg-card p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Estado del proyecto</Label>
              <Select
                value={status}
                onValueChange={(nextStatus) => {
                  if ((nextStatus === "in_progress" || nextStatus === "completed") && status === "pending") {
                    setFeatured(true);
                  } else if (nextStatus === "pending") {
                    setFeatured(false);
                  }
                  setStatus(nextStatus);
                }}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pendiente</SelectItem>
                  <SelectItem value="in_progress">En progreso</SelectItem>
                  <SelectItem value="completed">Completado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-xl border border-border bg-background/40 px-4 py-3 sm:mt-0">
              <div>
                <p className="text-sm font-medium">Mostrar en Portafolio Público</p>
                <p className="text-xs text-muted-foreground">Visible en `/p/tu-usuario`</p>
              </div>
              <Switch checked={featured} onCheckedChange={setFeatured} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>URL Repositorio GitHub</Label>
              <Input value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} placeholder="https://github.com/..." className="mt-1.5" />
            </div>
            <div>
              <Label>URL Demo en vivo</Label>
              <Input value={demoUrl} onChange={(e) => setDemoUrl(e.target.value)} placeholder="https://..." className="mt-1.5" />
            </div>
          </div>

          <div>
            <Label>Resumen de arquitectura para reclutadores</Label>
            <Textarea value={archSummary} onChange={(e) => setArchSummary(e.target.value)} rows={4} className="mt-1.5" />
          </div>

          <Button type="button" onClick={saveMeta} disabled={saving}>
            {saving ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Save className="mr-1.5 h-4 w-4" />}
            Guardar cambios
          </Button>
        </TabsContent>
      </Tabs>

      {/* Edit Project Idea / Regenerate PRD */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Editar idea del proyecto</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Título</Label>
              <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>Resumen de impacto (1 línea)</Label>
              <Input value={editTagline} onChange={(e) => setEditTagline(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>Stack (separado por comas)</Label>
              <Input value={editStackRaw} onChange={(e) => setEditStackRaw(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>Descripción / Problema inicial</Label>
              <Textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={4} className="mt-1" />
            </div>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 p-3 text-xs text-muted-foreground">
              <strong className="text-foreground">Guardar y regenerar PRD desde cero</strong> reinicia PRD, auditoría y
              script de seeding para crear un plan técnico alineado con tu nueva idea.
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)} disabled={Boolean(editBusy)}>
                Cancelar
              </Button>
              <Button type="button" variant="secondary" onClick={() => handleSaveEdit(false)} disabled={Boolean(editBusy)}>
                {editBusy === "save" ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}
                Guardar cambios
              </Button>
              <Button type="button" onClick={() => handleSaveEdit(true)} disabled={Boolean(editBusy)}>
                {editBusy === "regen" ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1.5 h-4 w-4" />}
                Guardar y regenerar desde cero
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Quick Regenerate Dialog */}
      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Regenerar &ldquo;{project.title}&rdquo; desde cero?</AlertDialogTitle>
            <AlertDialogDescription>
              Se limpiarán el PRD, la auditoría de arquitectura y el script de seeding actuales, y se generará un nuevo
              PRD acorde a la idea actual del proyecto.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus disabled={resetBusy}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void handleQuickReset();
              }}
              disabled={resetBusy}
            >
              {resetBusy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1.5 h-4 w-4" />}
              Regenerar desde cero
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Project Dialog */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar &ldquo;{project.title}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará el proyecto junto con su PRD y auditorías. También dejará de mostrarse en tu portafolio
              público.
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
              Eliminar definitivamente
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

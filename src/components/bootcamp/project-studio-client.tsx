"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Database, FileText, Loader2, Save, ShieldAlert, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { Button } from "@/components/ui/button";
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
  repoUrl: string | null;
  demoUrl: string | null;
  architectureSummary: string | null;
  prdMarkdown: string | null;
  architectureDefenseMarkdown: string | null;
  architectureFeedback: string | null;
  seedScript: string | null;
}

export function ProjectStudioClient({ project }: { project: ProjectDetailDTO }) {
  const router = useRouter();
  const [status, setStatus] = React.useState(project.status);
  const [featured, setFeatured] = React.useState(project.featuredInPortfolio);
  const [repoUrl, setRepoUrl] = React.useState(project.repoUrl ?? "");
  const [demoUrl, setDemoUrl] = React.useState(project.demoUrl ?? "");
  const [archSummary, setArchSummary] = React.useState(project.architectureSummary ?? "");
  const [saving, setSaving] = React.useState(false);

  const [prd, setPrd] = React.useState(project.prdMarkdown ?? "");
  const [proposal, setProposal] = React.useState(project.architectureDefenseMarkdown ?? "");
  const [archFeedback, setArchFeedback] = React.useState(project.architectureFeedback ?? "");
  const [seedScript, setSeedScript] = React.useState(project.seedScript ?? "");
  const [aiBusy, setAiBusy] = React.useState<"prd" | "architect" | "seed" | null>(null);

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
      if (!res.ok) throw new Error();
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

  return (
    <Tabs defaultValue="prd" className="space-y-6">
      <TabsList className="flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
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

          <div className="flex items-center justify-between rounded-xl border border-border bg-background/40 px-4 py-3 mt-5 sm:mt-0">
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
  );
}

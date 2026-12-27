"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ExternalLink, FolderGit2, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { CASE_STUDY_BRANDS, CaseStudyBrandCard } from "@/components/common/case-study-brands";
import { TechBadge } from "@/components/common/tech-icon";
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

  const [title, setTitle] = React.useState("");
  const [tagline, setTagline] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [stackRaw, setStackRaw] = React.useState("Next.js, TypeScript, PostgreSQL");
  const [repoUrl, setRepoUrl] = React.useState("");
  const [demoUrl, setDemoUrl] = React.useState("");

  const visible = filter === "all" ? projects : projects.filter((p) => p.status === filter);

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
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej: TobIA's Core" required className="mt-1" />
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
                {proj.isExternal ? (
                  <Badge variant="outline" className="text-[10px]">
                    Externo
                  </Badge>
                ) : (
                  <FolderGit2 className="h-4 w-4 text-muted-foreground" />
                )}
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
    </div>
  );
}

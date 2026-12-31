"use client";

import * as React from "react";
import Link from "next/link";
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ArrowRight, CheckCircle2, Clock, List, Lock, Network, Unlock } from "lucide-react";
import { TechIcon } from "@/components/common/tech-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/curriculum-logic";
import { cn } from "@/lib/utils";

export interface SkillTreeNodeDTO {
  id: string;
  slug: string;
  title: string;
  summary: string;
  week: number;
  estimatedMinutes: number;
  nodeType: string;
  prerequisites: string[];
  positionX: number;
  positionY: number;
  techIcon: string;
  linkedSlug: string | null;
  status: "completed" | "unlocked" | "locked";
}

type SkillFlowNodeData = SkillTreeNodeDTO & { label: string; [key: string]: unknown };

function CustomSkillNode({ data }: NodeProps<Node<SkillFlowNodeData>>) {
  const borderClass =
    data.status === "completed"
      ? "border-emerald-500/70 bg-emerald-950/35"
      : data.status === "unlocked"
        ? "border-primary/80 bg-card shadow-lg shadow-primary/20"
        : "border-border/60 bg-card/50 opacity-70";

  return (
    <div className={cn("w-[190px] rounded-xl border-2 p-3 text-left transition-all", borderClass)}>
      <Handle type="target" position={Position.Left} className="!h-2 !w-2 !bg-primary" />
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border/60 bg-background/80">
          <TechIcon name={data.techIcon} size={15} />
        </span>
        {data.status === "completed" ? (
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
        ) : data.status === "unlocked" ? (
          <Unlock className="h-4 w-4 text-sky-400" />
        ) : (
          <Lock className="h-4 w-4 text-muted-foreground" />
        )}
      </div>
      <p className="mt-2 text-xs font-bold leading-snug text-foreground">{data.title}</p>
      <p className="mt-1 font-mono text-[10px] text-muted-foreground">
        Sem {data.week} · {formatDuration(data.estimatedMinutes)}
      </p>
      <Handle type="source" position={Position.Right} className="!h-2 !w-2 !bg-cyan-400" />
    </div>
  );
}

const nodeTypes = { skillNode: CustomSkillNode };

function getNodeHref(node: SkillTreeNodeDTO): string {
  if (!node.linkedSlug) return "/bootcamp";
  return node.nodeType === "exam" ? `/bootcamp/exams/${node.linkedSlug}` : `/bootcamp/lessons/${node.linkedSlug}`;
}

export function SkillTreeClient({ nodes }: { nodes: SkillTreeNodeDTO[] }) {
  const [selected, setSelected] = React.useState<SkillTreeNodeDTO | null>(nodes[0] ?? null);
  const [viewMode, setViewMode] = React.useState<"list" | "graph">("graph");
  const [showMiniMap, setShowMiniMap] = React.useState(true);

  React.useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const miniMapQuery = window.matchMedia("(min-width: 640px)");
    const apply = () => {
      if (mobileQuery.matches) {
        setViewMode("list");
      }
      setShowMiniMap(miniMapQuery.matches);
    };
    apply();
    miniMapQuery.addEventListener("change", apply);
    return () => miniMapQuery.removeEventListener("change", apply);
  }, []);

  const sortedNodes = React.useMemo(
    () => [...nodes].sort((a, b) => a.week - b.week || a.positionX - b.positionX || a.positionY - b.positionY),
    [nodes],
  );

  const flowNodes: Node<SkillFlowNodeData>[] = React.useMemo(
    () =>
      nodes.map((n) => ({
        id: n.id,
        type: "skillNode",
        position: { x: n.positionX, y: n.positionY },
        data: { ...n, label: n.title },
      })),
    [nodes],
  );

  const flowEdges: Edge[] = React.useMemo(() => {
    const out: Edge[] = [];
    const byId = new Map(nodes.map((n) => [n.id, n]));
    for (const node of nodes) {
      for (const prereq of node.prerequisites) {
        const src = byId.get(prereq);
        if (!src) continue;
        const active = src.status === "completed";
        out.push({
          id: `${prereq}->${node.id}`,
          source: prereq,
          target: node.id,
          animated: active && node.status === "unlocked",
          style: {
            stroke: active ? "#10b981" : "#3b82f6",
            strokeOpacity: active ? 0.9 : 0.4,
            strokeWidth: active ? 2.2 : 1.5,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: active ? "#10b981" : "#3b82f6",
          },
        });
      }
    }
    return out;
  }, [nodes]);

  const targetHref = selected ? getNodeHref(selected) : "/bootcamp";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {viewMode === "list"
            ? "Vista vertical optimizada para celular, ordenada por semana."
            : "Mapa interactivo de dependencias. Tocá un nodo para ver detalles."}
        </p>
        <div
          data-testid="skill-tree-view-toggle"
          className="inline-flex w-full rounded-xl border border-border bg-muted/40 p-1 sm:w-auto"
        >
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:flex-initial",
              viewMode === "list"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <List className="h-3.5 w-3.5" />
            Ruta Vertical
          </button>
          <button
            type="button"
            onClick={() => setViewMode("graph")}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:flex-initial",
              viewMode === "graph"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Network className="h-3.5 w-3.5" />
            Mapa 2D
          </button>
        </div>
      </div>

      {viewMode === "list" ? (
        <div data-testid="skill-tree-vertical-list" className="relative space-y-3 pl-5 before:absolute before:top-3 before:bottom-3 before:left-[9px] before:w-px before:bg-border">
          {sortedNodes.map((node) => {
            const href = getNodeHref(node);
            return (
              <article
                key={node.id}
                className={cn(
                  "relative rounded-2xl border bg-card p-4 transition-colors",
                  node.status === "completed"
                    ? "border-emerald-500/45 bg-emerald-950/15"
                    : node.status === "unlocked"
                      ? "border-primary/45 shadow-sm"
                      : "border-border/70 opacity-85",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-5 -left-[20px] flex h-5 w-5 items-center justify-center rounded-full border-2 bg-background",
                    node.status === "completed"
                      ? "border-emerald-500 text-emerald-400"
                      : node.status === "unlocked"
                        ? "border-primary text-sky-400"
                        : "border-border text-muted-foreground",
                  )}
                >
                  {node.status === "completed" ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : node.status === "unlocked" ? (
                    <Unlock className="h-3 w-3" />
                  ) : (
                    <Lock className="h-3 w-3" />
                  )}
                </span>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge
                    variant="outline"
                    className={cn(
                      node.status === "completed"
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                        : node.status === "unlocked"
                          ? "border-primary/40 bg-primary/10 text-sky-400"
                          : "text-muted-foreground",
                    )}
                  >
                    {node.status === "completed"
                      ? "Completado"
                      : node.status === "unlocked"
                        ? "Desbloqueado"
                        : "Bloqueado"}
                  </Badge>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    Semana {node.week} · {formatDuration(node.estimatedMinutes)}
                  </span>
                </div>

                <div className="mt-3 flex items-start gap-2.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
                    <TechIcon name={node.techIcon} size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-bold leading-snug text-foreground">{node.title}</h2>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{node.summary}</p>
                  </div>
                </div>

                {node.prerequisites.length > 0 ? (
                  <p className="mt-2.5 text-[11px] text-muted-foreground">
                    Prerrequisitos: {node.prerequisites.length} nodo(s) previos requeridos
                  </p>
                ) : null}

                <Button
                  asChild
                  size="sm"
                  variant={node.status === "locked" ? "outline" : "default"}
                  className="mt-3 h-10 w-full sm:h-9 sm:w-auto"
                >
                  <Link href={href}>
                    {node.nodeType === "exam" ? "Ir al examen" : "Abrir lección"}
                    <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="h-[460px] overflow-hidden rounded-2xl border border-border bg-[#070B14] sm:h-[540px] lg:col-span-9">
            <ReactFlow
              nodes={flowNodes}
              edges={flowEdges}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.18 }}
              onNodeClick={(_e, node) => setSelected(node.data as unknown as SkillTreeNodeDTO)}
            >
              <Background gap={28} size={1} color="rgba(148,163,184,0.12)" />
              <Controls showInteractive={false} />
              {showMiniMap ? (
                <MiniMap
                  nodeColor={(n) => {
                    const s = (n.data as unknown as SkillTreeNodeDTO).status;
                    return s === "completed" ? "#10b981" : s === "unlocked" ? "#3b82f6" : "#334155";
                  }}
                  maskColor="rgba(11,17,32,0.75)"
                  style={{ background: "#0b1120", border: "1px solid rgba(148,163,184,0.2)" }}
                />
              ) : null}
            </ReactFlow>
          </div>

          <aside className="rounded-2xl border border-border bg-card p-5 lg:col-span-3">
            {selected ? (
              <div className="flex h-full flex-col">
                <div className="flex items-center justify-between">
                  <Badge
                    variant="outline"
                    className={cn(
                      selected.status === "completed"
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                        : selected.status === "unlocked"
                          ? "border-primary/40 bg-primary/10 text-sky-400"
                          : "text-muted-foreground",
                    )}
                  >
                    {selected.status === "completed"
                      ? "Completado"
                      : selected.status === "unlocked"
                        ? "Desbloqueado"
                        : "Bloqueado"}
                  </Badge>
                  <span className="font-mono text-xs text-muted-foreground">Semana {selected.week}</span>
                </div>

                <div className="mt-4 flex items-center gap-2.5">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background">
                    <TechIcon name={selected.techIcon} size={20} />
                  </span>
                  <h2 className="text-base font-bold leading-snug">{selected.title}</h2>
                </div>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">{selected.summary}</p>

                <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  Tiempo estimado: {formatDuration(selected.estimatedMinutes)}
                </div>

                {selected.prerequisites.length > 0 ? (
                  <div className="mt-4 rounded-xl border border-border/60 bg-background/50 p-3 text-xs">
                    <p className="font-semibold text-foreground">Prerrequisitos:</p>
                    <p className="mt-1 text-muted-foreground">{selected.prerequisites.length} nodo(s) previos requeridos</p>
                  </div>
                ) : null}

                <div className="mt-auto pt-6">
                  <Button asChild className="h-10 w-full sm:h-9" variant={selected.status === "locked" ? "outline" : "default"}>
                    <Link href={targetHref}>
                      {selected.nodeType === "exam" ? "Ir al examen" : "Abrir lección"}
                      <ArrowRight className="ml-1.5 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      )}
    </div>
  );
}

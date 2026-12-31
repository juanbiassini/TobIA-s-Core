"use client";

import * as React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { AlertCircle, AlertTriangle, Check, Copy, Info, Lightbulb, ShieldAlert } from "lucide-react";
import { TechIcon } from "@/components/common/tech-icon";
import { cn } from "@/lib/utils";

const CALLOUT_CONFIG: Record<
  string,
  {
    label: string;
    containerClass: string;
    titleClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  NOTE: {
    label: "Nota técnica",
    containerClass: "border-sky-500/40 bg-sky-500/8",
    titleClass: "text-sky-400",
    icon: Info,
  },
  TIP: {
    label: "Recomendación práctica",
    containerClass: "border-emerald-500/40 bg-emerald-500/8",
    titleClass: "text-emerald-400",
    icon: Lightbulb,
  },
  IMPORTANT: {
    label: "Punto clave",
    containerClass: "border-blue-500/45 bg-blue-500/10",
    titleClass: "text-blue-400",
    icon: AlertCircle,
  },
  WARNING: {
    label: "Advertencia en producción",
    containerClass: "border-amber-500/45 bg-amber-500/8",
    titleClass: "text-amber-400",
    icon: AlertTriangle,
  },
  CAUTION: {
    label: "Riesgo crítico",
    containerClass: "border-rose-500/45 bg-rose-500/8",
    titleClass: "text-rose-400",
    icon: ShieldAlert,
  },
};

function CodeBlock({ className, children }: { className?: string; children?: React.ReactNode }) {
  const [copied, setCopied] = React.useState(false);
  const raw = String(children ?? "").replace(/\n$/, "");
  const match = /language-([\w-]+)/.exec(className ?? "");
  const lang = match?.[1] ?? "text";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(raw);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const iconKey = lang === "tsx" || lang === "jsx" ? "react" : lang === "sql" ? "postgresql" : lang === "sh" || lang === "bash" ? "bash" : lang;

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-border bg-[#070b14]">
      <div className="flex items-center justify-between border-b border-border/70 bg-card/70 px-4 py-2 text-xs">
        <span className="inline-flex items-center gap-2 font-mono font-semibold uppercase tracking-wider text-sky-400">
          <TechIcon name={iconKey} size={13} />
          {lang}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
      <pre className="max-w-full overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-200 sm:p-4 sm:text-[13px]">
        <code>{raw}</code>
      </pre>
    </div>
  );
}

/**
 * Renders inline ==highlighted text== markers as crisp tinted <mark> pills.
 */
function renderWithHighlights(nodes: React.ReactNode): React.ReactNode {
  return React.Children.map(nodes, (child) => {
    if (typeof child !== "string" || !child.includes("==")) return child;
    const parts = child.split(/(==[^=\n]+==)/g);
    return parts.map((part, i) => {
      if (part.startsWith("==") && part.endsWith("==") && part.length > 4) {
        return (
          <mark
            key={i}
            className="rounded-sm bg-sky-500/20 px-1 py-0.5 font-medium text-sky-700 dark:bg-sky-400/20 dark:text-sky-200"
          >
            {part.slice(2, -2)}
          </mark>
        );
      }
      return part;
    });
  });
}

function extractText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  return (
    <div className={cn("space-y-4 text-[15px] leading-7 text-foreground/90", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug]}
        components={{
          h1: ({ children }) => (
            <h1 className="mt-6 mb-3 font-display text-2xl font-bold tracking-tight text-foreground">{children}</h1>
          ),
          h2: ({ children, id }) => (
            <h2
              id={id}
              className="mt-9 mb-3 scroll-mt-20 border-b border-border/70 pb-2 font-display text-xl font-bold tracking-tight text-foreground"
            >
              {children}
            </h2>
          ),
          h3: ({ children, id }) => (
            <h3 id={id} className="mt-6 mb-2 scroll-mt-20 font-display text-lg font-semibold text-foreground">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="leading-7 text-foreground/85">{renderWithHighlights(children)}</p>,
          strong: ({ children }) => (
            <strong className="font-semibold text-foreground">{renderWithHighlights(children)}</strong>
          ),
          em: ({ children }) => (
            <em className="font-serif text-[1.06em] italic text-sky-600 dark:text-sky-300">
              {renderWithHighlights(children)}
            </em>
          ),
          ul: ({ children }) => <ul className="ml-5 list-disc space-y-1.5 text-foreground/85">{children}</ul>,
          ol: ({ children }) => <ol className="ml-5 list-decimal space-y-1.5 text-foreground/85">{children}</ol>,
          li: ({ children }) => <li className="pl-1 leading-7">{renderWithHighlights(children)}</li>,
          blockquote: ({ children }) => {
            const raw = extractText(children).trim();
            const alertMatch = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i.exec(raw);
            if (alertMatch) {
              const key = alertMatch[1].toUpperCase();
              const cfg = CALLOUT_CONFIG[key] ?? CALLOUT_CONFIG.NOTE;
              const Icon = cfg.icon;
              const cleaned = raw.replace(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i, "");
              return (
                <div className={cn("my-5 rounded-xl border border-l-4 p-4 text-sm leading-6", cfg.containerClass)}>
                  <div className={cn("mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider", cfg.titleClass)}>
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{cfg.label}</span>
                  </div>
                  <p className="text-foreground/90">{renderWithHighlights(cleaned)}</p>
                </div>
              );
            }
            return (
              <blockquote className="my-5 rounded-r-xl border-l-4 border-primary bg-primary/8 px-4 py-3 font-serif text-[15px] italic text-foreground/90">
                {renderWithHighlights(children)}
              </blockquote>
            );
          },
          table: ({ children }) => (
            <div
              tabIndex={0}
              role="region"
              aria-label="Tabla de datos"
              className="my-5 max-w-full overflow-x-auto rounded-xl border border-border"
            >
              <table className="w-full border-collapse text-left text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-muted/60 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {children}
            </thead>
          ),
          th: ({ children }) => <th className="border-b border-border px-4 py-2.5 font-semibold">{children}</th>,
          td: ({ children }) => <td className="border-b border-border/50 px-4 py-2.5">{renderWithHighlights(children)}</td>,
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline decoration-primary/40 underline-offset-4 [overflow-wrap:anywhere] hover:decoration-primary"
            >
              {children}
            </a>
          ),
          pre: ({ children }) => <>{children}</>,
          code: ({ className: codeClassName, children }) => {
            const isBlock = Boolean(codeClassName) || String(children).includes("\n");
            if (isBlock) {
              return <CodeBlock className={codeClassName}>{children}</CodeBlock>;
            }
            return (
              <code className="rounded-md border border-border/70 bg-muted/70 px-1.5 py-0.5 font-mono text-[0.875em] text-sky-600 [overflow-wrap:anywhere] dark:text-sky-300">
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

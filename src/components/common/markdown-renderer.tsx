"use client";

import * as React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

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

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-border bg-[#070b14]">
      <div className="flex items-center justify-between border-b border-border/70 bg-card/60 px-4 py-2 text-xs">
        <span className="font-mono font-medium uppercase tracking-wider text-sky-400">{lang}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-slate-200">
        <code>{raw}</code>
      </pre>
    </div>
  );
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
            <h1 className="mt-6 mb-3 text-2xl font-bold tracking-tight text-foreground">{children}</h1>
          ),
          h2: ({ children, id }) => (
            <h2 id={id} className="mt-8 mb-3 border-b border-border/70 pb-2 text-xl font-bold tracking-tight text-foreground">
              {children}
            </h2>
          ),
          h3: ({ children, id }) => (
            <h3 id={id} className="mt-6 mb-2 text-lg font-semibold text-foreground">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="leading-7 text-foreground/85">{children}</p>,
          ul: ({ children }) => <ul className="ml-5 list-disc space-y-1.5 text-foreground/85">{children}</ul>,
          ol: ({ children }) => <ol className="ml-5 list-decimal space-y-1.5 text-foreground/85">{children}</ol>,
          li: ({ children }) => <li className="pl-1 leading-7">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-4 rounded-r-lg border-l-4 border-primary bg-primary/8 px-4 py-3 text-sm text-foreground/90">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-5 overflow-x-auto rounded-xl border border-border">
              <table className="w-full border-collapse text-left text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-muted/60 text-xs uppercase tracking-wider text-muted-foreground">{children}</thead>,
          th: ({ children }) => <th className="border-b border-border px-4 py-2.5 font-semibold">{children}</th>,
          td: ({ children }) => <td className="border-b border-border/50 px-4 py-2.5">{children}</td>,
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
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
              <code className="rounded-md border border-border/70 bg-muted/70 px-1.5 py-0.5 font-mono text-[0.875em] text-sky-600 dark:text-sky-300">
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

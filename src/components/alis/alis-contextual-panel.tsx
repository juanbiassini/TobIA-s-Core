"use client";

import { Sparkles } from "lucide-react";
import { AlisChatCore } from "@/components/alis/alis-chat-core";

interface AlisContextualPanelProps {
  contextType: "lesson" | "venture" | "exam" | "project";
  contextSlug: string;
  contextTitle: string;
  quickPrompts?: string[];
}

export function AlisContextualPanel({
  contextType,
  contextSlug,
  contextTitle,
  quickPrompts,
}: AlisContextualPanelProps) {
  return (
    <section className="mt-10">
      <div className="mb-3 flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Preguntale a Alis sobre este tema y guardá notas
        </h2>
      </div>
      <AlisChatCore
        contextType={contextType}
        contextSlug={contextSlug}
        contextTitle={contextTitle}
        quickPrompts={quickPrompts}
      />
    </section>
  );
}

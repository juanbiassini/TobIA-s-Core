"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function MarkLessonButton({ lessonId, initialCompleted }: { lessonId: string; initialCompleted: boolean }) {
  const router = useRouter();
  const [completed, setCompleted] = React.useState(initialCompleted);
  const [loading, setLoading] = React.useState(false);

  const toggle = async () => {
    setLoading(true);
    const next = completed ? "in_progress" : "completed";
    try {
      const res = await fetch("/api/bootcamp/lesson-progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "lesson", lessonId, status: next }),
      });
      if (!res.ok) throw new Error();
      setCompleted(!completed);
      toast.success(!completed ? "¡Lección completada! Desbloqueaste nuevos nodos." : "Lección marcada en progreso.");
      router.refresh();
    } catch {
      toast.error("No pudimos actualizar tu progreso.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant={completed ? "outline" : "default"}
      size="sm"
      disabled={loading}
      onClick={toggle}
      className={completed ? "border-emerald-500/40 text-emerald-400" : ""}
    >
      {loading ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />}
      {completed ? "Lección completada" : "Marcar como completada"}
    </Button>
  );
}

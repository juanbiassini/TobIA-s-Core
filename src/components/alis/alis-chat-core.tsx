"use client";

import * as React from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { BookmarkPlus, Loader2, Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";
import { AlisBookIcon } from "@/components/brand/alis-book-icon";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSpeech } from "@/hooks/use-speech";
import { cn } from "@/lib/utils";

interface AlisChatCoreProps {
  contextType?: "global" | "lesson" | "venture" | "exam" | "project";
  contextSlug?: string;
  contextTitle?: string;
  welcomeMessage?: string;
  quickPrompts?: string[];
  compact?: boolean;
  className?: string;
}

function getMessageText(message: { parts?: Array<{ type: string; text?: string }>; content?: string }): string {
  if (Array.isArray(message.parts)) {
    const joined = message.parts
      .filter((p) => p.type === "text" && typeof p.text === "string")
      .map((p) => p.text)
      .join("");
    if (joined) return joined;
  }
  return typeof message.content === "string" ? message.content : "";
}

export function AlisChatCore({
  contextType = "global",
  contextSlug,
  contextTitle,
  welcomeMessage,
  quickPrompts = [
    "¿Cómo está el clima actualmente en Montevideo?",
    "Haceme un resumen claro de este tema",
    "Dame una pista socrática sin spoilear la solución",
  ],
  compact = false,
  className,
}: AlisChatCoreProps) {
  const [input, setInput] = React.useState("");
  const [autoSpeak, setAutoSpeak] = React.useState(false);
  const lastSpokenIdRef = React.useRef<string | null>(null);
  const endRef = React.useRef<HTMLDivElement>(null);
  const speech = useSpeech();

  const transport = React.useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/ai/alis",
        body: { contextType, contextSlug, contextTitle },
      }),
    [contextType, contextSlug, contextTitle],
  );

  const { messages, sendMessage, status, error } = useChat({ transport });
  const isBusy = status === "submitted" || status === "streaming";

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isBusy]);

  React.useEffect(() => {
    if (!autoSpeak || status !== "ready" || messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (last.role === "assistant" && last.id !== lastSpokenIdRef.current) {
      lastSpokenIdRef.current = last.id;
      const text = getMessageText(last as unknown as { parts?: Array<{ type: string; text?: string }> });
      if (text) speech.speak(text);
    }
  }, [autoSpeak, status, messages, speech]);

  const handleSubmit = (textToSend?: string) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || isBusy) return;
    sendMessage({ text: clean });
    setInput("");
  };

  const handleSaveNote = async (content: string) => {
    const title = contextTitle ? `Nota con Alis — ${contextTitle}` : `Nota con Alis (${new Date().toLocaleDateString("es-UY")})`;
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.slice(0, 180),
          contentMarkdown: content,
          sourceType: contextType === "venture" ? "alis_venture" : "alis_bootcamp",
          sourceRef: contextSlug ?? contextType,
          tags: [contextType, contextTitle ? contextTitle.split(/\s+/)[0] : "Alis"].filter(Boolean),
        }),
      });
      if (!res.ok) throw new Error("Error al guardar");
      toast.success("Nota guardada en tu Cuaderno de Conocimiento");
    } catch {
      toast.error("No se pudo guardar la nota. Verificá tu sesión.");
    }
  };

  const toggleMic = () => {
    if (speech.isListening) {
      speech.stopListening();
    } else {
      speech.startListening((transcript) => {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      });
    }
  };

  return (
    <div className={cn("flex flex-col overflow-hidden rounded-2xl border border-border bg-card", className)}>
      <div className="flex items-center justify-between border-b border-border/70 bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <AlisBookIcon size={32} />
          <div className="leading-tight">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <span>Alis</span>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </div>
            <p className="text-[11px] text-muted-foreground">
              {contextTitle ? `Contexto: ${contextTitle}` : "Asistente Técnico Socrático · Guía Paso a Paso"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn("h-8 w-8", autoSpeak && "bg-primary/15 text-primary")}
            title={autoSpeak ? "Desactivar lectura automática de voz" : "Activar voz de Alis"}
            onClick={() => {
              if (autoSpeak) {
                speech.stopSpeaking();
                setAutoSpeak(false);
              } else {
                setAutoSpeak(true);
              }
            }}
          >
            {autoSpeak ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <div className={cn("flex-1 space-y-3 overflow-y-auto p-4", compact ? "max-h-[340px]" : "min-h-[260px] max-h-[460px]")}>
        <div className="flex items-start gap-2.5">
          <AlisBookIcon size={28} className="mt-0.5 rounded-lg" />
          <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-border/60 bg-secondary/40 px-3.5 py-2.5 text-sm leading-6 text-foreground/90">
            {welcomeMessage ??
              (contextTitle
                ? `Hola. Soy Alis, asistente técnico en modo socrático sobre **${contextTitle}**. Podés consultar conceptos, pedir una pista progresiva o guardar notas estructuradas en tu cuaderno.`
                : "Hola. Soy Alis, asistente técnico de TobIA's Core. Puedo asistirte con el plan de estudios, tus proyectos de emprendimiento o consultas actualizadas de documentación.")}
          </div>
        </div>

        {messages.map((m) => {
          const text = getMessageText(m as unknown as { parts?: Array<{ type: string; text?: string }> });
          const isUser = m.role === "user";
          if (!text && !isUser) return null;
          return (
            <div key={m.id} className={cn("flex items-start gap-2.5", isUser && "justify-end")}>
              {!isUser ? <AlisBookIcon size={28} className="mt-0.5 rounded-lg" /> : null}
              <div
                className={cn(
                  "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm",
                  isUser
                    ? "rounded-tr-sm bg-primary text-primary-foreground"
                    : "rounded-tl-sm border border-border/60 bg-secondary/40 text-foreground",
                )}
              >
                {isUser ? (
                  <p className="whitespace-pre-wrap leading-6">{text}</p>
                ) : (
                  <>
                    <MarkdownRenderer content={text} className="space-y-2 text-[13.5px] leading-6" />
                    <div className="mt-2 flex items-center gap-2 border-t border-border/40 pt-2">
                      <button
                        type="button"
                        onClick={() => handleSaveNote(text)}
                        className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-background hover:text-primary"
                      >
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        Guardar nota
                      </button>
                      {speech.ttsSupported ? (
                        <button
                          type="button"
                          onClick={() => (speech.isSpeaking ? speech.stopSpeaking() : speech.speak(text))}
                          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-background hover:text-primary"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          Escuchar
                        </button>
                      ) : null}
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}

        {isBusy ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            Alis está pensando tu respuesta...
          </div>
        ) : null}

        {error ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            No pudimos conectar con Alis en este instante. Probá nuevamente en unos segundos.
          </p>
        ) : null}
        <div ref={endRef} />
      </div>

      {messages.length === 0 ? (
        <div className="flex flex-wrap gap-1.5 border-t border-border/50 px-3 py-2">
          {quickPrompts.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleSubmit(p)}
              className="rounded-full border border-border/80 bg-muted/40 px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              {p}
            </button>
          ))}
        </div>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
        className="flex items-end gap-2 border-t border-border/70 bg-muted/20 p-3"
      >
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          rows={1}
          placeholder="Preguntale a Alis..."
          className="min-h-[40px] max-h-28 resize-none bg-background text-sm"
        />
        {speech.sttSupported ? (
          <Button
            type="button"
            variant={speech.isListening ? "destructive" : "outline"}
            size="icon"
            onClick={toggleMic}
            title={speech.isListening ? "Detener micrófono" : "Hablar con Alis"}
            className="h-10 w-10 shrink-0"
          >
            {speech.isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>
        ) : null}
        <Button type="submit" size="icon" disabled={isBusy || !input.trim()} className="h-10 w-10 shrink-0">
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}

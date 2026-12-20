"use client";

import * as React from "react";
import {
  Award,
  Bot,
  CheckCircle2,
  Clock,
  Code2,
  History,
  Loader2,
  Mic,
  MicOff,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Target,
  User,
  Volume2,
  VolumeX,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import type { InterviewMessage, InterviewRubric } from "@/db/schema/bootcamp";
import { MarkdownRenderer } from "@/components/common/markdown-renderer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSpeech } from "@/hooks/use-speech";
import { cn } from "@/lib/utils";

export type InterviewRole = "Frontend" | "Backend" | "Full Stack" | "AI Engineer";
export type InterviewDifficulty = "Junior" | "Semi-Senior" | "Senior";

export interface InterviewSessionItem {
  id: string;
  userId: string;
  role: string;
  difficulty: string;
  status: string;
  messages: InterviewMessage[];
  liveCode: string;
  rubric: InterviewRubric | null;
  createdAt: string;
  updatedAt: string;
}

interface InterviewsClientProps {
  initialSessions: InterviewSessionItem[];
  defaultRole?: InterviewRole;
}

const ROLES: { value: InterviewRole; label: string; hint: string }[] = [
  { value: "Frontend", label: "Frontend", hint: "React 19, Next.js App Router, Core Web Vitals" },
  { value: "Backend", label: "Backend", hint: "APIs, PostgreSQL, concurrencia y seguridad" },
  { value: "Full Stack", label: "Full Stack", hint: "Arquitectura end-to-end, Auth, ORM y testing" },
  { value: "AI Engineer", label: "AI Engineer", hint: "RAG con pgvector, evals, streaming y agentes" },
];

const DIFFICULTIES: { value: InterviewDifficulty; label: string }[] = [
  { value: "Junior", label: "Junior" },
  { value: "Semi-Senior", label: "Semi-Senior" },
  { value: "Senior", label: "Senior" },
];

const TIMER_DURATION_SECONDS = 15 * 60;

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatSessionDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("es-UY", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function normalizeRole(input?: string): InterviewRole {
  if (input === "Frontend" || input === "Backend" || input === "Full Stack" || input === "AI Engineer") {
    return input;
  }
  return "Full Stack";
}

function normalizeDifficulty(input?: string): InterviewDifficulty {
  if (input === "Junior" || input === "Semi-Senior" || input === "Senior") {
    return input;
  }
  return "Junior";
}

function scoreColorClass(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-sky-400";
  return "text-amber-400";
}

export function InterviewsClient({ initialSessions, defaultRole = "Full Stack" }: InterviewsClientProps) {
  const [sessions, setSessions] = React.useState<InterviewSessionItem[]>(initialSessions);
  const [selectedId, setSelectedId] = React.useState<string | null>(initialSessions[0]?.id ?? null);

  const activeSession = React.useMemo(
    () => sessions.find((s) => s.id === selectedId) ?? null,
    [sessions, selectedId],
  );

  const [role, setRole] = React.useState<InterviewRole>(
    activeSession ? normalizeRole(activeSession.role) : defaultRole,
  );
  const [difficulty, setDifficulty] = React.useState<InterviewDifficulty>(
    activeSession ? normalizeDifficulty(activeSession.difficulty) : "Junior",
  );
  const [replyInput, setReplyInput] = React.useState("");
  const [liveCode, setLiveCode] = React.useState(activeSession?.liveCode ?? "");

  const [starting, setStarting] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [finishing, setFinishing] = React.useState(false);

  // 15-minute live coding countdown timer
  const [secondsLeft, setSecondsLeft] = React.useState(TIMER_DURATION_SECONDS);
  const [timerRunning, setTimerRunning] = React.useState(false);
  const timerWarnedRef = React.useRef(false);

  // Speech (STT + TTS)
  const speech = useSpeech();
  const [autoSpeak, setAutoSpeak] = React.useState(false);
  const lastSpokenTimestampRef = React.useRef<string | null>(null);
  const chatEndRef = React.useRef<HTMLDivElement>(null);

  // Sync editor & timer state when switching between sessions
  const handleSelectSession = (sessionItem: InterviewSessionItem) => {
    setSelectedId(sessionItem.id);
    setRole(normalizeRole(sessionItem.role));
    setDifficulty(normalizeDifficulty(sessionItem.difficulty));
    setLiveCode(sessionItem.liveCode ?? "");
    setReplyInput("");
    speech.stopSpeaking();
    if (sessionItem.status === "active") {
      setSecondsLeft(TIMER_DURATION_SECONDS);
      setTimerRunning(true);
      timerWarnedRef.current = false;
    } else {
      setTimerRunning(false);
    }
  };

  // Timer tick effect
  React.useEffect(() => {
    if (!timerRunning || activeSession?.status !== "active") return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (!timerWarnedRef.current) {
            timerWarnedRef.current = true;
            toast.info("Se cumplieron los 15 minutos del Live Coding. Podés finalizar para ver tu rúbrica.");
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, activeSession?.status]);

  // Auto scroll transcript
  React.useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.messages.length, sending, finishing]);

  // Auto-speak latest interviewer message when TTS toggle is enabled
  React.useEffect(() => {
    if (!autoSpeak || !activeSession || activeSession.messages.length === 0) return;
    const last = activeSession.messages[activeSession.messages.length - 1];
    if (last.role === "interviewer" && last.timestamp !== lastSpokenTimestampRef.current) {
      lastSpokenTimestampRef.current = last.timestamp;
      speech.speak(last.content);
    }
  }, [autoSpeak, activeSession, speech]);

  const upsertSession = (updated: InterviewSessionItem) => {
    setSessions((prev) => {
      const exists = prev.some((item) => item.id === updated.id);
      if (!exists) return [updated, ...prev];
      return [updated, ...prev.filter((item) => item.id !== updated.id)];
    });
    setSelectedId(updated.id);
  };

  const handleStart = async () => {
    setStarting(true);
    try {
      const res = await fetch("/api/ai/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "start",
          role,
          difficulty,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        session?: InterviewSessionItem;
        error?: string;
      };
      if (!res.ok || !data.session) {
        throw new Error(data.error || "No se pudo iniciar la entrevista");
      }
      upsertSession(data.session);
      setLiveCode(data.session.liveCode ?? "");
      setReplyInput("");
      setSecondsLeft(TIMER_DURATION_SECONDS);
      setTimerRunning(true);
      timerWarnedRef.current = false;
      toast.success(`Simulación ${role} (${difficulty}) iniciada`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al iniciar la simulación.");
    } finally {
      setStarting(false);
    }
  };

  const handleReply = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeSession || activeSession.status !== "active") return;
    const clean = replyInput.trim();
    if (!clean) {
      toast.error("Escribí o dictá tu respuesta antes de enviar.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/ai/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reply",
          sessionId: activeSession.id,
          role: normalizeRole(activeSession.role),
          difficulty: normalizeDifficulty(activeSession.difficulty),
          message: clean,
          liveCode,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        session?: InterviewSessionItem;
        error?: string;
      };
      if (!res.ok || !data.session) {
        throw new Error(data.error || "No se pudo procesar tu respuesta");
      }
      upsertSession(data.session);
      setReplyInput("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al enviar la respuesta.");
    } finally {
      setSending(false);
    }
  };

  const handleFinish = async () => {
    if (!activeSession || activeSession.status !== "active") return;
    setFinishing(true);
    try {
      const res = await fetch("/api/ai/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "finish",
          sessionId: activeSession.id,
          role: normalizeRole(activeSession.role),
          difficulty: normalizeDifficulty(activeSession.difficulty),
          liveCode,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        session?: InterviewSessionItem;
        error?: string;
      };
      if (!res.ok || !data.session) {
        throw new Error(data.error || "No se pudo finalizar la entrevista");
      }
      upsertSession(data.session);
      setTimerRunning(false);
      speech.stopListening();
      toast.success("Entrevista finalizada. ¡Revisá tu Feedback con Rúbrica!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al finalizar la entrevista.");
    } finally {
      setFinishing(false);
    }
  };

  const toggleMic = () => {
    if (speech.isListening) {
      speech.stopListening();
    } else {
      speech.startListening((transcript) => {
        setReplyInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      });
    }
  };

  const isSessionActive = activeSession?.status === "active";
  const isCompleted = activeSession?.status === "completed";
  const rubric = activeSession?.rubric ?? null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Bootcamp 2027 · Simulador Técnico IA
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Entrevistas Técnicas con Voz &amp; Live Coding</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Practicá entrevistas reales por rol y seniority, dictá tus respuestas con voz, resolvé código en vivo en 15
            minutos y recibí una rúbrica detallada.
          </p>
        </div>

        {/* TTS Speaker toggle & Timer badge */}
        <div className="flex flex-wrap items-center gap-2">
          {speech.ttsSupported ? (
            <Button
              type="button"
              variant={autoSpeak ? "default" : "outline"}
              size="sm"
              onClick={() => {
                if (autoSpeak) {
                  speech.stopSpeaking();
                  setAutoSpeak(false);
                } else {
                  setAutoSpeak(true);
                  toast.info("Lectura de voz automática activada");
                }
              }}
            >
              {autoSpeak ? <Volume2 className="mr-1.5 h-4 w-4" /> : <VolumeX className="mr-1.5 h-4 w-4" />}
              {autoSpeak ? "Voz TTS activa" : "Activar voz TTS"}
            </Button>
          ) : null}

          {activeSession ? (
            <div
              className={cn(
                "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold",
                secondsLeft <= 120 && isSessionActive
                  ? "border-amber-500/50 bg-amber-500/10 text-amber-400"
                  : "border-border bg-card text-foreground",
              )}
            >
              <Clock className="h-4 w-4 text-primary" />
              <span>{formatTimer(secondsLeft)}</span>
              {isSessionActive ? (
                <div className="ml-1 flex items-center gap-1 border-l border-border pl-2">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    title={timerRunning ? "Pausar cronómetro" : "Reanudar cronómetro"}
                    className="rounded p-0.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSecondsLeft(TIMER_DURATION_SECONDS);
                      timerWarnedRef.current = false;
                    }}
                    title="Reiniciar a 15:00"
                    className="rounded p-0.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* Config Bar: Role + Difficulty + Start */}
      <Card className="border-border bg-card">
        <CardContent className="flex flex-col gap-4 pt-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Rol objetivo
              </label>
              <Select value={role} onValueChange={(v) => setRole(v as InterviewRole)}>
                <SelectTrigger className="h-10 w-full bg-background">
                  <SelectValue placeholder="Elegí un rol" />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      <span className="font-medium">{item.label}</span>
                      <span className="ml-2 text-xs text-muted-foreground">— {item.hint}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Nivel de dificultad
              </label>
              <Select value={difficulty} onValueChange={(v) => setDifficulty(v as InterviewDifficulty)}>
                <SelectTrigger className="h-10 w-full bg-background">
                  <SelectValue placeholder="Elegí dificultad" />
                </SelectTrigger>
                <SelectContent>
                  {DIFFICULTIES.map((d) => (
                    <SelectItem key={d.value} value={d.value}>
                      {d.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" onClick={handleStart} disabled={starting} className="h-10">
              {starting ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Plus className="mr-1.5 h-4 w-4" />}
              Iniciar simulación
            </Button>
            {isSessionActive ? (
              <Button
                type="button"
                variant="destructive"
                onClick={handleFinish}
                disabled={finishing || sending}
                className="h-10"
              >
                {finishing ? (
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                ) : (
                  <Square className="mr-1.5 h-4 w-4" />
                )}
                Finalizar y evaluar
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {/* Main Grid: Workspace (Chat + Live Coding) + Past Sessions Sidebar */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left/Center Main Simulation Area */}
        <div className="space-y-6 lg:col-span-8">
          {!activeSession ? (
            <Card className="border-dashed border-border bg-card/60 py-12 text-center">
              <CardContent className="mx-auto max-w-md space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h2 className="text-lg font-bold">Listo para tu entrevista técnica</h2>
                <p className="text-sm text-muted-foreground">
                  Seleccioná tu rol y dificultad arriba y presioná <strong>Iniciar simulación</strong> para abrir una
                  sesión con preguntas de producción, voz STT/TTS y editor Live Coding.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Chat Transcript */}
              <Card className="border-border bg-card">
                <CardHeader className="border-b border-border/70 pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Bot className="h-5 w-5 text-primary" />
                      <div>
                        <CardTitle className="text-base">
                          Entrevista {activeSession.role} · {activeSession.difficulty}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          Iniciada el {formatSessionDate(activeSession.createdAt)}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-xs",
                        isSessionActive
                          ? "border-sky-500/40 bg-sky-500/10 text-sky-400"
                          : "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
                      )}
                    >
                      {isSessionActive ? "En curso" : "Evaluada"}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="p-0">
                  <div className="max-h-[420px] space-y-4 overflow-y-auto p-4">
                    {activeSession.messages.map((msg, idx) => {
                      const isCandidate = msg.role === "candidate";
                      return (
                        <div
                          key={`${msg.timestamp}-${idx}`}
                          className={cn("flex items-start gap-3", isCandidate && "justify-end")}
                        >
                          {!isCandidate ? (
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                              <Bot className="h-4 w-4" />
                            </div>
                          ) : null}

                          <div
                            className={cn(
                              "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                              isCandidate
                                ? "rounded-tr-sm bg-primary text-primary-foreground"
                                : "rounded-tl-sm border border-border/70 bg-secondary/40 text-foreground",
                            )}
                          >
                            {isCandidate ? (
                              <p className="whitespace-pre-wrap leading-6">{msg.content}</p>
                            ) : (
                              <>
                                <MarkdownRenderer
                                  content={msg.content}
                                  className="space-y-2 text-[14px] leading-6"
                                />
                                {speech.ttsSupported ? (
                                  <div className="mt-2 flex items-center gap-2 border-t border-border/40 pt-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        speech.isSpeaking ? speech.stopSpeaking() : speech.speak(msg.content)
                                      }
                                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-background hover:text-primary"
                                    >
                                      <Volume2 className="h-3.5 w-3.5" />
                                      {speech.isSpeaking ? "Detener audio" : "Escuchar pregunta"}
                                    </button>
                                  </div>
                                ) : null}
                              </>
                            )}
                          </div>

                          {isCandidate ? (
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                              <User className="h-4 w-4" />
                            </div>
                          ) : null}
                        </div>
                      );
                    })}

                    {sending ? (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                        El entrevistador está analizando tu respuesta...
                      </div>
                    ) : null}
                    <div ref={chatEndRef} />
                  </div>

                  {isSessionActive ? (
                    <form
                      onSubmit={handleReply}
                      className="flex flex-col gap-2 border-t border-border/70 bg-muted/20 p-3 sm:flex-row sm:items-end"
                    >
                      <Textarea
                        value={replyInput}
                        onChange={(e) => setReplyInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            void handleReply();
                          }
                        }}
                        rows={2}
                        placeholder="Escribí o dictá tu respuesta técnica (Enter para enviar, Shift+Enter salto de línea)..."
                        className="min-h-[54px] flex-1 resize-none bg-background text-sm"
                      />
                      <div className="flex items-center justify-end gap-2">
                        {speech.sttSupported ? (
                          <Button
                            type="button"
                            variant={speech.isListening ? "destructive" : "outline"}
                            size="icon"
                            onClick={toggleMic}
                            title={speech.isListening ? "Detener micrófono" : "Dictar respuesta por voz"}
                            className="h-10 w-10 shrink-0"
                          >
                            {speech.isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                          </Button>
                        ) : null}
                        <Button
                          type="submit"
                          disabled={sending || finishing || !replyInput.trim()}
                          className="h-10 shrink-0"
                        >
                          {sending ? (
                            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="mr-1.5 h-4 w-4" />
                          )}
                          Responder
                        </Button>
                      </div>
                    </form>
                  ) : null}
                </CardContent>
              </Card>

              {/* Live Coding Editor */}
              <Card className="overflow-hidden border-border bg-card">
                <CardHeader className="border-b border-border/70 bg-muted/20 pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Code2 className="h-4 w-4 text-sky-400" />
                      <CardTitle className="text-sm font-semibold">Editor Live Coding (TypeScript / SQL / Pseudocódigo)</CardTitle>
                    </div>
                    <span className="font-mono text-xs text-muted-foreground">
                      {liveCode.split("\n").length} líneas · {liveCode.length} chars
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Textarea
                    value={liveCode}
                    onChange={(e) => setLiveCode(e.target.value)}
                    readOnly={!isSessionActive}
                    spellCheck={false}
                    rows={10}
                    placeholder={`// Escribí o pegá tu implementación aquí durante los 15 minutos...\n// Se enviará automáticamente con cada respuesta y al finalizar la evaluación.`}
                    className="min-h-[220px] w-full resize-y rounded-none border-0 bg-[#070b14] p-4 font-mono text-[13px] leading-relaxed text-slate-100 placeholder:text-slate-500 focus-visible:ring-0"
                  />
                </CardContent>
              </Card>

              {/* Feedback con Rúbrica */}
              {isCompleted && rubric ? (
                <Card className="border-primary/30 bg-card shadow-lg">
                  <CardHeader className="border-b border-border/70 bg-primary/5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-2.5">
                        <Award className="h-6 w-6 text-amber-400" />
                        <div>
                          <CardTitle className="text-lg font-bold">Feedback con Rúbrica</CardTitle>
                          <CardDescription>
                            Evaluación integral de la sesión {activeSession.role} ({activeSession.difficulty})
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl border border-border bg-background/80 px-4 py-2">
                        <span className="text-xs uppercase tracking-wider text-muted-foreground">Puntaje Global</span>
                        <span className={cn("font-mono text-2xl font-bold", scoreColorClass(rubric.overallScore))}>
                          {rubric.overallScore}%
                        </span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-6 pt-5">
                    {/* Summary */}
                    <div className="rounded-xl border border-border/70 bg-background/50 p-4 text-sm leading-6 text-foreground/90">
                      {rubric.summary}
                    </div>

                    {/* 4 Dimension Progress Bars + Overall */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {[
                        { label: "Puntaje General", value: rubric.overallScore },
                        { label: "Precisión Técnica", value: rubric.technicalAccuracy },
                        { label: "Profundidad de Arquitectura", value: rubric.architectureDepth },
                        { label: "Claridad de Comunicación", value: rubric.communicationClarity },
                        { label: "Resolución de Problemas", value: rubric.problemSolving },
                      ].map((metric) => (
                        <div key={metric.label} className="space-y-1.5 rounded-xl border border-border/60 bg-background/40 p-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-foreground">{metric.label}</span>
                            <span className={cn("font-mono font-bold", scoreColorClass(metric.value))}>
                              {metric.value}/100
                            </span>
                          </div>
                          <Progress value={metric.value} className="h-2" />
                        </div>
                      ))}
                    </div>

                    {/* Strengths, Missing Concepts, Action Plan */}
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
                        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" />
                          Fortalezas
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs leading-5 text-foreground/90">
                          {rubric.strengths.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
                        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
                          <AlertTriangle className="h-4 w-4" />
                          Conceptos Faltantes
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs leading-5 text-foreground/90">
                          {rubric.missingConcepts.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 p-4">
                        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-400">
                          <Target className="h-4 w-4" />
                          Plan de Acción
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs leading-5 text-foreground/90">
                          {rubric.actionPlan.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="font-mono text-[11px] font-bold text-sky-400">{idx + 1}.</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : null}
            </>
          )}
        </div>

        {/* Right Column: Past Interview Sessions */}
        <aside className="lg:col-span-4">
          <Card className="border-border bg-card">
            <CardHeader className="border-b border-border/70 pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                  <History className="h-4 w-4 text-primary" />
                  Historial de Entrevistas ({sessions.length})
                </CardTitle>
              </div>
              <CardDescription className="text-xs">
                Retomá sesiones activas o revisá rúbricas anteriores.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3">
              {sessions.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                  Todavía no realizaste simulaciones. Iniciá tu primera entrevista técnica.
                </p>
              ) : (
                <div className="space-y-2">
                  {sessions.map((item) => {
                    const isSelected = item.id === activeSession?.id;
                    const itemScore = item.rubric?.overallScore;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectSession(item)}
                        className={cn(
                          "w-full rounded-xl border p-3 text-left transition-colors",
                          isSelected
                            ? "border-primary bg-primary/10"
                            : "border-border/70 bg-background/40 hover:border-primary/40 hover:bg-secondary/40",
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-foreground">{item.role}</span>
                          {item.status === "completed" && itemScore !== undefined ? (
                            <Badge
                              variant="outline"
                              className={cn(
                                "font-mono text-[11px]",
                                itemScore >= 80
                                  ? "border-emerald-500/40 text-emerald-400"
                                  : itemScore >= 60
                                    ? "border-sky-500/40 text-sky-400"
                                    : "border-amber-500/40 text-amber-400",
                              )}
                            >
                              {itemScore}%
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="border-sky-500/40 text-[11px] text-sky-400">
                              Activa
                            </Badge>
                          )}
                        </div>
                        <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                          <span>{item.difficulty}</span>
                          <span>{formatSessionDate(item.updatedAt)}</span>
                        </div>
                        <p className="mt-1.5 text-[11px] text-muted-foreground">
                          {item.messages.length} mensaje{item.messages.length === 1 ? "" : "s"}
                          {item.liveCode.trim() ? " · Con Live Code" : ""}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { Flame, Trophy } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { buildLastSevenDays, type StreakState } from "@/lib/streak";
import { cn } from "@/lib/utils";

interface StreakBadgeProps {
  streak: StreakState;
  className?: string;
}

export function StreakBadge({ streak, className }: StreakBadgeProps) {
  const days = React.useMemo(
    () => buildLastSevenDays(streak.activeDaysHistory),
    [streak.activeDaysHistory],
  );
  const active = streak.currentStreak >= 1;
  const label = `${streak.currentStreak} ${streak.currentStreak === 1 ? "día" : "días"}`;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-testid="streak-flame-badge"
          aria-label={`Racha de estudio: ${label}`}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold transition-colors",
            active
              ? "border-amber-500/40 bg-amber-500/12 text-amber-400 hover:bg-amber-500/20"
              : "border-border bg-card text-muted-foreground hover:text-foreground",
            className,
          )}
        >
          <Flame
            className={cn(
              "h-3.5 w-3.5",
              active ? "fill-amber-400 text-orange-500" : "text-muted-foreground",
            )}
          />
          <span className="font-mono tabular-nums">{label}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 rounded-xl border border-border bg-popover p-4 shadow-xl">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Constancia diaria
            </p>
            <div className="mt-1 flex items-center gap-2">
              <Flame className="h-5 w-5 fill-amber-400 text-orange-500" />
              <span className="font-display text-2xl font-bold tabular-nums text-foreground">
                {label}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">Racha actual</p>
          </div>
          <div className="rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1.5 text-right">
            <div className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              <Trophy className="h-3 w-3 text-amber-400" />
              Mejor racha
            </div>
            <p className="font-mono text-sm font-bold text-foreground">
              {streak.longestStreak} {streak.longestStreak === 1 ? "día" : "días"}
            </p>
          </div>
        </div>

        <div className="mt-4 border-t border-border/60 pt-3">
          <p className="mb-2 text-[11px] font-medium text-muted-foreground">Últimos 7 días</p>
          <div className="grid grid-cols-7 gap-1.5">
            {days.map((d) => (
              <div key={d.dateKey} className="flex flex-col items-center gap-1">
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                    d.active
                      ? "border-amber-500/50 bg-gradient-to-b from-amber-400/25 to-orange-500/25 text-amber-400"
                      : "border-border/70 bg-muted/30 text-muted-foreground/60",
                    d.isToday && "ring-2 ring-amber-400/40",
                  )}
                  title={d.dateKey}
                >
                  {d.active ? <Flame className="h-3.5 w-3.5 fill-amber-400 text-orange-500" /> : "·"}
                </span>
                <span
                  className={cn(
                    "text-[10px] font-medium",
                    d.isToday ? "font-bold text-foreground" : "text-muted-foreground",
                  )}
                >
                  {d.label}
                </span>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-3 text-[11px] leading-4 text-muted-foreground">
          La racha se mantiene automáticamente al ingresar o completar lecciones y evaluaciones cada día.
        </p>
      </PopoverContent>
    </Popover>
  );
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastStreakDate: string | null;
  activeDaysHistory: string[];
}

export interface StreakUpdateResult extends StreakState {
  updated: boolean;
}

/**
 * Returns today's date string in YYYY-MM-DD format (UTC-normalized or given timezone offset).
 */
export function toIsoDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Shifts a YYYY-MM-DD key by `deltaDays` without local timezone drift.
 */
export function shiftIsoDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y || 1970, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

/**
 * Pure daily study streak calculation.
 * - Idempotent within the same day (keeps streak unchanged when already recorded today).
 * - Increments by 1 when last active date was yesterday.
 * - Resets to 1 when one or more days were missed (preserving longestStreak).
 */
export function computeUpdatedStreak(
  current: StreakState,
  todayIsoDate: string = toIsoDateKey(),
): StreakUpdateResult {
  const cleanToday = todayIsoDate.slice(0, 10);
  const cleanHistory = Array.isArray(current.activeDaysHistory)
    ? current.activeDaysHistory.filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d))
    : [];

  if (current.lastStreakDate === cleanToday && current.currentStreak >= 1) {
    const dedup = Array.from(new Set([...cleanHistory, cleanToday])).sort().slice(-14);
    return {
      updated: false,
      currentStreak: current.currentStreak,
      longestStreak: Math.max(current.longestStreak, current.currentStreak),
      lastStreakDate: cleanToday,
      activeDaysHistory: dedup,
    };
  }

  const yesterday = shiftIsoDateKey(cleanToday, -1);
  const nextStreak =
    current.lastStreakDate === yesterday && current.currentStreak >= 1
      ? current.currentStreak + 1
      : 1;
  const nextLongest = Math.max(current.longestStreak || 0, nextStreak);
  const nextHistory = Array.from(new Set([...cleanHistory, cleanToday])).sort().slice(-14);

  return {
    updated: true,
    currentStreak: nextStreak,
    longestStreak: nextLongest,
    lastStreakDate: cleanToday,
    activeDaysHistory: nextHistory,
  };
}

/**
 * Builds the last 7 calendar days ending today for streak visualization strips.
 */
export function buildLastSevenDays(
  activeDaysHistory: string[],
  todayIsoDate: string = toIsoDateKey(),
): Array<{ dateKey: string; label: string; active: boolean; isToday: boolean }> {
  const activeSet = new Set(activeDaysHistory);
  const dayNames = ["D", "L", "M", "X", "J", "V", "S"];
  const out: Array<{ dateKey: string; label: string; active: boolean; isToday: boolean }> = [];

  for (let offset = -6; offset <= 0; offset++) {
    const dateKey = shiftIsoDateKey(todayIsoDate, offset);
    const [y, m, d] = dateKey.split("-").map(Number);
    const weekday = new Date(Date.UTC(y || 1970, (m || 1) - 1, d || 1)).getUTCDay();
    out.push({
      dateKey,
      label: dayNames[weekday] ?? "·",
      active: activeSet.has(dateKey),
      isToday: offset === 0,
    });
  }
  return out;
}

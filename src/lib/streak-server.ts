import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userProfile } from "@/db/schema";
import { computeUpdatedStreak, toIsoDateKey, type StreakState } from "@/lib/streak";

export async function recordUserDailyActivity(
  userId: string,
  now: Date = new Date(),
): Promise<StreakState> {
  const todayKey = toIsoDateKey(now);

  try {
    const [profile] = await db
      .select({
        currentStreak: userProfile.currentStreak,
        longestStreak: userProfile.longestStreak,
        lastStreakDate: userProfile.lastStreakDate,
        activeDaysHistory: userProfile.activeDaysHistory,
      })
      .from(userProfile)
      .where(eq(userProfile.userId, userId))
      .limit(1);

    const base: StreakState = profile ?? {
      currentStreak: 0,
      longestStreak: 0,
      lastStreakDate: null,
      activeDaysHistory: [],
    };

    const next = computeUpdatedStreak(base, todayKey);

    if (!profile) {
      await db
        .insert(userProfile)
        .values({
          userId,
          currentStreak: next.currentStreak,
          longestStreak: next.longestStreak,
          lastStreakDate: next.lastStreakDate,
          activeDaysHistory: next.activeDaysHistory,
        })
        .onConflictDoUpdate({
          target: userProfile.userId,
          set: {
            currentStreak: next.currentStreak,
            longestStreak: next.longestStreak,
            lastStreakDate: next.lastStreakDate,
            activeDaysHistory: next.activeDaysHistory,
          },
        });
    } else if (next.updated) {
      await db
        .update(userProfile)
        .set({
          currentStreak: next.currentStreak,
          longestStreak: next.longestStreak,
          lastStreakDate: next.lastStreakDate,
          activeDaysHistory: next.activeDaysHistory,
        })
        .where(eq(userProfile.userId, userId));
    }

    return {
      currentStreak: next.currentStreak,
      longestStreak: next.longestStreak,
      lastStreakDate: next.lastStreakDate,
      activeDaysHistory: next.activeDaysHistory,
    };
  } catch {
    return {
      currentStreak: 1,
      longestStreak: 1,
      lastStreakDate: todayKey,
      activeDaysHistory: [todayKey],
    };
  }
}

/**
 * Activity streak tracking.
 * Updates current/longest streak based on last_active_at date.
 */

import { getDb } from '../db/client.js';
import { activityStreaks } from '../db/schema.js';
import { eq } from 'drizzle-orm';

/**
 * Update the activity streak for a user after a build.
 * Rules:
 *  - Same day as last activity → streak unchanged
 *  - Next day → streak +1
 *  - Gap of 2+ days → streak resets to 1
 */
export async function updateStreak(userId: string): Promise<void> {
  const db = getDb();
  if (!db) return;

  const today = new Date().toISOString().slice(0, 10); // 'YYYY-MM-DD'

  const existing = await db
    .select()
    .from(activityStreaks)
    .where(eq(activityStreaks.userId, userId))
    .limit(1);

  if (existing.length === 0) {
    // First activity ever
    await db.insert(activityStreaks).values({
      userId,
      currentStreak: 1,
      longestStreak: 1,
      lastActiveAt: today,
    });
    return;
  }

  const streak = existing[0];
  const lastActive = streak.lastActiveAt;

  if (lastActive === today) {
    // Already active today — no change
    return;
  }

  // Calculate day difference
  const lastDate = lastActive ? new Date(lastActive) : new Date(0);
  const todayDate = new Date(today);
  const dayDiff = Math.round(
    (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24),
  );

  let newCurrent: number;
  if (dayDiff === 1) {
    // Consecutive day
    newCurrent = streak.currentStreak + 1;
  } else {
    // Gap — reset
    newCurrent = 1;
  }

  const newLongest = Math.max(streak.longestStreak, newCurrent);

  await db
    .update(activityStreaks)
    .set({
      currentStreak: newCurrent,
      longestStreak: newLongest,
      lastActiveAt: today,
    })
    .where(eq(activityStreaks.userId, userId));
}

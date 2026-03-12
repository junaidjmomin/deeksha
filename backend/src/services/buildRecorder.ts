/**
 * Build recorder — persists a completed build to Supabase Postgres.
 *
 * Called fire-and-forget from sessions.ts after orchestrator.run() completes.
 * Never throws — all errors are logged and swallowed so the build UX is unaffected.
 *
 * Records:
 *  1. Build row (health metrics, token usage, progression signals)
 *  2. Concepts learned (upsert via UNIQUE constraint — safe to call multiple times)
 *  3. Skill XP deltas
 *  4. Level progression check (auto-advances level if criteria met)
 *  5. Activity streak
 */

import { getDb } from '../db/client.js';
import { builds, conceptsLearned, skillScores, users } from '../db/schema.js';
import { eq, sql } from 'drizzle-orm';
import { computeSkillDeltas, scoreToLevel, type BuildSignals } from './skillScorer.js';
import { updateStreak } from './streakService.js';
import { checkProgression } from './systemLevelService.js';
import type { BuildRecord } from './systemLevelService.js';
import type { NuggetSpec } from '../utils/specValidator.js';

export interface BuildRecordInput {
  sessionId: string;
  spec: NuggetSpec | null;
  systemLevel: string;
  state: 'done' | 'error';
  startedAt: Date;
  finishedAt: Date;
  // Health
  healthScore: number | null;
  healthGrade: string | null;
  tasksTotal: number;
  tasksCompleted: number;
  testsTotal: number;
  testsPassing: number;
  corrections: number;
  // Tokens
  tokensInput: number;
  tokensOutput: number;
  costUsd: number;
  // Signals
  usedBehavioralTests: boolean;
  usedCustomFeedbackLoops: boolean;
  meetingInteractions: number;
  workspacePath?: string;
  deployTarget?: string;
  // Concepts from teaching engine
  conceptsThisBuild: Array<{ concept: string; subConcept?: string; headline: string }>;
}

/**
 * Record a completed build for a user.
 * Fire-and-forget safe — all errors are caught and logged.
 */
export async function recordBuild(
  userId: string,
  input: BuildRecordInput,
): Promise<void> {
  const db = getDb();
  if (!db) return; // No DB configured — anonymous mode

  try {
    // ── 1. Upsert user row (ensure user exists) ────────────────────────────
    await db
      .insert(users)
      .values({
        id: userId,
        displayName: 'Coder',
        avatarEmoji: '🎮',
        systemLevel: input.systemLevel,
      })
      .onConflictDoNothing();

    // ── 2. Insert build row ────────────────────────────────────────────────
    const [buildRow] = await db
      .insert(builds)
      .values({
        userId,
        sessionId: input.sessionId,
        goal: input.spec?.nugget?.goal ?? null,
        specSnapshot: input.spec as object ?? null,
        systemLevel: input.systemLevel,
        state: input.state,
        startedAt: input.startedAt,
        finishedAt: input.finishedAt,
        healthScore: input.healthScore,
        healthGrade: input.healthGrade,
        tasksTotal: input.tasksTotal,
        tasksCompleted: input.tasksCompleted,
        testsTotal: input.testsTotal,
        testsPassing: input.testsPassing,
        corrections: input.corrections,
        tokensInput: input.tokensInput,
        tokensOutput: input.tokensOutput,
        costUsd: String(input.costUsd),
        usedBehavioralTests: input.usedBehavioralTests,
        usedCustomFeedbackLoops: input.usedCustomFeedbackLoops,
        meetingInteractions: input.meetingInteractions,
        workspacePath: input.workspacePath ?? null,
        deployTarget: input.deployTarget ?? null,
      })
      .returning({ id: builds.id });

    const buildId = buildRow?.id;

    // ── 3. Upsert concepts learned ─────────────────────────────────────────
    if (input.conceptsThisBuild.length > 0 && buildId) {
      await db
        .insert(conceptsLearned)
        .values(
          input.conceptsThisBuild.map((c) => ({
            userId,
            buildId,
            concept: c.concept,
            subConcept: c.subConcept ?? null,
            headline: c.headline,
          })),
        )
        .onConflictDoNothing(); // UNIQUE(userId, concept, subConcept)
    }

    // ── 4. Compute and apply skill XP deltas ──────────────────────────────
    const signals: BuildSignals = {
      tasksTotal: input.tasksTotal,
      tasksCompleted: input.tasksCompleted,
      testsTotal: input.testsTotal,
      testsPassing: input.testsPassing,
      corrections: input.corrections,
      healthScore: input.healthScore,
      usedBehavioralTests: input.usedBehavioralTests,
      usedCustomFeedbackLoops: input.usedCustomFeedbackLoops,
      meetingInteractions: input.meetingInteractions,
      deployTarget: input.deployTarget ?? null,
      systemLevel: input.systemLevel,
      isMultiplayerWin: false,
      isMultiplayerRace: false,
    };

    const deltas = computeSkillDeltas(signals);

    for (const delta of deltas) {
      await db
        .insert(skillScores)
        .values({
          userId,
          skill: delta.skill,
          score: delta.points,
          level: 1,
        })
        .onConflictDoUpdate({
          target: [skillScores.userId, skillScores.skill],
          set: {
            score: sql`${skillScores.score} + ${delta.points}`,
            level: sql`CASE
              WHEN ${skillScores.score} + ${delta.points} >= 200 THEN 5
              WHEN ${skillScores.score} + ${delta.points} >= 100 THEN 4
              WHEN ${skillScores.score} + ${delta.points} >= 50  THEN 3
              WHEN ${skillScores.score} + ${delta.points} >= 25  THEN 2
              ELSE 1
            END`,
            updatedAt: sql`now()`,
          },
        });
    }

    // ── 5. Check level progression ─────────────────────────────────────────
    const allBuilds = await db
      .select({
        usedBehavioralTests: builds.usedBehavioralTests,
        usedCustomFeedbackLoops: builds.usedCustomFeedbackLoops,
        meetingInteractions: builds.meetingInteractions,
        healthScore: builds.healthScore,
      })
      .from(builds)
      .where(eq(builds.userId, userId));

    const history: BuildRecord[] = allBuilds.map((b) => ({
      used_behavioral_tests: b.usedBehavioralTests,
      used_custom_feedback_loops: b.usedCustomFeedbackLoops,
      meeting_interactions: b.meetingInteractions,
      health_score: b.healthScore,
    }));

    const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    const currentLevel = (user[0]?.systemLevel ?? 'explorer') as 'explorer' | 'builder' | 'architect';
    const newLevel = checkProgression(currentLevel, history);

    if (newLevel !== currentLevel) {
      await db
        .update(users)
        .set({ systemLevel: newLevel, updatedAt: sql`now()` })
        .where(eq(users.id, userId));
      console.log(`[buildRecorder] User ${userId} leveled up: ${currentLevel} → ${newLevel}`);
    }

    // ── 6. Update activity streak ──────────────────────────────────────────
    await updateStreak(userId);

    console.log(`[buildRecorder] Recorded build ${buildId} for user ${userId}`);
  } catch (err) {
    // Never throw — build flow must not be affected
    console.error('[buildRecorder] Failed to record build:', err);
  }
}

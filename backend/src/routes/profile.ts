/**
 * Profile API routes — /api/me/*
 *
 * All routes require a Supabase JWT (req.user must be set by authMiddleware).
 * Anonymous requests (req.isAnonymous) get 401.
 *
 * Routes:
 *   GET /api/me             — profile + current level
 *   GET /api/me/builds      — recent build history
 *   GET /api/me/skills      — all skill scores + levels
 *   GET /api/me/concepts    — distinct concepts learned
 *   GET /api/me/progression — level progress and requirements
 *   GET /api/me/stats       — aggregate stats
 *   GET /api/me/streak      — activity streak
 *   GET /api/me/races       — race history
 */

import { Router } from 'express';
import { getDb } from '../db/client.js';
import { users, builds, conceptsLearned, skillScores, raceResults, activityStreaks } from '../db/schema.js';
import { eq, desc, count, sum, avg } from 'drizzle-orm';
import { getProgressionProgress } from '../services/systemLevelService.js';
import type { BuildRecord } from '../services/systemLevelService.js';

const router = Router();

/** Reject anonymous requests — all /api/me routes require a real user. */
function requireAuth(req: import('express').Request, res: import('express').Response, next: import('express').NextFunction): void {
  if (!req.user) {
    res.status(401).json({ detail: 'Authentication required' });
    return;
  }
  next();
}

router.use(requireAuth);

// ── GET /api/me ──────────────────────────────────────────────────────────────

router.get('/', async (req, res) => {
  const db = getDb();
  if (!db) { res.status(503).json({ detail: 'Database not configured' }); return; }

  const userId = req.user!.id;
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) {
    res.status(404).json({ detail: 'User not found' });
    return;
  }

  res.json({
    id: user.id,
    displayName: user.displayName,
    avatarEmoji: user.avatarEmoji,
    systemLevel: user.systemLevel,
    email: req.user!.email,
    createdAt: user.createdAt,
  });
});

// ── GET /api/me/builds ───────────────────────────────────────────────────────

router.get('/builds', async (req, res) => {
  const db = getDb();
  if (!db) { res.status(503).json({ detail: 'Database not configured' }); return; }

  const userId = req.user!.id;
  const limit = Math.min(Number(req.query.limit ?? 20), 100);
  const offset = Number(req.query.offset ?? 0);

  const rows = await db
    .select()
    .from(builds)
    .where(eq(builds.userId, userId))
    .orderBy(desc(builds.startedAt))
    .limit(limit)
    .offset(offset);

  res.json(rows);
});

// ── GET /api/me/skills ───────────────────────────────────────────────────────

router.get('/skills', async (req, res) => {
  const db = getDb();
  if (!db) { res.status(503).json({ detail: 'Database not configured' }); return; }

  const userId = req.user!.id;
  const rows = await db
    .select()
    .from(skillScores)
    .where(eq(skillScores.userId, userId))
    .orderBy(desc(skillScores.score));

  res.json(rows);
});

// ── GET /api/me/concepts ─────────────────────────────────────────────────────

router.get('/concepts', async (req, res) => {
  const db = getDb();
  if (!db) { res.status(503).json({ detail: 'Database not configured' }); return; }

  const userId = req.user!.id;
  const rows = await db
    .select()
    .from(conceptsLearned)
    .where(eq(conceptsLearned.userId, userId))
    .orderBy(desc(conceptsLearned.learnedAt));

  res.json(rows);
});

// ── GET /api/me/progression ──────────────────────────────────────────────────

router.get('/progression', async (req, res) => {
  const db = getDb();
  if (!db) { res.status(503).json({ detail: 'Database not configured' }); return; }

  const userId = req.user!.id;

  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) { res.status(404).json({ detail: 'User not found' }); return; }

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

  const currentLevel = user.systemLevel as 'explorer' | 'builder' | 'architect';
  const progress = getProgressionProgress(currentLevel, history);

  res.json({
    currentLevel,
    progress,
    totalBuilds: allBuilds.length,
  });
});

// ── GET /api/me/stats ────────────────────────────────────────────────────────

router.get('/stats', async (req, res) => {
  const db = getDb();
  if (!db) { res.status(503).json({ detail: 'Database not configured' }); return; }

  const userId = req.user!.id;

  const [stats] = await db
    .select({
      totalBuilds: count(builds.id),
      totalTasksCompleted: sum(builds.tasksCompleted),
      totalTestsPassing: sum(builds.testsPassing),
      avgHealthScore: avg(builds.healthScore),
    })
    .from(builds)
    .where(eq(builds.userId, userId));

  const [conceptCount] = await db
    .select({ total: count(conceptsLearned.id) })
    .from(conceptsLearned)
    .where(eq(conceptsLearned.userId, userId));

  const [raceCount] = await db
    .select({ wins: count(raceResults.id) })
    .from(raceResults)
    .where(eq(raceResults.userId, userId));

  res.json({
    totalBuilds: Number(stats?.totalBuilds ?? 0),
    totalTasksCompleted: Number(stats?.totalTasksCompleted ?? 0),
    totalTestsPassing: Number(stats?.totalTestsPassing ?? 0),
    avgHealthScore: stats?.avgHealthScore ? Math.round(Number(stats.avgHealthScore)) : null,
    conceptsLearned: Number(conceptCount?.total ?? 0),
    racesPlayed: Number(raceCount?.wins ?? 0),
  });
});

// ── GET /api/me/streak ───────────────────────────────────────────────────────

router.get('/streak', async (req, res) => {
  const db = getDb();
  if (!db) { res.status(503).json({ detail: 'Database not configured' }); return; }

  const userId = req.user!.id;
  const [streak] = await db
    .select()
    .from(activityStreaks)
    .where(eq(activityStreaks.userId, userId))
    .limit(1);

  res.json(streak ?? { currentStreak: 0, longestStreak: 0, lastActiveAt: null });
});

// ── GET /api/me/races ────────────────────────────────────────────────────────

router.get('/races', async (req, res) => {
  const db = getDb();
  if (!db) { res.status(503).json({ detail: 'Database not configured' }); return; }

  const userId = req.user!.id;
  const limit = Math.min(Number(req.query.limit ?? 20), 100);

  const rows = await db
    .select()
    .from(raceResults)
    .where(eq(raceResults.userId, userId))
    .orderBy(desc(raceResults.playedAt))
    .limit(limit);

  res.json(rows);
});

export default router;

/**
 * Drizzle ORM schema for Deeksha user persistence.
 * Tables: users, builds, concepts_learned, skill_scores, race_results, activity_streaks
 */

import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  numeric,
  timestamp,
  date,
  jsonb,
  uniqueIndex,
  index,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { sql } from 'drizzle-orm';

// ── Users ──────────────────────────────────────────────────────────────────

export const users = pgTable('users', {
  id: uuid('id').primaryKey(), // = Supabase auth.users.id
  displayName: text('display_name').notNull(),
  avatarEmoji: text('avatar_emoji').notNull().default('🎮'),
  systemLevel: text('system_level').notNull().default('explorer'), // 'explorer' | 'builder' | 'architect'
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ── Builds ─────────────────────────────────────────────────────────────────

export const builds = pgTable(
  'builds',
  {
    id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    sessionId: text('session_id').notNull(),
    goal: text('goal'),
    specSnapshot: jsonb('spec_snapshot'), // Full NuggetSpec at build time
    systemLevel: text('system_level').notNull().default('explorer'),
    state: text('state').notNull().default('done'), // 'done' | 'error'
    startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
    // Health metrics
    healthScore: integer('health_score'),
    healthGrade: text('health_grade'),
    tasksTotal: integer('tasks_total').notNull().default(0),
    tasksCompleted: integer('tasks_completed').notNull().default(0),
    testsTotal: integer('tests_total').notNull().default(0),
    testsPassing: integer('tests_passing').notNull().default(0),
    corrections: integer('corrections').notNull().default(0),
    // Token usage
    tokensInput: integer('tokens_input').notNull().default(0),
    tokensOutput: integer('tokens_output').notNull().default(0),
    costUsd: numeric('cost_usd', { precision: 10, scale: 4 }).notNull().default('0'),
    // Progression signals
    usedBehavioralTests: boolean('used_behavioral_tests').notNull().default(false),
    usedCustomFeedbackLoops: boolean('used_custom_feedback_loops').notNull().default(false),
    meetingInteractions: integer('meeting_interactions').notNull().default(0),
    // Metadata
    workspacePath: text('workspace_path'),
    deployTarget: text('deploy_target'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userIdIdx: index('idx_builds_user_id').on(t.userId),
    startedAtIdx: index('idx_builds_started_at').on(t.startedAt),
  }),
);

// ── Concepts Learned ────────────────────────────────────────────────────────

export const conceptsLearned = pgTable(
  'concepts_learned',
  {
    id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    buildId: uuid('build_id').references(() => builds.id, { onDelete: 'set null' }),
    concept: text('concept').notNull(),    // e.g. 'version_control'
    subConcept: text('sub_concept'),       // e.g. 'git_commit'
    headline: text('headline').notNull(),  // Human-readable label
    learnedAt: timestamp('learned_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userConceptUniq: uniqueIndex('idx_concepts_user_concept').on(t.userId, t.concept, t.subConcept),
    userIdIdx: index('idx_concepts_user_id').on(t.userId),
  }),
);

// ── Skill Scores ────────────────────────────────────────────────────────────

export const skillScores = pgTable(
  'skill_scores',
  {
    id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /**
     * Coding skills:   decomposition | testing | debugging | architecture | deployment
     * Cognitive skills: planning | collaboration | iteration | systems_thinking
     */
    skill: text('skill').notNull(),
    score: integer('score').notNull().default(0),   // XP-style 0+
    level: integer('level').notNull().default(1),   // 1-5
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userSkillUniq: uniqueIndex('idx_skill_scores_user_skill').on(t.userId, t.skill),
    userIdIdx: index('idx_skill_scores_user_id').on(t.userId),
  }),
);

// ── Race Results ─────────────────────────────────────────────────────────────

export const raceResults = pgTable(
  'race_results',
  {
    id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    roomCode: text('room_code').notNull(),
    challengeId: text('challenge_id'),
    rank: integer('rank').notNull(),
    totalPlayers: integer('total_players').notNull(),
    buildTimeMs: integer('build_time_ms'),
    tasksCompleted: integer('tasks_completed').notNull().default(0),
    testsPassing: integer('tests_passing').notNull().default(0),
    isWinner: boolean('is_winner').notNull().default(false),
    playedAt: timestamp('played_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    userIdIdx: index('idx_race_results_user_id').on(t.userId),
  }),
);

// ── Activity Streaks ──────────────────────────────────────────────────────────

export const activityStreaks = pgTable('activity_streaks', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' })
    .unique(),
  currentStreak: integer('current_streak').notNull().default(0),
  longestStreak: integer('longest_streak').notNull().default(0),
  lastActiveAt: date('last_active_at'),
});

// ── Relations ──────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many, one }) => ({
  builds: many(builds),
  concepts: many(conceptsLearned),
  skills: many(skillScores),
  races: many(raceResults),
  streak: one(activityStreaks, { fields: [users.id], references: [activityStreaks.userId] }),
}));

export const buildsRelations = relations(builds, ({ one, many }) => ({
  user: one(users, { fields: [builds.userId], references: [users.id] }),
  concepts: many(conceptsLearned),
}));

export const conceptsRelations = relations(conceptsLearned, ({ one }) => ({
  user: one(users, { fields: [conceptsLearned.userId], references: [users.id] }),
  build: one(builds, { fields: [conceptsLearned.buildId], references: [builds.id] }),
}));

export const skillScoresRelations = relations(skillScores, ({ one }) => ({
  user: one(users, { fields: [skillScores.userId], references: [users.id] }),
}));

export const raceResultsRelations = relations(raceResults, ({ one }) => ({
  user: one(users, { fields: [raceResults.userId], references: [users.id] }),
}));

export const activityStreaksRelations = relations(activityStreaks, ({ one }) => ({
  user: one(users, { fields: [activityStreaks.userId], references: [users.id] }),
}));

// ── Type exports ────────────────────────────────────────────────────────────

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Build = typeof builds.$inferSelect;
export type NewBuild = typeof builds.$inferInsert;
export type ConceptLearned = typeof conceptsLearned.$inferSelect;
export type SkillScore = typeof skillScores.$inferSelect;
export type RaceResult = typeof raceResults.$inferSelect;
export type ActivityStreak = typeof activityStreaks.$inferSelect;

export type SystemLevel = 'explorer' | 'builder' | 'architect';

export const ALL_SKILLS = [
  // Coding skills
  'decomposition',
  'testing',
  'debugging',
  'architecture',
  'deployment',
  // Cognitive skills
  'planning',
  'collaboration',
  'iteration',
  'systems_thinking',
] as const;

export type Skill = typeof ALL_SKILLS[number];

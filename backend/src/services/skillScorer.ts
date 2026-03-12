/**
 * Skill scorer — computes XP deltas for each skill dimension from a completed build.
 *
 * Coding skills:   decomposition | testing | debugging | architecture | deployment
 * Cognitive skills: planning | collaboration | iteration | systems_thinking
 *
 * Levels: L1 (0-24) | L2 (25-49) | L3 (50-99) | L4 (100-199) | L5 (200+)
 */

import type { Skill } from '../db/schema.js';

export interface BuildSignals {
  tasksTotal: number;
  tasksCompleted: number;
  testsTotal: number;
  testsPassing: number;
  corrections: number;
  healthScore: number | null;
  usedBehavioralTests: boolean;
  usedCustomFeedbackLoops: boolean;
  meetingInteractions: number;
  deployTarget: string | null;
  systemLevel: string;
  isMultiplayerWin: boolean;
  isMultiplayerRace: boolean;
}

export interface SkillDelta {
  skill: Skill;
  points: number;
  reason: string;
}

/** XP thresholds for each level. */
export const LEVEL_THRESHOLDS = [0, 25, 50, 100, 200] as const;

export function scoreToLevel(score: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (score >= LEVEL_THRESHOLDS[i]) return i + 1;
  }
  return 1;
}

/**
 * Compute skill XP deltas from a single build's signals.
 * Returns only skills that earned points this build.
 */
export function computeSkillDeltas(signals: BuildSignals): SkillDelta[] {
  const deltas: SkillDelta[] = [];

  const add = (skill: Skill, points: number, reason: string) => {
    if (points > 0) deltas.push({ skill, points, reason });
  };

  // ── Decomposition: reward breaking things into tasks ──────────────────────
  if (signals.tasksTotal >= 6) {
    add('decomposition', 20, 'Complex build with 6+ tasks');
  } else if (signals.tasksTotal >= 3) {
    add('decomposition', 10, 'Multi-task build');
  } else if (signals.tasksTotal >= 1) {
    add('decomposition', 4, 'Completed a build');
  }

  // ── Testing: reward writing and passing tests ──────────────────────────────
  if (signals.usedBehavioralTests) {
    add('testing', 15, 'Used behavioral tests');
    if (signals.testsPassing > 0 && signals.testsPassing === signals.testsTotal) {
      add('testing', 10, 'All tests passing');
    } else if (signals.testsPassing > 0) {
      add('testing', 5, 'Some tests passing');
    }
  }

  // ── Debugging: reward recovering from errors ───────────────────────────────
  if (signals.corrections > 0) {
    const healthOk = signals.healthScore !== null && signals.healthScore >= 70;
    if (healthOk) {
      add('debugging', 15, 'Recovered from errors to achieve good health score');
    } else {
      add('debugging', 5, 'Worked through correction cycles');
    }
  }

  // ── Architecture: reward higher-complexity builds ─────────────────────────
  if (signals.systemLevel === 'architect') {
    add('architecture', 25, 'Architect-level build');
  } else if (signals.systemLevel === 'builder') {
    add('architecture', 10, 'Builder-level build');
  } else if (signals.usedCustomFeedbackLoops) {
    add('architecture', 15, 'Used custom feedback loops');
  }

  // ── Deployment: reward actually shipping ──────────────────────────────────
  if (signals.deployTarget) {
    if (signals.deployTarget === 'device') {
      add('deployment', 20, 'Deployed to hardware device');
    } else if (signals.deployTarget === 'web') {
      add('deployment', 15, 'Deployed to web');
    } else {
      add('deployment', 10, 'Deployed via portal');
    }
  }

  // ── Planning: reward using agent meetings ──────────────────────────────────
  if (signals.meetingInteractions >= 3) {
    add('planning', 15, 'Engaged deeply with agent meetings');
  } else if (signals.meetingInteractions > 0) {
    add('planning', 5, 'Used agent meetings');
  }

  // ── Collaboration: reward multiplayer ─────────────────────────────────────
  if (signals.isMultiplayerWin) {
    add('collaboration', 25, 'Won a multiplayer race');
  } else if (signals.isMultiplayerRace) {
    add('collaboration', 10, 'Participated in multiplayer race');
  }

  // ── Iteration: reward any completed build (consistent iteration) ──────────
  add('iteration', 5, 'Completed a build session');
  if (signals.tasksCompleted === signals.tasksTotal && signals.tasksTotal > 0) {
    add('iteration', 5, 'All tasks completed');
  }

  // ── Systems Thinking: reward composition and connections ──────────────────
  if (signals.usedCustomFeedbackLoops) {
    add('systems_thinking', 20, 'Designed custom feedback loops');
  }
  if (signals.systemLevel === 'architect' && signals.tasksTotal >= 5) {
    add('systems_thinking', 15, 'Large architect-level system');
  }

  return deltas;
}

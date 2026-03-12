export interface PlayerProgress {
  tasksTotal: number;
  tasksDone: number;
  testsPassing: number;
  buildPhase: 'lobby' | 'planning' | 'executing' | 'testing' | 'deploying' | 'done';
  buildTimeMs: number;
  buildStartedAt?: number;
}

export interface Player {
  peerId: string;
  displayName: string;
  avatar: string; // emoji
  isHost: boolean;
  isReady: boolean;
  progress: PlayerProgress;
  connected: boolean;
  joinedAt: number;
}

export type RoomState = 'lobby' | 'competing' | 'results';
export type CompetitionMode = 'race' | 'challenge' | 'collaborative';
export type DifficultyLevel = 'explorer' | 'builder' | 'architect';

export interface Challenge {
  id: string;
  name: string;
  description: string;
  nuggetSpec: Record<string, unknown>; // Minimal NuggetSpec
  timeLimit?: number; // minutes, 0 = unlimited
}

export interface RoomSettings {
  mode: CompetitionMode;
  timeLimit: number; // minutes, 0 = unlimited
  difficulty: DifficultyLevel;
  accessibilitySync: boolean;
  challengeId?: string;
}

export interface Room {
  code: string;
  hostPeerId: string;
  players: Map<string, Player>;
  state: RoomState;
  challenge: Challenge | null;
  settings: RoomSettings;
  createdAt: number;
  startedAt?: number;
  maxPlayers: number;
}

export interface CompetitionResult {
  rank: number;
  peerId: string;
  displayName: string;
  avatar: string;
  buildTimeMs: number;
  tasksCompleted: number;
  testsPassing: number;
  isWinner: boolean;
}

export type SignalingMessage =
  | { type: 'signal'; to: string; data: unknown }
  | { type: 'ready'; ready: boolean }
  | { type: 'progress'; progress: PlayerProgress }
  | { type: 'chat'; message: string };

export type ServerSignalingMessage =
  | { type: 'player_joined'; player: Player }
  | { type: 'player_left'; peerId: string }
  | { type: 'signal'; from: string; data: unknown }
  | { type: 'competition_start'; challenge: Challenge }
  | { type: 'progress_update'; peerId: string; progress: PlayerProgress }
  | { type: 'competition_end'; results: CompetitionResult[] }
  | { type: 'chat'; from: string; displayName: string; message: string }
  | { type: 'error'; message: string };

import type { Room, Player, PlayerProgress, RoomSettings, Challenge, CompetitionResult } from './roomTypes.js';

const DEFAULT_ROOM_SETTINGS: RoomSettings = {
  mode: 'race',
  timeLimit: 0,
  difficulty: 'explorer',
  accessibilitySync: false,
};

// In-memory rooms keyed by 4-digit code
const rooms = new Map<string, Room>();

// Cleanup rooms older than 2 hours
const ROOM_EXPIRY_MS = 2 * 60 * 60 * 1000;

setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (now - room.createdAt > ROOM_EXPIRY_MS) {
      rooms.delete(code);
    }
  }
}, 60_000);

const PLAYER_AVATARS = ['🎮', '🎯', '⚡', '🌟', '💫', '🚀'];

function generateRoomCode(): string {
  let code: string;
  do {
    code = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
  } while (rooms.has(code));
  return code;
}

export const roomManager = {
  createRoom(hostPeerId: string, hostName: string): string {
    const code = generateRoomCode();

    const hostPlayer: Player = {
      peerId: hostPeerId,
      displayName: hostName || 'Host',
      avatar: '👑',
      isHost: true,
      isReady: false,
      progress: {
        tasksTotal: 0,
        tasksDone: 0,
        testsPassing: 0,
        buildPhase: 'lobby',
        buildTimeMs: 0,
      },
      connected: true,
      joinedAt: Date.now(),
    };

    rooms.set(code, {
      code,
      hostPeerId,
      players: new Map([[hostPeerId, hostPlayer]]),
      state: 'lobby',
      challenge: null,
      settings: { ...DEFAULT_ROOM_SETTINGS },
      createdAt: Date.now(),
      maxPlayers: 6,
    });

    return code;
  },

  getRoom(code: string): Room | undefined {
    return rooms.get(code);
  },

  joinRoom(code: string, peerId: string, displayName: string): Room | null {
    const room = rooms.get(code);
    if (!room || room.players.size >= room.maxPlayers) return null;

    const avatarIndex = room.players.size % PLAYER_AVATARS.length;
    const player: Player = {
      peerId,
      displayName: displayName || `Player${room.players.size + 1}`,
      avatar: PLAYER_AVATARS[avatarIndex] ?? '🎮',
      isHost: false,
      isReady: false,
      progress: {
        tasksTotal: 0,
        tasksDone: 0,
        testsPassing: 0,
        buildPhase: 'lobby',
        buildTimeMs: 0,
      },
      connected: true,
      joinedAt: Date.now(),
    };

    room.players.set(peerId, player);
    return room;
  },

  leaveRoom(code: string, peerId: string): void {
    const room = rooms.get(code);
    if (!room) return;

    room.players.delete(peerId);

    if (room.players.size === 0) {
      rooms.delete(code);
      return;
    }

    // Transfer host if host left
    if (room.hostPeerId === peerId) {
      const nextPlayer = room.players.values().next().value as Player | undefined;
      if (nextPlayer) {
        room.hostPeerId = nextPlayer.peerId;
        nextPlayer.isHost = true;
      }
    }
  },

  setPlayerReady(code: string, peerId: string, ready: boolean): boolean {
    const room = rooms.get(code);
    if (!room) return false;
    const player = room.players.get(peerId);
    if (!player) return false;
    player.isReady = ready;
    return true;
  },

  updateProgress(code: string, peerId: string, progress: PlayerProgress): boolean {
    const room = rooms.get(code);
    if (!room) return false;
    const player = room.players.get(peerId);
    if (!player) return false;

    // Calculate build time if player just finished
    if (progress.buildPhase === 'done' && player.progress.buildPhase !== 'done' && room.startedAt) {
      progress.buildTimeMs = Date.now() - room.startedAt;
    }

    player.progress = progress;
    return true;
  },

  startCompetition(code: string, hostPeerId: string, challenge: Challenge): boolean {
    const room = rooms.get(code);
    if (!room || room.hostPeerId !== hostPeerId) return false;

    room.state = 'competing';
    room.challenge = challenge;
    room.startedAt = Date.now();

    // Reset all player progress
    for (const player of room.players.values()) {
      player.progress = {
        tasksTotal: 0, // Will be populated as build runs
        tasksDone: 0,
        testsPassing: 0,
        buildPhase: 'planning',
        buildTimeMs: 0,
        buildStartedAt: Date.now(),
      };
      player.isReady = false;
    }

    return true;
  },

  endCompetition(code: string): CompetitionResult[] | null {
    const room = rooms.get(code);
    if (!room) return null;

    room.state = 'results';

    const results = Array.from(room.players.values())
      .sort((a, b) => {
        // Done beats not-done
        if (a.progress.buildPhase === 'done' && b.progress.buildPhase !== 'done') return -1;
        if (a.progress.buildPhase !== 'done' && b.progress.buildPhase === 'done') return 1;
        // More tasks done wins
        if (a.progress.tasksDone !== b.progress.tasksDone) return b.progress.tasksDone - a.progress.tasksDone;
        // More tests passing wins
        if (a.progress.testsPassing !== b.progress.testsPassing) return b.progress.testsPassing - a.progress.testsPassing;
        // Faster build time wins
        return a.progress.buildTimeMs - b.progress.buildTimeMs;
      })
      .map((player, index): CompetitionResult => ({
        rank: index + 1,
        peerId: player.peerId,
        displayName: player.displayName,
        avatar: player.avatar,
        buildTimeMs: player.progress.buildTimeMs,
        tasksCompleted: player.progress.tasksDone,
        testsPassing: player.progress.testsPassing,
        isWinner: index === 0,
      }));

    return results;
  },

  updateSettings(code: string, hostPeerId: string, settings: Partial<RoomSettings>): boolean {
    const room = rooms.get(code);
    if (!room || room.hostPeerId !== hostPeerId) return false;
    Object.assign(room.settings, settings);
    return true;
  },

  disconnectPlayer(code: string, peerId: string): void {
    const room = rooms.get(code);
    const player = room?.players.get(peerId);
    if (player) player.connected = false;
  },

  reconnectPlayer(code: string, peerId: string): boolean {
    const room = rooms.get(code);
    const player = room?.players.get(peerId);
    if (!player) return false;
    player.connected = true;
    return true;
  },

  /** Testing only */
  clearAll(): void {
    rooms.clear();
  },
};

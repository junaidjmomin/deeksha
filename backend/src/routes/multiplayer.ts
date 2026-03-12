import { Router } from 'express';
import { roomManager } from '../services/multiplayer/roomManager.js';
import type { Challenge } from '../services/multiplayer/roomTypes.js';

const router = Router();

function serializePlayers(room: ReturnType<typeof roomManager.getRoom>) {
  if (!room) return [];
  return Array.from(room.players.values()).map(p => ({
    peerId: p.peerId,
    displayName: p.displayName,
    avatar: p.avatar,
    isHost: p.isHost,
    isReady: p.isReady,
    progress: p.progress,
    connected: p.connected,
  }));
}

/**
 * POST /api/rooms
 * Create a new room
 */
router.post('/', (req, res) => {
  const { peerId, displayName } = req.body as { peerId?: string; displayName?: string };

  if (!peerId) {
    res.status(400).json({ error: 'peerId required' });
    return;
  }

  const code = roomManager.createRoom(peerId, displayName ?? 'Host');
  const room = roomManager.getRoom(code);

  res.json({
    code,
    room: {
      code: room?.code,
      hostPeerId: room?.hostPeerId,
      state: room?.state,
      players: serializePlayers(room),
      settings: room?.settings,
    },
  });
});

/**
 * POST /api/rooms/:code/join
 * Join an existing room
 */
router.post('/:code/join', (req, res) => {
  const { code } = req.params;
  const { peerId, displayName } = req.body as { peerId?: string; displayName?: string };

  if (!peerId) {
    res.status(400).json({ error: 'peerId required' });
    return;
  }

  const room = roomManager.joinRoom(code, peerId, displayName ?? 'Player');
  if (!room) {
    res.status(404).json({ error: 'Room not found or full' });
    return;
  }

  res.json({
    code: room.code,
    players: serializePlayers(room),
  });
});

/**
 * GET /api/rooms/:code
 * Get room info
 */
router.get('/:code', (req, res) => {
  const { code } = req.params;
  const room = roomManager.getRoom(code);

  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  res.json({
    code: room.code,
    hostPeerId: room.hostPeerId,
    state: room.state,
    players: serializePlayers(room),
    challenge: room.challenge,
    settings: room.settings,
    createdAt: room.createdAt,
    startedAt: room.startedAt,
  });
});

/**
 * POST /api/rooms/:code/leave
 * Leave room
 */
router.post('/:code/leave', (req, res) => {
  const { code } = req.params;
  const { peerId } = req.body as { peerId?: string };

  if (!peerId) {
    res.status(400).json({ error: 'peerId required' });
    return;
  }

  roomManager.leaveRoom(code, peerId);
  res.json({ ok: true });
});

/**
 * POST /api/rooms/:code/start
 * Start competition (host only)
 */
router.post('/:code/start', (req, res) => {
  const { code } = req.params;
  const { hostPeerId, challenge } = req.body as { hostPeerId?: string; challenge?: Challenge };

  if (!hostPeerId || !challenge) {
    res.status(400).json({ error: 'hostPeerId and challenge required' });
    return;
  }

  const success = roomManager.startCompetition(code, hostPeerId, challenge);
  if (!success) {
    res.status(403).json({ error: 'Only host can start competition' });
    return;
  }

  res.json({ ok: true });
});

/**
 * POST /api/rooms/:code/ready
 * Set player ready status
 */
router.post('/:code/ready', (req, res) => {
  const { code } = req.params;
  const { peerId, ready } = req.body as { peerId?: string; ready?: boolean };

  if (!peerId) {
    res.status(400).json({ error: 'peerId required' });
    return;
  }

  const success = roomManager.setPlayerReady(code, peerId, ready ?? false);
  if (!success) {
    res.status(404).json({ error: 'Player or room not found' });
    return;
  }

  res.json({ ok: true });
});

/**
 * POST /api/rooms/:code/progress
 * Update player progress (also broadcast to signaling WS clients)
 */
router.post('/:code/progress', (req, res) => {
  const { code } = req.params;
  const { peerId, progress } = req.body as { peerId?: string; progress?: unknown };

  if (!peerId || !progress) {
    res.status(400).json({ error: 'peerId and progress required' });
    return;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const success = roomManager.updateProgress(code, peerId, progress as any);
  if (!success) {
    res.status(404).json({ error: 'Player or room not found' });
    return;
  }

  res.json({ ok: true });
});

/**
 * POST /api/rooms/:code/end
 * End competition and get results
 */
router.post('/:code/end', (req, res) => {
  const { code } = req.params;
  const results = roomManager.endCompetition(code);

  if (!results) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  res.json({ results });
});

/**
 * GET /api/rooms/:code/results
 * Get competition results (room must be in results state)
 */
router.get('/:code/results', (req, res) => {
  const { code } = req.params;
  const room = roomManager.getRoom(code);

  if (!room) {
    res.status(404).json({ error: 'Room not found' });
    return;
  }

  if (room.state !== 'results') {
    res.status(400).json({ error: 'Competition not finished' });
    return;
  }

  const results = roomManager.endCompetition(code);
  res.json({ results });
});

export default router;

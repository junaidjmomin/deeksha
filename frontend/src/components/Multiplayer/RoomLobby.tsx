import { useState } from 'react';
import type { Player } from '../../types';
import { RoomCodeInput } from './RoomCodeInput';
import { PlayerList } from './PlayerList';

type Phase = 'start' | 'create' | 'join' | 'lobby';

interface RoomLobbyProps {
  roomCode?: string;
  players?: Player[];
  currentPeerId?: string;
  onCreateRoom: (displayName: string) => Promise<string>;
  onJoinRoom: (code: string, displayName: string) => Promise<void>;
  isLoading?: boolean;
}

export function RoomLobby({
  roomCode,
  players = [],
  currentPeerId,
  onCreateRoom,
  onJoinRoom,
  isLoading = false,
}: RoomLobbyProps) {
  const [displayName, setDisplayName] = useState('');
  const [phase, setPhase] = useState<Phase>('start');

  const handleCreate = async () => {
    if (!displayName.trim()) return;
    try {
      await onCreateRoom(displayName.trim());
      setPhase('lobby');
    } catch {
      // Error handling by parent
    }
  };

  const handleJoin = async (code: string) => {
    if (!displayName.trim()) return;
    try {
      await onJoinRoom(code, displayName.trim());
      setPhase('lobby');
    } catch {
      // Error handled by parent
    }
  };

  // Lobby view — room exists, show code + players
  if (phase === 'lobby' && roomCode) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-b from-atelier-base to-atelier-deep">
        <div className="rounded-2xl shadow-xl p-8 max-w-md w-full glass-elevated">
          <h2 className="text-3xl font-display font-bold mb-6 gradient-text-warm text-center">🎮 Multiplayer Race</h2>

          {/* Room code display */}
          <div className="flex flex-col items-center mb-6">
            <div className="bg-accent-sky/10 border-2 border-accent-sky rounded-xl px-6 py-3 mb-2">
              <p className="text-xs text-atelier-text-muted text-center mb-1">Room Code</p>
              <p className="text-4xl font-mono font-bold text-accent-sky tracking-[0.3em]">{roomCode}</p>
            </div>
            <p className="text-xs text-atelier-text-muted">Share this code with friends!</p>
          </div>

          {/* Player list */}
          <div className="mb-6">
            <p className="text-sm font-semibold text-atelier-text mb-3">Players ({players.length}/6)</p>
            <PlayerList players={players} currentPeerId={currentPeerId} />
          </div>

          <div className="pt-4 border-t border-atelier-hover text-center">
            <p className="text-xs text-atelier-text-muted animate-pulse">Waiting for players to join...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center p-8 bg-gradient-to-b from-atelier-base to-atelier-deep">
      <div className="rounded-2xl shadow-xl p-8 max-w-md w-full glass-elevated">
        <h2 className="text-3xl font-display font-bold mb-8 gradient-text-warm text-center">🎮 Multiplayer</h2>

        {/* Name input — always shown on start screen */}
        {phase === 'start' && (
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Your name..."
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && displayName.trim() && setPhase('create')}
              maxLength={20}
              className="w-full px-4 py-3 rounded-xl border-2 border-atelier-hover bg-atelier-elevated text-atelier-text placeholder-atelier-text-muted focus:outline-none focus:border-accent-sky text-lg"
              autoFocus
              disabled={isLoading}
            />

            <button
              onClick={() => setPhase('create')}
              disabled={!displayName.trim() || isLoading}
              className="w-full px-6 py-3 rounded-xl font-semibold bg-accent-mint text-white hover:bg-accent-mint/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-lg"
            >
              + Create Room
            </button>

            <button
              onClick={() => setPhase('join')}
              disabled={!displayName.trim() || isLoading}
              className="w-full px-6 py-3 rounded-xl font-semibold border-2 border-accent-sky text-accent-sky hover:bg-accent-sky/10 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-lg"
            >
              📋 Join with Code
            </button>
          </div>
        )}

        {phase === 'create' && (
          <div className="space-y-4">
            <p className="text-sm text-atelier-text-secondary text-center">
              Creating a room for <strong>{displayName}</strong>
            </p>
            <button
              onClick={handleCreate}
              disabled={isLoading}
              className="w-full px-6 py-3 rounded-xl font-semibold bg-accent-mint text-white hover:bg-accent-mint/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Creating...' : '🚀 Create My Room'}
            </button>
            <button
              onClick={() => setPhase('start')}
              disabled={isLoading}
              className="w-full px-4 py-2 text-sm text-atelier-text-secondary hover:text-atelier-text transition-colors"
            >
              ← Back
            </button>
          </div>
        )}

        {phase === 'join' && (
          <div className="space-y-4">
            <p className="text-sm text-atelier-text-secondary text-center">
              Joining as <strong>{displayName}</strong>
            </p>
            <RoomCodeInput onSubmit={handleJoin} disabled={isLoading} />
            <button
              onClick={() => setPhase('start')}
              disabled={isLoading}
              className="w-full px-4 py-2 text-sm text-atelier-text-secondary hover:text-atelier-text transition-colors"
            >
              ← Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

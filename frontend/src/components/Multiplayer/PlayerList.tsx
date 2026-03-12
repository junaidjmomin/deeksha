import type { Player } from '../../types';

interface PlayerListProps {
  players: Player[];
  currentPeerId?: string;
}

export function PlayerList({ players, currentPeerId }: PlayerListProps) {
  if (players.length === 0) {
    return (
      <p className="text-sm text-atelier-text-muted text-center py-4">
        No players yet...
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {players.map((player) => {
        const isMe = player.peerId === currentPeerId;
        return (
          <div
            key={player.peerId}
            className={`p-3 rounded-lg border-2 transition-all animate-float-in ${
              isMe
                ? 'border-accent-gold/60 bg-accent-gold/10'
                : 'border-atelier-hover bg-atelier-elevated'
            }`}
          >
            <div className="flex items-center gap-3 justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl leading-none">{player.avatar}</span>
                <div>
                  <p className="font-semibold text-sm text-atelier-text leading-none">
                    {player.displayName}
                    {isMe && <span className="ml-2 text-xs text-accent-gold">you</span>}
                    {player.isHost && <span className="ml-1 text-xs text-accent-coral">👑 host</span>}
                  </p>
                  <p className="text-xs text-atelier-text-muted mt-0.5">
                    {player.connected ? '🟢 Connected' : '🔴 Offline'}
                  </p>
                </div>
              </div>
              {player.isReady && (
                <span className="text-xl leading-none" title="Ready">✅</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

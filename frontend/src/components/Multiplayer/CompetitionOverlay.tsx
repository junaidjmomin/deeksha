import type { Player } from '../../types';

interface CompetitionOverlayProps {
  players: Player[];
  currentPeerId?: string;
  timeElapsed?: number;
  onCollapse?: () => void;
}

export function CompetitionOverlay({
  players,
  currentPeerId,
  timeElapsed = 0,
  onCollapse,
}: CompetitionOverlayProps) {
  const formatTime = (ms: number) => {
    const secs = Math.floor(ms / 1000);
    const mins = Math.floor(secs / 60);
    return `${mins}:${(secs % 60).toString().padStart(2, '0')}`;
  };

  // Sort: done first → more tasks → more tests passing
  const sorted = [...players].sort((a, b) => {
    const aDone = a.progress.buildPhase === 'done';
    const bDone = b.progress.buildPhase === 'done';
    if (aDone && !bDone) return -1;
    if (!aDone && bDone) return 1;
    if (a.progress.tasksDone !== b.progress.tasksDone) return b.progress.tasksDone - a.progress.tasksDone;
    return b.progress.testsPassing - a.progress.testsPassing;
  });

  return (
    <div className="fixed right-4 top-20 w-72 max-h-[80vh] rounded-xl shadow-2xl glass-elevated p-4 z-30 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 pb-3 border-b border-atelier-hover flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xl">🏁</span>
          <h3 className="font-semibold text-sm text-atelier-text">Race</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-atelier-text-secondary">{formatTime(timeElapsed)}</span>
          {onCollapse && (
            <button
              onClick={onCollapse}
              className="text-atelier-text-muted hover:text-atelier-text text-xs cursor-pointer"
              aria-label="Collapse leaderboard"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Leaderboard — scrollable */}
      <div className="overflow-y-auto space-y-2 flex-1">
        {sorted.map((player, idx) => {
          const pct = Math.round(
            (player.progress.tasksDone / Math.max(player.progress.tasksTotal, 1)) * 100
          );
          const isMe = player.peerId === currentPeerId;
          const isDone = player.progress.buildPhase === 'done';
          const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : null;

          return (
            <div
              key={player.peerId}
              className={`p-2.5 rounded-lg border transition-all duration-200 ${
                isMe
                  ? 'bg-accent-gold/15 border-accent-gold/50'
                  : isDone
                  ? 'bg-accent-mint/10 border-accent-mint/30'
                  : 'bg-atelier-elevated border-atelier-hover'
              }`}
            >
              {/* Name row */}
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="text-base leading-none">{medal ?? `${idx + 1}.`}</span>
                <span className="text-sm font-semibold text-atelier-text flex-1 truncate">
                  {player.avatar} {player.displayName}
                  {isMe && <span className="ml-1 text-xs text-accent-gold">you</span>}
                </span>
                {isDone && (
                  <span className="text-xs text-accent-mint font-bold shrink-0">✓ Done</span>
                )}
              </div>

              {/* Progress bar */}
              <div className="h-2 bg-atelier-hover rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${
                    isDone ? 'bg-accent-mint' : isMe ? 'bg-accent-gold' : 'bg-accent-sky'
                  }`}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>

              {/* Stats */}
              <div className="mt-1 text-xs text-atelier-text-muted flex justify-between">
                <span>{player.progress.tasksDone}/{player.progress.tasksTotal} tasks</span>
                <span>{player.progress.testsPassing} tests ✓</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

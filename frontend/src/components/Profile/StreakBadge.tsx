/** Activity streak display — fire emoji + current/longest streak. */

interface Props {
  currentStreak: number;
  longestStreak: number;
  lastActiveAt: string | null;
}

export default function StreakBadge({ currentStreak, longestStreak, lastActiveAt }: Props) {
  const flames = currentStreak >= 7 ? '🔥🔥🔥' : currentStreak >= 3 ? '🔥🔥' : '🔥';

  return (
    <div className="flex items-center gap-4 bg-atelier-surface rounded-xl px-4 py-3">
      <span className="text-3xl">{flames}</span>
      <div>
        <p className="text-2xl font-bold text-atelier-text leading-none">{currentStreak}</p>
        <p className="text-xs text-atelier-subtle">day streak</p>
      </div>
      <div className="ml-auto text-right">
        <p className="text-sm font-semibold text-atelier-gold">{longestStreak}</p>
        <p className="text-xs text-atelier-subtle">best</p>
      </div>
    </div>
  );
}

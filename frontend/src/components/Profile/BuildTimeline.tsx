/** BuildTimeline — recent builds list with health grade + task count. */

interface Build {
  id: string;
  goal: string | null;
  systemLevel: string;
  state: string;
  startedAt: string;
  healthScore: number | null;
  healthGrade: string | null;
  tasksTotal: number;
  tasksCompleted: number;
  testsTotal: number;
  testsPassing: number;
}

interface Props {
  builds: Build[];
}

const GRADE_COLORS: Record<string, string> = {
  A: 'text-atelier-pine bg-atelier-pine/15',
  B: 'text-atelier-foam bg-atelier-foam/15',
  C: 'text-atelier-gold bg-atelier-gold/15',
  D: 'text-atelier-rose bg-atelier-rose/15',
  F: 'text-atelier-love bg-atelier-love/15',
};

const LEVEL_EMOJI: Record<string, string> = {
  explorer: '🔭',
  builder: '⚒️',
  architect: '🏛️',
};

function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function BuildTimeline({ builds }: Props) {
  if (builds.length === 0) {
    return (
      <div className="text-center py-8 text-atelier-subtle text-sm">
        No builds yet — start your first project!
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {builds.map((b) => (
        <div key={b.id} className="flex items-center gap-3 bg-atelier-surface rounded-lg px-3 py-2.5">
          <span className="text-lg">{LEVEL_EMOJI[b.systemLevel] ?? '🎮'}</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-atelier-text truncate">
              {b.goal ?? 'Untitled build'}
            </p>
            <p className="text-xs text-atelier-subtle">
              {b.tasksCompleted}/{b.tasksTotal} tasks · {b.testsPassing}/{b.testsTotal} tests · {timeAgo(b.startedAt)}
            </p>
          </div>
          {b.healthGrade && (
            <span className={`text-xs font-bold px-2 py-0.5 rounded ${GRADE_COLORS[b.healthGrade] ?? ''}`}>
              {b.healthGrade}
            </span>
          )}
          {b.state === 'error' && (
            <span className="text-xs text-atelier-love">✗</span>
          )}
        </div>
      ))}
    </div>
  );
}

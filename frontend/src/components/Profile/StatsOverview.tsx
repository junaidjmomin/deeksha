/** StatsOverview — key numeric stats at a glance. */

interface Stats {
  totalBuilds: number;
  totalTasksCompleted: number;
  totalTestsPassing: number;
  avgHealthScore: number | null;
  conceptsLearned: number;
  racesPlayed: number;
}

interface Props {
  stats: Stats;
}

function StatTile({ emoji, value, label }: { emoji: string; value: string | number; label: string }) {
  return (
    <div className="bg-atelier-surface rounded-xl p-3 text-center">
      <p className="text-xl">{emoji}</p>
      <p className="text-xl font-bold text-atelier-text mt-1">{value}</p>
      <p className="text-xs text-atelier-subtle">{label}</p>
    </div>
  );
}

export default function StatsOverview({ stats }: Props) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <StatTile emoji="🚀" value={stats.totalBuilds} label="Builds" />
      <StatTile emoji="✅" value={stats.totalTasksCompleted} label="Tasks Done" />
      <StatTile emoji="🧪" value={stats.totalTestsPassing} label="Tests Passed" />
      <StatTile emoji="💡" value={stats.conceptsLearned} label="Concepts" />
      <StatTile emoji="🏁" value={stats.racesPlayed} label="Races" />
      <StatTile
        emoji="❤️"
        value={stats.avgHealthScore !== null ? `${stats.avgHealthScore}` : '—'}
        label="Avg Health"
      />
    </div>
  );
}

/**
 * LevelProgressBar — shows progress toward the next system level.
 * Explorer → Builder → Architect
 */

interface Criterion {
  label: string;
  met: boolean;
  current: number;
  required: number;
}

interface Props {
  currentLevel: 'explorer' | 'builder' | 'architect';
  progress: {
    criteria: Criterion[];
    metCount: number;
    requiredCount: number;
    canAdvance: boolean;
  } | null;
}

const LEVEL_META = {
  explorer: { emoji: '🔭', label: 'Explorer', next: 'Builder', color: 'bg-atelier-pine' },
  builder: { emoji: '⚒️', label: 'Builder', next: 'Architect', color: 'bg-atelier-gold' },
  architect: { emoji: '🏛️', label: 'Architect', next: null, color: 'bg-atelier-iris' },
};

export default function LevelProgressBar({ currentLevel, progress }: Props) {
  const meta = LEVEL_META[currentLevel];
  const pct = progress
    ? Math.round((progress.metCount / Math.max(progress.requiredCount, 1)) * 100)
    : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-2xl">{meta.emoji}</span>
        <div>
          <p className="font-bold text-atelier-text">{meta.label}</p>
          {meta.next && (
            <p className="text-xs text-atelier-subtle">
              {progress?.canAdvance
                ? `Ready to become a ${meta.next}!`
                : `${progress?.metCount ?? 0}/${progress?.requiredCount ?? '?'} criteria met for ${meta.next}`}
            </p>
          )}
        </div>
      </div>

      {meta.next && progress && (
        <>
          {/* Overall progress bar */}
          <div className="h-2 bg-atelier-overlay rounded-full overflow-hidden">
            <div
              className={`h-full ${meta.color} rounded-full transition-all duration-500`}
              style={{ width: `${pct}%` }}
            />
          </div>

          {/* Individual criteria */}
          <div className="space-y-1.5">
            {progress.criteria.map((c, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span className={c.met ? 'text-atelier-pine' : 'text-atelier-muted'}>
                  {c.met ? '✓' : '○'}
                </span>
                <span className={c.met ? 'text-atelier-text' : 'text-atelier-subtle'}>
                  {c.label}
                </span>
                {!c.met && c.required > 1 && (
                  <span className="ml-auto text-atelier-muted">{c.current}/{c.required}</span>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {currentLevel === 'architect' && (
        <p className="text-sm text-atelier-iris font-medium">Max level reached! You are an Architect.</p>
      )}
    </div>
  );
}

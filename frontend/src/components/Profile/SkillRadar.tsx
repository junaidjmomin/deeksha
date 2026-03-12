/**
 * SkillRadar — SVG spider/radar chart for 9 skill dimensions.
 * No external charting library. Pure SVG math.
 */

interface SkillData {
  skill: string;
  score: number;
  level: number;
}

interface Props {
  skills: SkillData[];
  size?: number;
}

const SKILL_LABELS: Record<string, string> = {
  decomposition: 'Break It Down',
  testing: 'Testing',
  debugging: 'Debugging',
  architecture: 'Architecture',
  deployment: 'Deployment',
  planning: 'Planning',
  collaboration: 'Teamwork',
  iteration: 'Iteration',
  systems_thinking: 'Systems',
};

const ALL_SKILLS = [
  'decomposition', 'testing', 'debugging', 'architecture', 'deployment',
  'planning', 'collaboration', 'iteration', 'systems_thinking',
];

const MAX_SCORE = 200; // L5 threshold

function polarToXY(angleDeg: number, radius: number, cx: number, cy: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

export default function SkillRadar({ skills, size = 260 }: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.38;
  const n = ALL_SKILLS.length;
  const angleStep = 360 / n;

  const scoreMap: Record<string, number> = {};
  for (const s of skills) scoreMap[s.skill] = s.score;

  // Grid rings at 25%, 50%, 75%, 100%
  const rings = [0.25, 0.5, 0.75, 1.0];

  const gridRings = rings.map((frac) => {
    const r = maxR * frac;
    const pts = ALL_SKILLS.map((_, i) => {
      const { x, y } = polarToXY(i * angleStep, r, cx, cy);
      return `${x},${y}`;
    });
    return pts.join(' ');
  });

  // Axis lines
  const axes = ALL_SKILLS.map((_, i) => {
    const outer = polarToXY(i * angleStep, maxR, cx, cy);
    return { x1: cx, y1: cy, x2: outer.x, y2: outer.y };
  });

  // Data polygon
  const dataPoints = ALL_SKILLS.map((skill, i) => {
    const score = scoreMap[skill] ?? 0;
    const frac = Math.min(score / MAX_SCORE, 1);
    return polarToXY(i * angleStep, maxR * frac, cx, cy);
  });
  const dataPath = dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + ' Z';

  // Labels
  const labelPts = ALL_SKILLS.map((skill, i) => {
    const pt = polarToXY(i * angleStep, maxR + 18, cx, cy);
    return { ...pt, label: SKILL_LABELS[skill] ?? skill };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
      {/* Grid rings */}
      {gridRings.map((pts, i) => (
        <polygon key={i} points={pts} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={1} />
      ))}

      {/* Axis lines */}
      {axes.map((a, i) => (
        <line key={i} x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke="currentColor" strokeOpacity={0.15} strokeWidth={1} />
      ))}

      {/* Data polygon */}
      <path d={dataPath} fill="#a78bfa" fillOpacity={0.25} stroke="#a78bfa" strokeWidth={2} strokeLinejoin="round" />

      {/* Data dots */}
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={3.5} fill="#a78bfa" />
      ))}

      {/* Labels */}
      {labelPts.map((p, i) => (
        <text
          key={i}
          x={p.x}
          y={p.y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={9}
          fill="currentColor"
          opacity={0.7}
        >
          {p.label}
        </text>
      ))}
    </svg>
  );
}

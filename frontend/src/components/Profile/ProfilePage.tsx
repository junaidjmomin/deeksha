/**
 * ProfilePage — full profile view with skill radar, build timeline,
 * level progress, concepts grid, and stats.
 * Shown when the user clicks the profile tab (authenticated only).
 */

import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { authFetch } from '../../lib/apiClient';
import SkillRadar from './SkillRadar';
import LevelProgressBar from './LevelProgressBar';
import StreakBadge from './StreakBadge';
import StatsOverview from './StatsOverview';
import BuildTimeline from './BuildTimeline';
import ConceptsGrid from './ConceptsGrid';
import LoginModal from './LoginModal';

type Section = 'overview' | 'builds' | 'concepts';

export default function ProfilePage() {
  const { user, isLoading: authLoading, signOut } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const [activeSection, setActiveSection] = useState<Section>('overview');

  // Fetched data
  const [skills, setSkills] = useState<any[]>([]);
  const [builds, setBuilds] = useState<any[]>([]);
  const [concepts, setConcepts] = useState<any[]>([]);
  const [progression, setProgression] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [streak, setStreak] = useState<any>(null);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFetching(true);

    Promise.allSettled([
      authFetch('/api/me/skills').then(r => r.json()),
      authFetch('/api/me/builds?limit=10').then(r => r.json()),
      authFetch('/api/me/concepts').then(r => r.json()),
      authFetch('/api/me/progression').then(r => r.json()),
      authFetch('/api/me/stats').then(r => r.json()),
      authFetch('/api/me/streak').then(r => r.json()),
    ]).then(([s, b, c, p, st, str]) => {
      if (s.status === 'fulfilled') setSkills(s.value);
      if (b.status === 'fulfilled') setBuilds(b.value);
      if (c.status === 'fulfilled') setConcepts(c.value);
      if (p.status === 'fulfilled') setProgression(p.value);
      if (st.status === 'fulfilled') setStats(st.value);
      if (str.status === 'fulfilled') setStreak(str.value);
    }).finally(() => setFetching(false));
  }, [user]);

  if (authLoading) {
    return <div className="flex items-center justify-center h-full text-atelier-subtle">Loading...</div>;
  }

  // Not signed in — show prompt
  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 px-8 text-center">
        <span className="text-5xl">🗺️</span>
        <h2 className="text-xl font-bold text-atelier-text">Track Your Journey</h2>
        <p className="text-sm text-atelier-subtle max-w-xs">
          Sign in to save your builds, watch your skills grow, and compete with friends.
        </p>
        <button
          onClick={() => setShowLogin(true)}
          className="px-6 py-2.5 rounded-xl bg-atelier-iris text-white font-semibold text-sm hover:bg-atelier-iris/90 transition-colors"
        >
          Sign In / Create Account
        </button>
        {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
      </div>
    );
  }

  const currentLevel = progression?.currentLevel ?? 'explorer';
  const levelEmoji = { explorer: '🔭', builder: '⚒️', architect: '🏛️' }[currentLevel as string] ?? '🎮';

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-atelier-highlight-low shrink-0">
        <div className="w-10 h-10 rounded-full bg-atelier-iris/20 flex items-center justify-center text-xl">
          {levelEmoji}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-atelier-text leading-none truncate">{user.email}</p>
          <p className="text-xs text-atelier-subtle capitalize mt-0.5">{currentLevel}</p>
        </div>
        <button onClick={signOut} className="text-xs text-atelier-subtle hover:text-atelier-text">
          Sign out
        </button>
      </div>

      {/* Section tabs */}
      <div className="flex gap-0 border-b border-atelier-highlight-low shrink-0">
        {(['overview', 'builds', 'concepts'] as Section[]).map((s) => (
          <button
            key={s}
            onClick={() => setActiveSection(s)}
            className={`flex-1 py-2 text-xs font-medium capitalize transition-colors ${
              activeSection === s
                ? 'text-atelier-iris border-b-2 border-atelier-iris'
                : 'text-atelier-subtle hover:text-atelier-text'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {fetching ? (
          <p className="text-center text-atelier-subtle text-sm py-8">Loading your data...</p>
        ) : activeSection === 'overview' ? (
          <>
            {/* Streak */}
            {streak && (
              <StreakBadge
                currentStreak={streak.currentStreak ?? 0}
                longestStreak={streak.longestStreak ?? 0}
                lastActiveAt={streak.lastActiveAt ?? null}
              />
            )}

            {/* Skill radar */}
            <div className="bg-atelier-surface rounded-xl p-4">
              <h3 className="text-sm font-semibold text-atelier-text mb-3">Skill Map</h3>
              <div className="flex justify-center">
                <SkillRadar skills={skills} size={220} />
              </div>
            </div>

            {/* Level progression */}
            <div className="bg-atelier-surface rounded-xl p-4">
              <h3 className="text-sm font-semibold text-atelier-text mb-3">Level Progress</h3>
              <LevelProgressBar
                currentLevel={currentLevel}
                progress={progression?.progress ?? null}
              />
            </div>

            {/* Stats */}
            {stats && (
              <div>
                <h3 className="text-sm font-semibold text-atelier-text mb-2">Stats</h3>
                <StatsOverview stats={stats} />
              </div>
            )}
          </>
        ) : activeSection === 'builds' ? (
          <div>
            <h3 className="text-sm font-semibold text-atelier-text mb-2">Recent Builds</h3>
            <BuildTimeline builds={builds} />
          </div>
        ) : (
          <div>
            <h3 className="text-sm font-semibold text-atelier-text mb-2">
              Concepts Learned ({concepts.length})
            </h3>
            <ConceptsGrid concepts={concepts} />
          </div>
        )}
      </div>
    </div>
  );
}

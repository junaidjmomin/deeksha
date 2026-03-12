/**
 * LoginModal — sign in / sign up via Supabase email auth.
 * Shown as a bottom-sheet overlay from ProfilePage or done modal.
 */

import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

interface Props {
  onClose: () => void;
}

export default function LoginModal({ onClose }: Props) {
  const { signInWithEmail, signUpWithEmail } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const err = mode === 'signin'
        ? await signInWithEmail(email, password)
        : await signUpWithEmail(email, password);
      if (err) {
        setError(err.message);
      } else if (mode === 'signup') {
        setSuccess(true);
      } else {
        onClose();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60" onClick={onClose}>
      <div
        className="w-full max-w-md bg-atelier-base rounded-t-2xl p-6 pb-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="w-10 h-1 bg-atelier-overlay rounded-full mx-auto mb-5" />

        <h2 className="text-xl font-bold text-atelier-text mb-1">
          {mode === 'signin' ? 'Welcome back 👋' : 'Create account ✨'}
        </h2>
        <p className="text-sm text-atelier-subtle mb-5">
          {mode === 'signin'
            ? 'Sign in to track your progress and skills'
            : 'Save your builds and watch your skills grow'}
        </p>

        {success ? (
          <div className="text-center py-4">
            <p className="text-2xl mb-2">📬</p>
            <p className="text-atelier-text font-medium">Check your email!</p>
            <p className="text-sm text-atelier-subtle mt-1">We sent you a confirmation link.</p>
            <button className="mt-4 text-sm text-atelier-iris underline" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-lg bg-atelier-surface border border-atelier-highlight-low text-atelier-text placeholder:text-atelier-muted text-sm focus:outline-none focus:border-atelier-iris"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-4 py-2.5 rounded-lg bg-atelier-surface border border-atelier-highlight-low text-atelier-text placeholder:text-atelier-muted text-sm focus:outline-none focus:border-atelier-iris"
            />
            {error && (
              <p className="text-xs text-atelier-love bg-atelier-love/10 rounded px-3 py-2">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-atelier-iris text-white font-semibold text-sm hover:bg-atelier-iris/90 disabled:opacity-50 transition-colors"
            >
              {loading ? '...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
            </button>
            <p className="text-center text-xs text-atelier-subtle">
              {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                className="text-atelier-iris underline"
                onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(null); }}
              >
                {mode === 'signin' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

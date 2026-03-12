/**
 * AuthContext — Supabase session management.
 *
 * Provides:
 *  - user: Supabase User | null
 *  - session: Session | null
 *  - isLoading: boolean (true while Supabase resolves initial session)
 *  - signInWithEmail(email, password)
 *  - signUpWithEmail(email, password)
 *  - signOut()
 *  - authToken: string | null — the JWT or legacy UUID token for API calls
 *
 * Anonymous mode: when supabase is null (no env vars), user/session stay null
 * and the existing auth flow (legacy UUID token from useBackendUrl) is unchanged.
 */

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient.js';
import { setAuthToken } from '../lib/apiClient.js';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<AuthError | null>;
  signUpWithEmail: (email: string, password: string) => Promise<AuthError | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    // Load existing session
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      if (data.session?.access_token) setAuthToken(data.session.access_token);
      setIsLoading(false);
    });

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
      // Keep apiClient's authToken in sync with Supabase JWT
      if (newSession?.access_token) setAuthToken(newSession.access_token);
    });

    return () => { subscription.unsubscribe(); };
  }, []);

  const signInWithEmail = async (email: string, password: string): Promise<AuthError | null> => {
    if (!supabase) return null;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error;
  };

  const signUpWithEmail = async (email: string, password: string): Promise<AuthError | null> => {
    if (!supabase) return null;
    const { error } = await supabase.auth.signUp({ email, password });
    return error;
  };

  const signOut = async (): Promise<void> => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, isLoading, signInWithEmail, signUpWithEmail, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

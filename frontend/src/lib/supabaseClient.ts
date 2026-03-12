/**
 * Supabase client singleton for the frontend.
 * Returns null when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set
 * so the app works in anonymous (offline / dev-token) mode unchanged.
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key) : null;

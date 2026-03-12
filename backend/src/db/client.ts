/**
 * Drizzle ORM client singleton.
 * Uses postgres.js as the driver connecting to Supabase Postgres.
 * Lazily initialized — no crash at startup if DATABASE_URL is missing (anonymous mode).
 */

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema.js';

let _db: ReturnType<typeof drizzle> | null = null;

function createClient(): ReturnType<typeof drizzle> | null {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.warn('[db] DATABASE_URL not set — user persistence disabled (anonymous mode)');
    return null;
  }
  try {
    const pg = postgres(url, {
      max: 10,
      idle_timeout: 20,
      connect_timeout: 10,
      ssl: process.env.NODE_ENV === 'production' ? 'require' : false,
    });
    return drizzle(pg, { schema });
  } catch (err) {
    console.error('[db] Failed to create Drizzle client:', err);
    return null;
  }
}

/**
 * Get the Drizzle database client.
 * Returns null if DATABASE_URL is not configured (anonymous mode — all DB operations are no-ops).
 */
export function getDb(): ReturnType<typeof drizzle> | null {
  if (_db === null) {
    _db = createClient();
  }
  return _db;
}

/** True if the DB client is configured and available. */
export function isDbAvailable(): boolean {
  return getDb() !== null;
}

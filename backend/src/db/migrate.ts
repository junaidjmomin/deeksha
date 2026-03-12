/**
 * Standalone migration runner.
 * Run: npx tsx src/db/migrate.ts
 * Applies all pending migrations from the drizzle/ folder.
 */

import 'dotenv/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('DATABASE_URL environment variable is required for migrations');
    process.exit(1);
  }

  const pg = postgres(url, { max: 1 });
  const db = drizzle(pg);

  const migrationsFolder = path.resolve(__dirname, '../../drizzle');
  console.log(`[migrate] Applying migrations from: ${migrationsFolder}`);

  await migrate(db, { migrationsFolder });

  console.log('[migrate] All migrations applied successfully');
  await pg.end();
  process.exit(0);
}

main().catch((err) => {
  console.error('[migrate] Migration failed:', err);
  process.exit(1);
});

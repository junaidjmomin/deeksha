/**
 * Auth middleware — supports three token types in priority order:
 *
 *  1. Supabase JWT  →  Verify with SUPABASE_JWT_SECRET. Attaches req.user = { id, email }.
 *  2. Legacy UUID   →  The existing random UUID token generated at Electron startup.
 *                      Passes through as anonymous (no req.user).
 *  3. 'dev-token'   →  Development fallback. Passes through as anonymous (no req.user).
 *
 * This middleware replaces the inline token check in server.ts for /api routes.
 * Anonymous mode (no DATABASE_URL) works unchanged — req.user just stays undefined.
 */

import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Extend Express Request with optional user field
declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email?: string };
      isAnonymous?: boolean;
    }
  }
}

interface SupabaseJwtPayload {
  sub: string;           // Supabase user UUID
  email?: string;
  role?: string;
  aud?: string;
  iat?: number;
  exp?: number;
}

/**
 * Create the auth middleware with the current legacy token string for backward compat.
 * @param legacyToken - The single UUID token used by Electron (or 'dev-token')
 */
export function createAuthMiddleware(legacyToken: string) {
  return function authMiddleware(req: Request, res: Response, next: NextFunction): void {
    // OPTIONS passthrough (CORS preflight)
    if (req.method === 'OPTIONS') {
      next();
      return;
    }

    const authHeader = req.headers.authorization;
    if (!authHeader) {
      res.status(401).json({ detail: 'Unauthorized' });
      return;
    }

    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    // 1. Try Supabase JWT first (has two dots)
    const jwtSecret = process.env.SUPABASE_JWT_SECRET;
    if (jwtSecret && token.includes('.') && token.split('.').length === 3) {
      try {
        const payload = jwt.verify(token, jwtSecret, {
          algorithms: ['HS256'],
          audience: 'authenticated',
        }) as SupabaseJwtPayload;

        req.user = { id: payload.sub, email: payload.email };
        req.isAnonymous = false;
        next();
        return;
      } catch {
        // Invalid JWT — fall through to legacy token check
      }
    }

    // 2. Legacy token (UUID or dev-token) — anonymous mode
    if (token === legacyToken) {
      req.isAnonymous = true;
      next();
      return;
    }

    // Nothing matched
    res.status(401).json({ detail: 'Unauthorized' });
  };
}

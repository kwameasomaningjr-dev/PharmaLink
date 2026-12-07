import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { AppError, UnauthorizedError, ForbiddenError } from './errors.js';
import { sendError } from './response.js';
import { UserRole } from './types.js';
import { db } from '../database/connection.js';
import { PrivateStorage } from './object-storage.js';

export interface AuthUser {
  id: string;
  email: string | null;
  phone: string | null;
  role: UserRole;
  first_name: string;
  last_name: string | null;
  pharmacy_id?: string;
  pharmacy_role?: 'ADMIN' | 'STAFF';
  token_version?: number;
}

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      user?: AuthUser;
      pharmacyId?: string;
      rawBody?: string;
    }
  }
}

const DEVELOPMENT_JWT_SECRET = 'pharmalink_dev_jwt_secret_key_change_in_production_min_32_chars';

function isWeakJwtSecret(secret?: string): boolean {
  return !secret || secret.length < 32 || secret === DEVELOPMENT_JWT_SECRET;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (process.env.NODE_ENV === 'production' && isWeakJwtSecret(secret)) {
    throw new Error(
      '[Security] Fatal: JWT_SECRET must be set to a unique secret of at least 32 characters in production.'
    );
  }
  return secret || DEVELOPMENT_JWT_SECRET;
}

export function assertSecurityConfiguration(): void {
  const isProd = process.env.NODE_ENV === 'production';
  const secret = process.env.JWT_SECRET?.trim();
  if (isWeakJwtSecret(secret)) {
    if (isProd) {
      throw new Error(
        '[Security] Fatal: JWT_SECRET must be set to a unique secret of at least 32 characters in production.'
      );
    }
  }

  const corsOrigin = process.env.CORS_ORIGIN?.trim();
  if (!corsOrigin || corsOrigin === '*') {
    if (isProd) {
      console.warn('[Security] Warning: CORS_ORIGIN is unset or wildcard (*) in production.');
    }
  }

  if (isProd && !PrivateStorage.isConfigured() && !process.env.UPLOAD_DIR?.trim()) {
    console.warn(
      '[Storage] Warning: OBJECT_STORAGE_* is not configured in production; falling back to local disk uploads.'
    );
  }
}

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  const reqId = (req.headers['x-request-id'] as string) || `req_${uuidv4()}`;
  req.requestId = reqId;
  res.locals.requestId = reqId;
  res.setHeader('x-request-id', reqId);
  next();
}

/**
 * getCorrelationId — returns the request's correlation ID (set by
 * requestIdMiddleware) or an empty string when unavailable.
 * Used to tag audit events and log lines with a traceable identifier.
 */
export function getCorrelationId(req: Request): string {
  return req.requestId || (req.res?.locals?.requestId as string) || '';
}

export function generateToken(user: AuthUser, expiresIn = '7d'): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role,
      first_name: user.first_name,
      last_name: user.last_name,
      pharmacy_id: user.pharmacy_id,
      pharmacy_role: user.pharmacy_role,
      token_version: user.token_version ?? 1,
    },
    getJwtSecret(),
    { expiresIn: expiresIn as any }
  );
}

export async function authenticateJwt(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Missing or invalid Authorization header'));
  }

  const token = authHeader.substring(7);
  try {
    const payload = jwt.verify(token, getJwtSecret()) as any;

    const userRes = await db.query(
      `SELECT status, token_version FROM users WHERE id = $1`,
      [payload.id]
    );

    if (userRes.rowCount === 0) {
      return next(new UnauthorizedError('User account not found.'));
    }

    const dbUser = userRes.rows[0];
    if (dbUser.status !== 'ACTIVE') {
      return next(new UnauthorizedError('Account is not active.'));
    }

    if (payload.token_version !== undefined && payload.token_version !== dbUser.token_version) {
      return next(new UnauthorizedError('Session expired or invalidated. Please log in again.'));
    }

    req.user = {
      id: payload.id,
      email: payload.email,
      phone: payload.phone,
      role: payload.role,
      first_name: payload.first_name,
      last_name: payload.last_name,
      pharmacy_id: payload.pharmacy_id,
      pharmacy_role: payload.pharmacy_role,
      token_version: dbUser.token_version,
    };

    // Re-verify active pharmacy membership in DB for pharmacy personnel to prevent stale JWT claims
    if (req.user.role === 'PHARMACY_ADMIN' || req.user.role === 'PHARMACY_STAFF') {
      const pRes = await db.query(
        `SELECT pu.pharmacy_id, pu.role as pharmacy_staff_role
         FROM pharmacy_users pu
         JOIN pharmacies p ON p.id = pu.pharmacy_id
         WHERE pu.user_id = $1 AND pu.status = 'ACTIVE'
         ORDER BY (pu.pharmacy_id::text = $2::text) DESC
         LIMIT 1`,
        [req.user.id, payload.pharmacy_id || '00000000-0000-0000-0000-000000000000']
      );
      if (pRes.rowCount > 0) {
        req.user.pharmacy_id = pRes.rows[0].pharmacy_id;
        req.user.pharmacy_role = pRes.rows[0].pharmacy_staff_role;
        req.pharmacyId = pRes.rows[0].pharmacy_id;
      } else {
        // Membership revoked or inactive in DB; clear stale token claims
        req.user.pharmacy_id = undefined;
        req.user.pharmacy_role = undefined;
        req.pharmacyId = undefined;
      }
    } else if (req.user.pharmacy_id) {
      req.pharmacyId = req.user.pharmacy_id;
    }

    next();
  } catch (err) {
    if (err instanceof AppError) return next(err);
    return next(new UnauthorizedError('Token is invalid or expired'));
  }
}

export async function optionalAuthenticateJwt(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      const payload = jwt.verify(token, getJwtSecret()) as any;
      req.user = {
        id: payload.id,
        email: payload.email,
        phone: payload.phone,
        role: payload.role,
        first_name: payload.first_name,
        last_name: payload.last_name,
        pharmacy_id: payload.pharmacy_id,
        pharmacy_role: payload.pharmacy_role,
      };
      if (payload.pharmacy_id) {
        req.pharmacyId = payload.pharmacy_id;
      }

      // Validate token version if present
      if (payload.token_version !== undefined) {
        const userRes = await db.query(
          `SELECT token_version FROM users WHERE id = $1`,
          [payload.id]
        );
        if (userRes.rowCount === 0) {
          return next(new UnauthorizedError('User account not found.'));
        }
        const dbUser = userRes.rows[0];
        if (payload.token_version !== dbUser.token_version) {
          return next(new UnauthorizedError('Session expired or invalidated. Please log in again.'));
        }
      }
    } catch {
      // Ignore invalid token for optional auth
    }
  }
  next();
}

export function requireRoles(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError(`Requires one of roles: ${allowedRoles.join(', ')}`));
    }
    next();
  };
}

export async function requirePharmacyStaff(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    return next(new UnauthorizedError());
  }

  if (req.user.role === 'PLATFORM_OPS') {
    const overrideId = (req.headers['x-pharmacy-id'] as string) || (req.body && req.body.pharmacy_id) || req.user.pharmacy_id;
    if (overrideId) {
      const pharmacyExists = await db.query(`SELECT id FROM pharmacies WHERE id = $1`, [overrideId]);
      if (pharmacyExists.rowCount === 0) {
        return next(new ForbiddenError('Unknown pharmacy context.'));
      }
      req.pharmacyId = overrideId;
    }
    return next();
  }

  if (req.user.role !== 'PHARMACY_ADMIN' && req.user.role !== 'PHARMACY_STAFF') {
    return next(new ForbiddenError('Access restricted to verified pharmacy personnel'));
  }

  const user = req.user;
  const candidateId = (req.headers['x-pharmacy-id'] as string) || (req.body && req.body.pharmacy_id);
  const membershipRes = await db.query(
    `SELECT pu.pharmacy_id, pu.role AS pharmacy_staff_role, pu.status AS staff_status
     FROM pharmacy_users pu
     WHERE pu.user_id = $1 AND pu.status = 'ACTIVE'`,
    [user.id]
  );

  if (membershipRes.rowCount === 0) {
    return next(new ForbiddenError('No pharmacy associated with this account'));
  }

  const memberships = membershipRes.rows;
  const selectedMembership = candidateId
    ? memberships.find((row: any) => row.pharmacy_id === candidateId)
    : memberships.find((row: any) => row.pharmacy_id === user.pharmacy_id) || memberships[0];

  if (candidateId && !selectedMembership) {
    return next(new ForbiddenError('This account is not associated with the selected pharmacy'));
  }

  if (!selectedMembership) {
    return next(new ForbiddenError('No pharmacy associated with this account'));
  }

  req.user.pharmacy_id = selectedMembership.pharmacy_id;
  req.user.pharmacy_role = selectedMembership.pharmacy_staff_role;
  req.pharmacyId = selectedMembership.pharmacy_id;

  try {
    const pharmacyRes = await db.query(
      `SELECT p.verification_status, pu.status AS staff_status, pu.role AS pharmacy_staff_role
       FROM pharmacies p
       JOIN pharmacy_users pu ON pu.pharmacy_id = p.id
       WHERE p.id = $1 AND pu.user_id = $2 AND pu.status = 'ACTIVE'`,
      [req.user.pharmacy_id, req.user.id]
    );

    const pharmacy = pharmacyRes.rows[0];
    if (pharmacy) {
      if (pharmacy.staff_status === 'DISABLED') {
        return next(new ForbiddenError('Your pharmacy staff account has been deactivated'));
      }
      if (pharmacy.pharmacy_staff_role) {
        req.user.pharmacy_role = pharmacy.pharmacy_staff_role;
      }
    }

    req.pharmacyId = req.user.pharmacy_id;
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * requirePharmacyAdmin — chains requirePharmacyStaff then enforces ADMIN pharmacy_role.
 * PLATFORM_OPS bypasses the pharmacy_role check (they have global access).
 */
export function requirePharmacyAdmin(req: Request, res: Response, next: NextFunction) {
  requirePharmacyStaff(req, res, (err?: any) => {
    if (err) return next(err);
    if (req.user?.role === 'PLATFORM_OPS') return next();
    if (req.user?.pharmacy_role !== 'ADMIN') {
      return next(new ForbiddenError('This action requires Pharmacy Admin privileges'));
    }
    return next();
  });
}

export function errorHandler(err: any, req: Request, res: Response, _next: NextFunction) {
  const reqId = req.requestId || (res.locals?.requestId as string) || `req_${Date.now()}`;

  if (err instanceof AppError) {
    return sendError(res, err.code, err.message, err.statusCode, err.details, reqId);
  }

  console.error('[Error] Unhandled server error:', err);
  return sendError(
    res,
    'INTERNAL_SERVER_ERROR',
    'An unexpected server error occurred.',
    500,
    {},
    reqId
  );
}

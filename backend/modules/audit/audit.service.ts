import { v4 as uuidv4 } from 'uuid';
import { Request } from 'express';
import { db, DatabaseClient } from '../../database/connection.js';

export interface RecordAuditParams {
  actorUserId?: string | null;
  pharmacyId?: string | null;
  eventType: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, any>;
  correlationId?: string;
  client?: DatabaseClient;
}

export interface ListEventsOptions {
  entityType?: string;
  entityId?: string;
  pharmacyId?: string;
  correlationId?: string;
  eventType?: string;
  limit?: number;
  offset?: number;
}

/**
 * Patterns matching credentials, secrets, tokens, or financial identifiers
 * that must be completely redacted from audit logs.
 */
const SENSITIVE_KEY_PATTERNS: RegExp[] = [
  /password/i,
  /passwd/i,
  /passcode/i,
  /secret/i,
  /token/i,
  /jwt/i,
  /authorization/i,
  /auth_header/i,
  /cookie/i,
  /csrf/i,
  /api[_-]?key/i,
  /private[_-]?key/i,
  /client[_-]?secret/i,
  /webhook[_-]?secret/i,
  /card[_-]?num/i,
  /pan/i,
  /cvv/i,
  /cvc/i,
  /pin/i,
  /momo[_-]?pin/i,
  /otp/i,
  /national[_-]?id/i,
  /ghana[_-]?card/i,
  /ssnit/i,
  /storage_key/i,
  /prescription_file/i,
];

/**
 * Masks an email address for privacy-preserving audit logs:
 * e.g. "kwame.customer@gmail.com" -> "k***@gmail.com"
 */
export function maskEmail(email: string): string {
  if (!email || typeof email !== 'string') return email;
  const parts = email.trim().split('@');
  if (parts.length !== 2) return '[REDACTED_EMAIL]';
  const [local, domain] = parts;
  const maskedLocal = local.length <= 1 ? `${local}***` : `${local[0]}***`;
  return `${maskedLocal}@${domain}`;
}

/**
 * Masks a phone number:
 * e.g. "+233240000002" -> "+233****0002"
 */
export function maskPhone(phone: string): string {
  if (!phone || typeof phone !== 'string') return phone;
  const clean = phone.trim();
  if (clean.length <= 5) return '****';
  const prefix = clean.slice(0, 4);
  const suffix = clean.slice(-4);
  return `${prefix}****${suffix}`;
}

/**
 * Deep recursive redaction and sanitization of metadata objects.
 * Prevents secrets, tokens, PII, and financial identifiers from persisting in plaintext audit logs.
 */
export function sanitizeAuditMetadata(val: any, depth = 0, seen = new WeakSet()): any {
  if (val === null || val === undefined) return val;
  if (typeof val === 'boolean' || typeof val === 'number') return val;

  if (typeof val === 'string') {
    const trimmed = val.trim();
    // Redact JWT or Bearer tokens
    if (/^Bearer\s+.+/i.test(trimmed) || /^ey[A-Za-z0-9_-]{10,}\.ey[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}$/.test(trimmed)) {
      return '[REDACTED_TOKEN]';
    }
    // Mask raw email
    if (/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmed)) {
      return maskEmail(trimmed);
    }
    // Mask raw Ghana or E.164 phone numbers
    if (/^\+?233[0-9]{9}$/.test(trimmed) || /^0[0-9]{9}$/.test(trimmed)) {
      return maskPhone(trimmed);
    }
    return val;
  }

  if (depth > 6) return '[MAX_DEPTH_REACHED]';

  if (Array.isArray(val)) {
    return val.map((item) => sanitizeAuditMetadata(item, depth + 1, seen));
  }

  if (typeof val === 'object') {
    if (seen.has(val)) return '[CIRCULAR]';
    seen.add(val);

    const sanitized: Record<string, any> = {};
    for (const [key, propVal] of Object.entries(val)) {
      const isSensitive = SENSITIVE_KEY_PATTERNS.some((pattern) => pattern.test(key));
      if (isSensitive) {
        sanitized[key] = '[REDACTED]';
      } else if (/email/i.test(key) && typeof propVal === 'string') {
        sanitized[key] = maskEmail(propVal);
      } else if (/phone/i.test(key) && typeof propVal === 'string') {
        sanitized[key] = maskPhone(propVal);
      } else {
        sanitized[key] = sanitizeAuditMetadata(propVal, depth + 1, seen);
      }
    }
    return sanitized;
  }

  return String(val);
}

export class AuditService {
  public static async recordEvent(params: RecordAuditParams): Promise<void> {
    const {
      actorUserId = null,
      pharmacyId = null,
      eventType,
      entityType,
      entityId,
      metadata = {},
      correlationId = null,
      client = db,
    } = params;

    const id = uuidv4();
    const finalEntityId = entityId || id;
    const sanitizedMeta = sanitizeAuditMetadata(metadata);
    try {
      await client.query(
        `INSERT INTO audit_events (id, actor_user_id, pharmacy_id, event_type, entity_type, entity_id, metadata, correlation_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [id, actorUserId, pharmacyId, eventType, entityType, finalEntityId, JSON.stringify(sanitizedMeta), correlationId]
      );
    } catch (err) {
      // Never let audit log failure break the primary transaction silently, but log loudly
      console.error('[AuditService] Failed to record audit event:', err);
    }
  }

  /**
   * Resolve a correlation ID for an audit record.
   * Prefers an explicit value, then the Express request's requestId,
   * then falls back to an empty string so the column is never NULL-broken.
   */
  public static resolveCorrelationId(req?: Request | null, explicit?: string | null): string | null {
    if (explicit) return explicit;
    if (req && req.requestId) return req.requestId;
    return null;
  }

  public static async listEvents(options: ListEventsOptions = {}): Promise<any[]> {
    const {
      entityType,
      entityId,
      pharmacyId,
      correlationId,
      eventType,
      limit = 50,
      offset = 0,
    } = options;

    let sql = `SELECT * FROM audit_events WHERE 1=1`;
    const params: any[] = [];

    if (entityType) {
      params.push(entityType);
      sql += ` AND entity_type = $${params.length}`;
    }
    if (entityId) {
      params.push(entityId);
      sql += ` AND entity_id = $${params.length}`;
    }
    if (pharmacyId) {
      params.push(pharmacyId);
      sql += ` AND pharmacy_id = $${params.length}`;
    }
    if (correlationId) {
      params.push(correlationId);
      sql += ` AND correlation_id = $${params.length}`;
    }
    if (eventType) {
      params.push(eventType);
      sql += ` AND event_type = $${params.length}`;
    }

    sql += ` ORDER BY created_at DESC`;
    params.push(limit);
    sql += ` LIMIT $${params.length}`;
    params.push(offset);
    sql += ` OFFSET $${params.length}`;

    const res = await db.query(sql, params);
    return res.rows;
  }
}
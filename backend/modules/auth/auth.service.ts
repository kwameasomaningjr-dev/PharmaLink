import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../../database/connection.js';
import { User, UserRole } from '../../common/types.js';
import { ValidationError, UnauthorizedError, ConflictError, NotFoundError } from '../../common/errors.js';
import { generateToken, AuthUser } from '../../common/middleware.js';
import { AuditService } from '../audit/audit.service.js';

export interface RegisterInput {
  email?: string;
  phone?: string;
  password: string;
  first_name: string;
  last_name?: string;
  role?: UserRole;
  pharmacy_id?: string;
  correlationId?: string;
}

export interface LoginInput {
  identifier: string; // email or phone
  password: string;
  correlationId?: string;
}

export function normalizePhone(phone?: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('233')) {
    return '+' + digits;
  }
  if (digits.startsWith('0') && digits.length === 10) {
    return '+233' + digits.substring(1);
  }
  if (digits.length === 9) {
    return '+233' + digits;
  }
  return '+' + digits;
}

export class AuthService {
  public static async register(input: RegisterInput, correlationId?: string): Promise<{ user: Partial<User>; token: string }> {
    if (!input.email && !input.phone) {
      throw new ValidationError('At least an email address or phone number is required.');
    }
    if (!input.password || input.password.length < 8) {
      throw new ValidationError('Password must be at least 8 characters long.');
    }
    if (!input.first_name || input.first_name.trim() === '') {
      throw new ValidationError('First name is required.');
    }
    if (input.role && input.role !== 'CUSTOMER') {
      throw new ValidationError('Public registration can only create customer accounts.');
    }
    if (input.pharmacy_id) {
      throw new ValidationError('Pharmacy staff accounts must be invited by a pharmacy administrator.');
    }

    const cleanEmail = input.email ? input.email.toLowerCase().trim() : null;
    const cleanPhone = normalizePhone(input.phone);

    // Check existing
    if (cleanEmail) {
      const exist = await db.query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [cleanEmail]);
      if (exist.rowCount > 0) {
        throw new ConflictError('USER_EXISTS', 'A user with this email address already exists.');
      }
    }
    if (cleanPhone) {
      const digitsOnly = cleanPhone.replace(/\D/g, '');
      const existPhone = await db.query(
        `SELECT id FROM users WHERE phone = $1 OR REPLACE(REPLACE(phone, '+', ''), ' ', '') = $2`,
        [cleanPhone, digitsOnly]
      );
      if (existPhone.rowCount > 0) {
        throw new ConflictError('USER_EXISTS', 'A user with this phone number already exists.');
      }
    }

    const userId = uuidv4();
    const passwordHash = await bcrypt.hash(input.password, 10);
    const role: UserRole = 'CUSTOMER';

    await db.query(
      `INSERT INTO users (id, email, phone, password_hash, role, first_name, last_name, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'ACTIVE')`,
      [
        userId,
        cleanEmail,
        cleanPhone,
        passwordHash,
        role,
        input.first_name.trim(),
        input.last_name?.trim() || null,
      ]
    );

    await AuditService.recordEvent({
      actorUserId: userId,
      pharmacyId: null,
      eventType: 'USER_REGISTERED',
      entityType: 'USER',
      entityId: userId,
      correlationId,
      metadata: { role, email: cleanEmail },
    });

    const authUser: AuthUser = {
      id: userId,
      email: cleanEmail,
      phone: cleanPhone,
      role,
      first_name: input.first_name,
      last_name: input.last_name || null,
      token_version: 1,
    };

    const token = generateToken(authUser);

    return {
      user: {
        id: userId,
        email: cleanEmail,
        phone: cleanPhone,
        role,
        first_name: input.first_name,
        last_name: input.last_name || null,
        status: 'ACTIVE',
      },
      token,
    };
  }

  public static async login(input: LoginInput, correlationId?: string): Promise<{ user: Partial<User>; pharmacy?: any; token: string }> {
    if (!input.identifier || !input.password) {
      throw new ValidationError('Email/phone and password are required.');
    }

    const identifier = input.identifier.trim();
    const isEmail = identifier.includes('@');
    let userRes;

    if (isEmail) {
      const cleanEmail = identifier.toLowerCase();
      userRes = await db.query(
        `SELECT id, email, phone, password_hash, role, first_name, last_name, status, token_version FROM users WHERE LOWER(email) = LOWER($1)`,
        [cleanEmail]
      );
    } else {
      const cleanPhone = normalizePhone(identifier);
      const digitsOnly = identifier.replace(/\D/g, '');
      userRes = await db.query(
        `SELECT id, email, phone, password_hash, role, first_name, last_name, status, token_version FROM users
         WHERE phone = $1
            OR phone = $2
            OR REPLACE(REPLACE(REPLACE(phone, '+', ''), ' ', ''), '-', '') = $3`,
        [identifier, cleanPhone || identifier, digitsOnly]
      );
    }

    if (userRes.rowCount === 0) {
      throw new UnauthorizedError('Invalid email/phone or password.');
    }

    const row = userRes.rows[0];
    let match = false;
    try {
      match = await bcrypt.compare(input.password, row.password_hash);
    } catch {
      match = false;
    }
    if (!match) {
      throw new UnauthorizedError('Invalid email/phone or password.');
    }

    if (row.status !== 'ACTIVE') {
      throw new UnauthorizedError('Your account has been suspended or deactivated.');
    }

    let pharmacyInfo: any = null;
    if (row.role === 'PHARMACY_ADMIN' || row.role === 'PHARMACY_STAFF') {
      const pRes = await db.query(
        `SELECT pu.pharmacy_id, pu.role as pharmacy_staff_role, p.display_name as pharmacy_name, p.verification_status as pharmacy_verification_status
         FROM pharmacy_users pu
         JOIN pharmacies p ON p.id = pu.pharmacy_id
         WHERE pu.user_id = $1 AND pu.status = 'ACTIVE' LIMIT 1`,
        [row.id]
      );
      if (pRes.rowCount > 0) {
        pharmacyInfo = pRes.rows[0];
      }
    }

    const authUser: AuthUser = {
      id: row.id,
      email: row.email,
      phone: row.phone,
      role: row.role,
      first_name: row.first_name,
      last_name: row.last_name,
      pharmacy_id: pharmacyInfo?.pharmacy_id || undefined,
      pharmacy_role: pharmacyInfo?.pharmacy_staff_role || undefined,
      token_version: row.token_version ?? 1,
    };

    const token = generateToken(authUser);

    await AuditService.recordEvent({
      actorUserId: row.id,
      pharmacyId: pharmacyInfo?.pharmacy_id || null,
      eventType: 'USER_LOGIN',
      entityType: 'USER',
      entityId: row.id,
      correlationId,
    });

    return {
      user: {
        id: row.id,
        email: row.email,
        phone: row.phone,
        role: row.role,
        first_name: row.first_name,
        last_name: row.last_name,
        status: row.status,
      },
      pharmacy: pharmacyInfo
        ? {
            id: pharmacyInfo.pharmacy_id,
            display_name: pharmacyInfo.pharmacy_name,
            verification_status: pharmacyInfo.pharmacy_verification_status,
            role: pharmacyInfo.pharmacy_staff_role,
          }
        : undefined,
      token,
    };
  }

  public static async getMe(userId: string) {
    const res = await db.query(
      `SELECT u.id, u.email, u.phone, u.role, u.first_name, u.last_name, u.status,
              pu.pharmacy_id, pu.role as pharmacy_staff_role, p.display_name as pharmacy_name, p.verification_status as pharmacy_verification_status
       FROM users u
       LEFT JOIN pharmacy_users pu ON pu.user_id = u.id AND pu.status = 'ACTIVE'
       LEFT JOIN pharmacies p ON p.id = pu.pharmacy_id
       WHERE u.id = $1`,
      [userId]
    );

    if (res.rowCount === 0) {
      throw new UnauthorizedError('User not found.');
    }

    const row = res.rows[0];
    return {
      user: {
        id: row.id,
        email: row.email,
        phone: row.phone,
        role: row.role,
        first_name: row.first_name,
        last_name: row.last_name,
        status: row.status,
      },
      pharmacy: row.pharmacy_id
        ? {
            id: row.pharmacy_id,
            display_name: row.pharmacy_name,
            verification_status: row.pharmacy_verification_status,
            role: row.pharmacy_staff_role,
          }
        : null,
    };
  }

  public static async updateProfile(
    userId: string,
    input: { first_name?: string; last_name?: string; phone?: string },
    correlationId?: string
  ) {
    const existing = await db.query(`SELECT id, phone FROM users WHERE id = $1`, [userId]);
    if (existing.rowCount === 0) throw new NotFoundError('User');

    const cleanPhone = input.phone !== undefined ? normalizePhone(input.phone) : undefined;
    if (cleanPhone && cleanPhone !== existing.rows[0].phone) {
      const digitsOnly = cleanPhone.replace(/\D/g, '');
      const existPhone = await db.query(
        `SELECT id FROM users WHERE (phone = $1 OR REPLACE(REPLACE(phone, '+', ''), ' ', '') = $2) AND id != $3`,
        [cleanPhone, digitsOnly, userId]
      );
      if (existPhone.rowCount > 0) {
        throw new ConflictError('PHONE_EXISTS', 'This phone number is already registered to another account.');
      }
    }

    await db.query(
      `UPDATE users
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           phone = COALESCE($3, phone),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4`,
      [input.first_name?.trim() || null, input.last_name?.trim() || null, cleanPhone || null, userId]
    );

    await AuditService.recordEvent({
      actorUserId: userId,
      pharmacyId: null,
      eventType: 'USER_PROFILE_UPDATED',
      entityType: 'USER',
      entityId: userId,
      correlationId,
      metadata: { fields: Object.keys(input) },
    });

    return this.getMe(userId);
  }

  public static async changePassword(
    userId: string,
    input: { current_password: string; new_password: string },
    correlationId?: string
  ) {
    if (!input.current_password || !input.new_password) {
      throw new ValidationError('Current password and new password are required.');
    }
    if (input.new_password.length < 8) {
      throw new ValidationError('New password must be at least 8 characters long.');
    }

    const res = await db.query(`SELECT password_hash FROM users WHERE id = $1`, [userId]);
    if (res.rowCount === 0) throw new NotFoundError('User');

    const match = await bcrypt.compare(input.current_password, res.rows[0].password_hash);
    if (!match) {
      throw new UnauthorizedError('Current password is incorrect.');
    }

    const newHash = await bcrypt.hash(input.new_password, 10);
    const updateRes = await db.query(
      `UPDATE users
       SET password_hash = $1, token_version = token_version + 1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING id, email, phone, role, first_name, last_name, token_version`,
      [newHash, userId]
    );

    const updatedUser = updateRes.rows[0];

    await AuditService.recordEvent({
      actorUserId: userId,
      pharmacyId: null,
      eventType: 'USER_PASSWORD_CHANGED',
      entityType: 'USER',
      entityId: userId,
      correlationId,
      metadata: { token_version: updatedUser.token_version },
    });

    let pharmacyInfo: any = null;
    if (updatedUser.role === 'PHARMACY_ADMIN' || updatedUser.role === 'PHARMACY_STAFF') {
      const pRes = await db.query(
        `SELECT pu.pharmacy_id, pu.role as pharmacy_staff_role
         FROM pharmacy_users pu
         WHERE pu.user_id = $1 AND pu.status = 'ACTIVE' LIMIT 1`,
        [userId]
      );
      if (pRes.rowCount > 0) pharmacyInfo = pRes.rows[0];
    }

    const token = generateToken({
      id: updatedUser.id,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: updatedUser.role,
      first_name: updatedUser.first_name,
      last_name: updatedUser.last_name,
      pharmacy_id: pharmacyInfo?.pharmacy_id,
      pharmacy_role: pharmacyInfo?.pharmacy_staff_role,
      token_version: updatedUser.token_version,
    });

    return { success: true, message: 'Password updated successfully.', token };
  }
}

import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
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

  public static async forgotPassword(identifier: string, correlationId?: string): Promise<{ message: string; dev_code?: string }> {
    const clean = typeof identifier === 'string' ? identifier.trim() : '';
    if (!clean) {
      throw new ValidationError('Please enter your email address or phone number.');
    }

    const isEmail = clean.includes('@');
    let userRes;
    if (isEmail) {
      userRes = await db.query(`SELECT id, email, phone, status FROM users WHERE LOWER(email) = LOWER($1)`, [clean]);
    } else {
      const normalized = normalizePhone(clean);
      const digitsOnly = normalized ? normalized.replace(/\D/g, '') : clean.replace(/\D/g, '');
      userRes = await db.query(
        `SELECT id, email, phone, status FROM users WHERE phone = $1 OR REPLACE(REPLACE(phone, '+', ''), ' ', '') = $2`,
        [normalized, digitsOnly]
      );
    }

    const genericMessage = 'If an account matches, a 6-digit reset code has been generated.';
    if (userRes.rowCount === 0 || userRes.rows[0].status !== 'ACTIVE') {
      return { message: genericMessage };
    }

    const user = userRes.rows[0];
    const code = String(crypto.randomInt(100000, 999999));
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    await db.query(
      `INSERT INTO password_resets (id, user_id, code_hash, expires_at)
       VALUES ($1, $2, $3, $4)`,
      [uuidv4(), user.id, codeHash, expiresAt]
    );

    await AuditService.recordEvent({
      actorUserId: user.id,
      pharmacyId: null,
      eventType: 'PASSWORD_RESET_REQUESTED',
      entityType: 'USER',
      entityId: user.id,
      correlationId,
      metadata: { channel: isEmail ? 'email' : 'phone' },
    });

    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.trim();
    const resendKey = process.env.RESEND_API_KEY?.trim();

    if (user.email && process.env.NODE_ENV !== 'test') {
      const subject = 'Your GH PharmaLink password reset code';
      const text = `Your GH PharmaLink password reset code is: ${code}\n\nThis code expires in 15 minutes. If you did not request this, you can ignore this email.`;

      if (smtpUser && smtpPass) {
        try {
          const port = Number(process.env.SMTP_PORT || 465);
          const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST?.trim() || 'smtp.gmail.com',
            port,
            secure: port === 465,
            connectionTimeout: 5000,
            greetingTimeout: 5000,
            socketTimeout: 5000,
            auth: { user: smtpUser, pass: smtpPass },
          });
          await transporter.sendMail({
            from: process.env.SMTP_FROM?.trim() || `GH PharmaLink <${smtpUser}>`,
            to: user.email,
            subject,
            text,
          });
        } catch (smtpErr) {
          console.warn('[Auth] SMTP password reset email failed:', smtpErr);
        }
      } else if (resendKey) {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 5000);
          await fetch('https://api.resend.com/emails', {
            method: 'POST',
            signal: controller.signal,
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${resendKey}`,
            },
            body: JSON.stringify({
              from: process.env.RESEND_FROM_EMAIL?.trim() || 'GH PharmaLink <onboarding@resend.dev>',
              to: [user.email],
              subject,
              text,
            }),
          });
          clearTimeout(timeout);
        } catch (emailErr) {
          console.warn('[Auth] Resend password reset email failed:', emailErr);
        }
      }
    }

    if (process.env.NODE_ENV === 'test' || process.env.NODE_ENV === 'development') {
      return { message: genericMessage, dev_code: code };
    }
    return { message: genericMessage };
  }

  public static async resetPassword(
    identifier: string,
    code: string,
    newPassword: string,
    correlationId?: string
  ): Promise<{ success: boolean; message: string }> {
    const cleanId = typeof identifier === 'string' ? identifier.trim() : '';
    const cleanCode = typeof code === 'string' ? code.trim() : '';
    if (!cleanId || !cleanCode || !newPassword || newPassword.length < 8) {
      throw new ValidationError('Identifier, 6-digit code, and a new password (min 8 chars) are required.');
    }

    const isEmail = cleanId.includes('@');
    let userRes;
    if (isEmail) {
      userRes = await db.query(`SELECT id, status FROM users WHERE LOWER(email) = LOWER($1)`, [cleanId]);
    } else {
      const normalized = normalizePhone(cleanId);
      const digitsOnly = normalized ? normalized.replace(/\D/g, '') : cleanId.replace(/\D/g, '');
      userRes = await db.query(
        `SELECT id, status FROM users WHERE phone = $1 OR REPLACE(REPLACE(phone, '+', ''), ' ', '') = $2`,
        [normalized, digitsOnly]
      );
    }

    if (userRes.rowCount === 0 || userRes.rows[0].status !== 'ACTIVE') {
      throw new ValidationError('Invalid or expired reset code.');
    }
    const userId = userRes.rows[0].id;
    const codeHash = crypto.createHash('sha256').update(cleanCode).digest('hex');

    const resetRes = await db.query(
      `SELECT id FROM password_resets
       WHERE user_id = $1
         AND code_hash = $2
         AND used_at IS NULL
         AND expires_at > CURRENT_TIMESTAMP
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId, codeHash]
    );
    if (resetRes.rowCount === 0) {
      throw new ValidationError('Invalid or expired reset code.');
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await db.query(`UPDATE password_resets SET used_at = CURRENT_TIMESTAMP WHERE id = $1`, [resetRes.rows[0].id]);
    await db.query(
      `UPDATE users SET password_hash = $1, token_version = COALESCE(token_version, 1) + 1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [newHash, userId]
    );

    await AuditService.recordEvent({
      actorUserId: userId,
      pharmacyId: null,
      eventType: 'PASSWORD_RESET_COMPLETED',
      entityType: 'USER',
      entityId: userId,
      correlationId,
      metadata: {},
    });

    return { success: true, message: 'Password reset successfully. You can now sign in.' };
  }

  public static async loginWithGoogle(credential: string, correlationId?: string): Promise<{ user: Partial<User>; token: string }> {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
      throw new ValidationError('Google Sign-In is not configured on this server.');
    }
    if (!credential || typeof credential !== 'string') {
      throw new ValidationError('Google credential token is required.');
    }

    const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if (!verifyRes.ok) {
      throw new UnauthorizedError('Invalid Google Sign-In token.');
    }
    const payload = (await verifyRes.json()) as any;
    if (payload.aud !== clientId || payload.email_verified !== 'true' || !payload.email) {
      throw new UnauthorizedError('Google Sign-In token could not be verified for this app.');
    }

    const email = String(payload.email).toLowerCase().trim();
    const existing = await db.query<User>(`SELECT * FROM users WHERE LOWER(email) = LOWER($1)`, [email]);

    let user: User;
    if (existing.rowCount > 0) {
      user = existing.rows[0];
      if (user.status !== 'ACTIVE') {
        throw new UnauthorizedError('Account is disabled. Contact support.');
      }
    } else {
      const userId = uuidv4();
      const randomPasswordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
      const firstName = String(payload.given_name || payload.name?.split(' ')[0] || 'Customer').slice(0, 100);
      const lastName = payload.family_name ? String(payload.family_name).slice(0, 100) : null;
      const inserted = await db.query<User>(
        `INSERT INTO users (id, email, phone, password_hash, role, first_name, last_name, status)
         VALUES ($1, $2, NULL, $3, 'CUSTOMER', $4, $5, 'ACTIVE')
         RETURNING *`,
        [userId, email, randomPasswordHash, firstName, lastName]
      );
      user = inserted.rows[0];
    }

    await AuditService.recordEvent({
      actorUserId: user.id,
      pharmacyId: null,
      eventType: 'USER_GOOGLE_LOGIN',
      entityType: 'USER',
      entityId: user.id,
      correlationId,
      metadata: { email },
    });

    const token = generateToken({
      id: user.id,
      email: user.email,
      phone: user.phone,
      role: user.role,
      first_name: user.first_name,
      last_name: user.last_name,
      token_version: user.token_version ?? 1,
    });

    const { password_hash, ...safeUser } = user;
    return { user: safeUser, token };
  }
}

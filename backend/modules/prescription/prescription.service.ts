import { v4 as uuidv4 } from 'uuid';
import path from 'node:path';
import { db, DatabaseClient } from '../../database/connection.js';
import { Prescription, PrescriptionStatus } from '../../common/types.js';
import { ValidationError, NotFoundError, ForbiddenError } from '../../common/errors.js';
import { PrivateStorage } from '../../common/object-storage.js';
import { AuditService } from '../audit/audit.service.js';
import { NotificationService } from '../notification/notification.service.js';

export interface UploadPrescriptionInput {
  order_id: string;
}

const allowedFileTypes = new Map([
  ['application/pdf', 'pdf'],
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
]);

function hasExpectedSignature(buffer: Buffer, mimeType: string): boolean {
  if (!buffer || buffer.length < 4) return false;
  if (mimeType === 'application/pdf') return buffer.subarray(0, 5).toString().startsWith('%PDF-');
  if (mimeType === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8;
  if (mimeType === 'image/png') return buffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  return false;
}

export interface ReviewPrescriptionInput {
  status: PrescriptionStatus;
  review_note?: string;
}

export interface PurgePrescriptionsOptions {
  cancelledOrRejectedRetentionDays?: number;
  orphanedRetentionDays?: number;
  cutoffDate?: Date;
  dryRun?: boolean;
  actorUserId?: string;
  correlationId?: string;
}

export interface PurgePrescriptionsResult {
  scanned: number;
  purged: number;
  failed: number;
  storage_keys_deleted: string[];
}

export class PrescriptionService {
  public static async uploadPrescriptionFile(
    customerId: string,
    orderId: string,
    file: { buffer: Buffer; mimetype: string; size: number },
    correlationId?: string
  ): Promise<Prescription> {
    if (!orderId || !file) throw new ValidationError('Order ID and prescription file are required.');

    const extension = allowedFileTypes.get(file.mimetype);
    if (!extension || file.size <= 0 || file.size > 5 * 1024 * 1024 || !hasExpectedSignature(file.buffer, file.mimetype)) {
      throw new ValidationError('Prescription must be a valid PDF, JPEG, or PNG file smaller than 5 MB.');
    }

    // Verify order exists and belongs to customer
    const orderRes = await db.query(
      `SELECT * FROM orders WHERE id = $1 AND customer_id = $2`,
      [orderId, customerId]
    );

    if (orderRes.rowCount === 0) {
      throw new NotFoundError('Order');
    }

    const prescriptionId = uuidv4();
    const filename = `${prescriptionId}.${extension}`;
    const storageKey = `prescriptions/${filename}`;

    await PrivateStorage.putObject(storageKey, file.buffer, file.mimetype);

    try {
      await db.query(
        `INSERT INTO prescriptions (
          id, order_id, customer_id, storage_key, status, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, 'UPLOADED', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
        [prescriptionId, orderId, customerId, storageKey]
      );

      await AuditService.recordEvent({
        actorUserId: customerId,
        pharmacyId: orderRes.rows[0].pharmacy_id,
        eventType: 'PRESCRIPTION_UPLOADED',
        entityType: 'PRESCRIPTION',
        entityId: prescriptionId,
        correlationId,
        metadata: { order_id: orderId, mime_type: file.mimetype, size_bytes: file.size },
      });
    } catch (err) {
      await PrivateStorage.deleteObject(storageKey).catch(() => undefined);
      throw err;
    }

    return (await db.query<Prescription>(`SELECT * FROM prescriptions WHERE id = $1`, [prescriptionId])).rows[0];
  }

  public static async getPrescriptionById(
    prescriptionId: string,
    actorUserId: string,
    userRole: string,
    pharmacyId?: string
  ): Promise<Prescription> {
    const res = await db.query<Prescription>(
      `SELECT p.*, o.pharmacy_id
       FROM prescriptions p
       JOIN orders o ON o.id = p.order_id
       WHERE p.id = $1`,
      [prescriptionId]
    );

    if (res.rowCount === 0) {
      throw new NotFoundError('Prescription');
    }

    const prescription = res.rows[0];
    const orderPharmacyId = (prescription as any).pharmacy_id;

    if (userRole === 'PLATFORM_OPS') {
      throw new ForbiddenError('Platform operations cannot access prescription files or records.');
    }

    if (userRole === 'CUSTOMER') {
      if (prescription.customer_id !== actorUserId) {
        throw new ForbiddenError('You can only view your own prescriptions.');
      }
    } else if (userRole === 'PHARMACY_ADMIN' || userRole === 'PHARMACY_STAFF') {
      if (!pharmacyId || orderPharmacyId !== pharmacyId) {
        throw new ForbiddenError('You can only view prescriptions for orders directed to your pharmacy.');
      }
    } else {
      throw new ForbiddenError('Access restricted to the prescription owner or authorized dispensing pharmacy.');
    }

    return prescription;
  }

  public static async getPrescriptionFile(
    prescriptionId: string,
    actorUserId: string,
    userRole: string,
    pharmacyId?: string
  ) {
    const prescription = await this.getPrescriptionById(prescriptionId, actorUserId, userRole, pharmacyId);
    if (prescription.status === 'PURGED' || !prescription.storage_key || !/^prescriptions\/[0-9a-f-]+\.(pdf|jpg|png)$/i.test(prescription.storage_key)) {
      throw new NotFoundError('Prescription file');
    }

    const buffer = await PrivateStorage.getObject(prescription.storage_key);
    if (!buffer) {
      throw new NotFoundError('Prescription file');
    }

    const extension = path.extname(prescription.storage_key).toLowerCase();
    const mimeType = extension === '.pdf' ? 'application/pdf' : extension === '.png' ? 'image/png' : 'image/jpeg';
    return { buffer, mimeType };
  }

  public static async listPendingForPharmacy(pharmacyId: string) {
    if (!pharmacyId) {
      throw new ForbiddenError('Pharmacy ID is required to list pending prescriptions.');
    }
    const res = await db.query(
      `SELECT p.*, o.order_number, o.pharmacy_id, o.customer_id,
              u.first_name AS customer_first_name, u.last_name AS customer_last_name
       FROM prescriptions p
       JOIN orders o ON o.id = p.order_id
       JOIN users u ON u.id = p.customer_id
       WHERE o.pharmacy_id = $1
         AND p.status IN ('UPLOADED', 'UNDER_REVIEW')
       ORDER BY p.created_at ASC
       LIMIT 100`,
      [pharmacyId]
    );

    return res.rows;
  }

  public static async reviewPrescription(
    prescriptionId: string,
    pharmacistUserId: string,
    pharmacyId: string,
    input: ReviewPrescriptionInput,
    correlationId?: string
  ): Promise<Prescription> {
    const validStatuses: PrescriptionStatus[] = ['UNDER_REVIEW', 'APPROVED', 'REJECTED', 'CLARIFICATION_REQUIRED'];
    if (!validStatuses.includes(input.status)) {
      throw new ValidationError(`Status must be one of: ${validStatuses.join(', ')}`);
    }

    const presRes = await db.query(
      `SELECT p.*, o.pharmacy_id, o.customer_id
       FROM prescriptions p
       JOIN orders o ON o.id = p.order_id
       WHERE p.id = $1`,
      [prescriptionId]
    );

    if (presRes.rowCount === 0) {
      throw new NotFoundError('Prescription');
    }

    const item = presRes.rows[0];
    if (item.pharmacy_id !== pharmacyId) {
      throw new ForbiddenError('You can only review prescriptions for your pharmacy.');
    }

    await db.query(
      `UPDATE prescriptions SET
        status = $1,
        reviewed_by = $2,
        review_note = $3,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $4`,
      [input.status, pharmacistUserId, input.review_note || null, prescriptionId]
    );

    await AuditService.recordEvent({
      actorUserId: pharmacistUserId,
      pharmacyId,
      eventType: `PRESCRIPTION_${input.status}`,
      entityType: 'PRESCRIPTION',
      entityId: prescriptionId,
      correlationId,
      metadata: { review_note: input.review_note },
    });

    await NotificationService.queueNotification({
      userId: item.customer_id,
      type: `PRESCRIPTION_${input.status}`,
      channel: 'IN_APP',
      referenceType: 'PRESCRIPTION',
      referenceId: prescriptionId,
    });

    return (await db.query<Prescription>(`SELECT * FROM prescriptions WHERE id = $1`, [prescriptionId])).rows[0];
  }

  /**
   * Verifies if all prescription-required items in an order have approved prescriptions.
   */
  public static async checkPrescriptionApproval(orderId: string, client?: DatabaseClient): Promise<boolean> {
    const conn = client || db;
    const res = await conn.query(
      `SELECT COUNT(*) as unapproved_count
       FROM order_items oi
       JOIN medicines m ON m.id = oi.medicine_id
       LEFT JOIN prescriptions p ON p.order_id = oi.order_id AND p.status = 'APPROVED'
       WHERE oi.order_id = $1
         AND m.prescription_required = true
         AND p.id IS NULL`,
      [orderId]
    );

    return Number(res.rows[0].unapproved_count) === 0;
  }

  /**
   * Purges expired prescription files according to medical data retention and quarantine policies.
   * Cleans up files for cancelled/rejected orders, rejected prescriptions, or abandoned orders,
   * unlinking files from private storage and recording immutable audit events.
   */
  public static async purgeExpiredPrescriptions(
    options: PurgePrescriptionsOptions = {}
  ): Promise<PurgePrescriptionsResult> {
    const cancelledRetentionDays = options.cancelledOrRejectedRetentionDays ?? 30;
    const orphanedRetentionDays = options.orphanedRetentionDays ?? 14;

    const cancelledCutoff = options.cutoffDate ?? new Date(Date.now() - cancelledRetentionDays * 86400000);
    const orphanedCutoff = options.cutoffDate ?? new Date(Date.now() - orphanedRetentionDays * 86400000);

    const query = `
      SELECT p.id, p.order_id, p.customer_id, p.storage_key, p.status, o.pharmacy_id, o.status as order_status
      FROM prescriptions p
      LEFT JOIN orders o ON o.id = p.order_id
      WHERE p.status != 'PURGED'
        AND p.storage_key != 'PURGED'
        AND (
          (o.status IN ('CANCELLED', 'REJECTED') AND p.created_at <= $1)
          OR (p.status = 'REJECTED' AND p.created_at <= $1)
          OR (o.status = 'PENDING' AND p.created_at <= $2)
          OR (o.id IS NULL AND p.created_at <= $2)
        )
      ORDER BY p.created_at ASC
      LIMIT 500
    `;

    const candidates = await db.query<{
      id: string;
      order_id: string;
      customer_id: string;
      storage_key: string;
      status: PrescriptionStatus;
      pharmacy_id: string | null;
      order_status: string | null;
    }>(query, [cancelledCutoff, orphanedCutoff]);

    const result: PurgePrescriptionsResult = {
      scanned: candidates.rowCount || 0,
      purged: 0,
      failed: 0,
      storage_keys_deleted: [],
    };

    if (options.dryRun || (candidates.rowCount || 0) === 0) {
      return result;
    }

    for (const row of candidates.rows) {
      try {
        if (row.storage_key && row.storage_key !== 'PURGED') {
          await PrivateStorage.deleteObject(row.storage_key).catch((err) => {
            console.warn(`[PrescriptionRetention] Warning deleting storage object ${row.storage_key}:`, err);
          });
          result.storage_keys_deleted.push(row.storage_key);
        }

        await db.query(
          `UPDATE prescriptions
           SET status = 'PURGED',
               storage_key = 'PURGED',
               review_note = COALESCE(review_note || ' | ', '') || 'Purged under medical data retention policy',
               updated_at = CURRENT_TIMESTAMP
           WHERE id = $1`,
          [row.id]
        );

        await AuditService.recordEvent({
          actorUserId: options.actorUserId || '00000000-0000-0000-0000-000000000000',
          pharmacyId: row.pharmacy_id || undefined,
          eventType: 'PRESCRIPTION_FILE_PURGED',
          entityType: 'PRESCRIPTION',
          entityId: row.id,
          correlationId: options.correlationId,
          metadata: {
            order_id: row.order_id,
            previous_status: row.status,
            order_status: row.order_status,
            reason: 'DATA_RETENTION_POLICY_EXPIRED',
          },
        });

        result.purged++;
      } catch (err) {
        console.error(`[PrescriptionRetention] Failed to purge prescription ${row.id}:`, err);
        result.failed++;
      }
    }

    return result;
  }
}

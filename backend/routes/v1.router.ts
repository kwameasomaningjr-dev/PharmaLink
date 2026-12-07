import { Router, Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../database/connection.js';
import { authRouter } from '../modules/auth/auth.router.js';
import { SearchService } from '../modules/availability/search.service.js';
import { SearchAssistantService } from '../modules/assistant/assistant.service.js';
import { MedicineService } from '../modules/medicine/medicine.service.js';
import { PharmacyService } from '../modules/pharmacy/pharmacy.service.js';
import { OrderService } from '../modules/order/order.service.js';
import { InventoryService } from '../modules/inventory/inventory.service.js';
import { PrescriptionService } from '../modules/prescription/prescription.service.js';
import { IntegrationService } from '../modules/integration/integration.service.js';
import { integrationRouter } from '../modules/integration/integration.router.js';
import { paymentRouter } from '../modules/payment/payment.router.js';
import { NotificationService } from '../modules/notification/notification.service.js';
import { AuditService } from '../modules/audit/audit.service.js';
import { ComplianceService } from '../modules/compliance/compliance.service.js';
import { sendSuccess } from '../common/response.js';
import {
  authenticateJwt,
  optionalAuthenticateJwt,
  requirePharmacyStaff,
  requirePharmacyAdmin,
  requireRoles,
  getCorrelationId,
} from '../common/middleware.js';
import { ValidationError, NotFoundError, ForbiddenError } from '../common/errors.js';
import multer from 'multer';

export const v1Router = Router();

const prescriptionUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    callback(null, ['application/pdf', 'image/jpeg', 'image/png'].includes(file.mimetype));
  },
});

function handlePrescriptionUpload(req: Request, res: Response, next: NextFunction) {
  prescriptionUpload.single('file')(req, res, (err: any) => {
    if (err) return next(new ValidationError(err.message || 'Invalid prescription upload.'));
    next();
  });
}

// Compliance document upload (10 MB limit; PDF / JPEG / PNG only)
const complianceUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    callback(null, ['application/pdf', 'image/jpeg', 'image/png'].includes(file.mimetype));
  },
});

function handleComplianceUpload(req: Request, res: Response, next: NextFunction) {
  complianceUpload.single('file')(req, res, (err: any) => {
    if (err) return next(new ValidationError(err.message || 'Invalid compliance document upload.'));
    next();
  });
}

v1Router.use('/payments', paymentRouter);
v1Router.use('/integrations', integrationRouter);

// ==========================================
// 1. AUTH ROUTES
// ==========================================
v1Router.use('/auth', authRouter);

// ==========================================
// 2. CUSTOMER & PUBLIC MEDICINE SEARCH ROUTES
// ==========================================
v1Router.get('/medicines/search', optionalAuthenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q, pharmacy_id, latitude, longitude, radius_km, fulfillment_type, page, limit } = req.query;
    const result = await SearchService.search({
      q: q ? String(q) : undefined,
      pharmacy_id: pharmacy_id ? String(pharmacy_id) : undefined,
      latitude: latitude ? Number(latitude) : undefined,
      longitude: longitude ? Number(longitude) : undefined,
      radius_km: radius_km ? Number(radius_km) : undefined,
      fulfillment_type: fulfillment_type ? (String(fulfillment_type).toUpperCase() as any) : undefined,
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
    });
    return sendSuccess(res, result.results, 200, { total: result.total });
  } catch (err) {
    next(err);
  }
});

v1Router.get('/medicines', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q, limit } = req.query;
    const max = limit ? Number(limit) : 100;
    const list = q ? await MedicineService.searchMedicines(String(q), max) : await MedicineService.listMedicines(max);
    return sendSuccess(res, list);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/medicines', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const med = await MedicineService.createMedicine(req.body);
    return sendSuccess(res, med, 201);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/assistant/search', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await SearchAssistantService.searchFromPrompt(req.body?.message);
    return sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/medicines/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const med = await MedicineService.getMedicineById(req.params.id);
    if (!med) throw new NotFoundError('Medicine');
    return sendSuccess(res, med);
  } catch (err) {
    next(err);
  }
});

// ==========================================
// 3. PHARMACIES PUBLIC & ONBOARDING ROUTES
// ==========================================
v1Router.get('/pharmacies', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { latitude, longitude } = req.query;
    const lat = latitude !== undefined && !isNaN(Number(latitude)) ? Number(latitude) : undefined;
    const lng = longitude !== undefined && !isNaN(Number(longitude)) ? Number(longitude) : undefined;
    const list = await PharmacyService.listPharmacies('VERIFIED', lat, lng);
    return sendSuccess(res, list);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/platform/pharmacies', authenticateJwt, requireRoles('PLATFORM_OPS'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rawStatus = req.query.status ? String(req.query.status).toUpperCase() : undefined;
    const allowedStatuses = ['PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED'];
    if (rawStatus && !allowedStatuses.includes(rawStatus)) {
      throw new ValidationError('Invalid pharmacy verification status.');
    }
    const list = await PharmacyService.listAllPharmacies(rawStatus as any);
    return sendSuccess(res, list);
  } catch (err) {
    next(err);
  }
});

v1Router.patch('/platform/pharmacies/:id/verification', authenticateJwt, requireRoles('PLATFORM_OPS'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = String(req.body?.verification_status || '').toUpperCase();
    const allowedStatuses = ['PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED'];
    if (!allowedStatuses.includes(status)) {
      throw new ValidationError('verification_status must be PENDING, VERIFIED, REJECTED, or SUSPENDED.');
    }
    const pharmacy = await PharmacyService.updateVerificationStatus(
      req.params.id,
      status as any,
      req.user!.id,
      getCorrelationId(req)
    );
    return sendSuccess(res, pharmacy);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/platform/organizations', authenticateJwt, requireRoles('PLATFORM_OPS'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await PharmacyService.listOrganizations());
  } catch (err) {
    next(err);
  }
});

v1Router.post('/platform/organizations', authenticateJwt, requireRoles('PLATFORM_OPS'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const org = await PharmacyService.createOrganization(req.body?.name);
    return sendSuccess(res, org, 201);
  } catch (err) {
    next(err);
  }
});

v1Router.patch('/platform/pharmacies/:id/organization', authenticateJwt, requireRoles('PLATFORM_OPS'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pharmacy = await PharmacyService.assignPharmacyOrganization(
      req.params.id,
      req.body?.organization_id ?? null,
      req.user!.id,
      getCorrelationId(req)
    );
    return sendSuccess(res, pharmacy);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/platform/audit', authenticateJwt, requireRoles('PLATFORM_OPS'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const requestedLimit = Number(req.query.limit || 30);
    const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 100) : 30;
    const requestedPage = Number(req.query.page || 1);
    const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const offset = (page - 1) * limit;
    const events = await AuditService.listEvents({
      entityType: (req.query.entityType as string) || undefined,
      entityId: (req.query.entityId as string) || undefined,
      pharmacyId: (req.query.pharmacyId as string) || undefined,
      correlationId: (req.query.correlationId as string) || undefined,
      eventType: (req.query.eventType as string) || undefined,
      limit,
      offset,
    });
    return sendSuccess(res, events, 200, { page, limit });
  } catch (err) {
    next(err);
  }
});

v1Router.get('/pharmacies/me/audit', authenticateJwt, requirePharmacyAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const requestedLimit = Number(req.query.limit || 30);
    const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 100) : 30;
    const requestedPage = Number(req.query.page || 1);
    const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const offset = (page - 1) * limit;
    const events = await AuditService.listEvents({
      pharmacyId: req.pharmacyId!,
      entityType: (req.query.entityType as string) || undefined,
      entityId: (req.query.entityId as string) || undefined,
      correlationId: (req.query.correlationId as string) || undefined,
      eventType: (req.query.eventType as string) || undefined,
      limit,
      offset,
    });
    return sendSuccess(res, events, 200, { page, limit });
  } catch (err) {
    next(err);
  }
});

v1Router.get('/pharmacies/me', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pharmacy = await PharmacyService.getPharmacyById(req.pharmacyId!);
    if (!pharmacy) throw new NotFoundError('Pharmacy');
    return sendSuccess(res, pharmacy);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/platform/organizations', authenticateJwt, requireRoles('PLATFORM_OPS'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await PharmacyService.listOrganizations());
  } catch (err) {
    next(err);
  }
});

v1Router.post('/platform/organizations', authenticateJwt, requireRoles('PLATFORM_OPS'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const org = await PharmacyService.createOrganization(req.body?.name);
    return sendSuccess(res, org, 201);
  } catch (err) {
    next(err);
  }
});

v1Router.patch('/platform/pharmacies/:id/organization', authenticateJwt, requireRoles('PLATFORM_OPS'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pharmacy = await PharmacyService.assignPharmacyOrganization(
      req.params.id,
      req.body?.organization_id ?? null,
      req.user!.id,
      getCorrelationId(req)
    );
    return sendSuccess(res, pharmacy);
  } catch (err) {
    next(err);
  }
});

v1Router.patch('/pharmacies/me', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (req.body.verification_status !== undefined) {
      throw new ValidationError('Pharmacy verification status cannot be modified by pharmacy staff.');
    }
    if (req.body.license_number !== undefined || req.body.legal_name !== undefined) {
      throw new ValidationError('Pharmacy legal name and license number cannot be modified directly.');
    }

    const {
      display_name,
      address_line,
      city,
      region,
      latitude,
      longitude,
      phone,
      email,
      opening_hours,
      fulfillment_options,
      superintendent_name,
      superintendent_phone,
    } = req.body;

    const updated = await PharmacyService.updatePharmacy(
      req.pharmacyId!,
      {
        display_name,
        address_line,
        city,
        region,
        latitude,
        longitude,
        phone,
        email,
        opening_hours,
        fulfillment_options,
        superintendent_name,
        superintendent_phone,
      },
      req.user!.id,
      getCorrelationId(req)
    );
    return sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/pharmacies', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pharmacy = await PharmacyService.createPharmacy(req.body, req.user!.id, getCorrelationId(req));
    return sendSuccess(res, pharmacy, 201);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/pharmacies/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pharmacy = await PharmacyService.getPharmacyById(req.params.id);
    if (!pharmacy) throw new NotFoundError('Pharmacy');
    return sendSuccess(res, pharmacy);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/platform/organizations', authenticateJwt, requireRoles('PLATFORM_OPS'), async (_req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await PharmacyService.listOrganizations());
  } catch (err) {
    next(err);
  }
});

v1Router.post('/platform/organizations', authenticateJwt, requireRoles('PLATFORM_OPS'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const org = await PharmacyService.createOrganization(req.body?.name);
    return sendSuccess(res, org, 201);
  } catch (err) {
    next(err);
  }
});

v1Router.patch('/platform/pharmacies/:id/organization', authenticateJwt, requireRoles('PLATFORM_OPS'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pharmacy = await PharmacyService.assignPharmacyOrganization(
      req.params.id,
      req.body?.organization_id ?? null,
      req.user!.id,
      getCorrelationId(req)
    );
    return sendSuccess(res, pharmacy);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/pharmacies/:id/availability', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pharmacyId = req.params.id;
    const medicineId = req.query.medicine_id ? String(req.query.medicine_id) : undefined;
    const inventory = await InventoryService.getPharmacyInventory(pharmacyId);
    const filtered = medicineId ? inventory.filter((i) => i.medicine_id === medicineId) : inventory;
    return sendSuccess(res, filtered);
  } catch (err) {
    next(err);
  }
});

// ==========================================
// 3B. CART ROUTES (Cross-platform sync: web + Flutter mobile)
// ==========================================
v1Router.get('/cart', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      `SELECT ci.id, ci.user_id, ci.medicine_id, ci.pharmacy_id, ci.quantity, ci.unit_price_minor, ci.created_at, ci.updated_at,
              m.generic_name, m.brand_name, m.strength_value, m.strength_unit, m.formulation, m.pack_size, m.pack_unit, m.prescription_required,
              p.display_name as pharmacy_name, p.city as pharmacy_city
       FROM cart_items ci
       JOIN medicines m ON m.id = ci.medicine_id
       JOIN pharmacies p ON p.id = ci.pharmacy_id
       WHERE ci.user_id = $1
       ORDER BY ci.created_at DESC`,
      [req.user!.id]
    );
    return sendSuccess(res, result.rows);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/cart', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { medicine_id, pharmacy_id, quantity } = req.body ?? {};
    if (typeof medicine_id !== 'string' || !medicine_id.trim() || typeof pharmacy_id !== 'string' || !pharmacy_id.trim()) {
      throw new ValidationError('medicine_id, pharmacy_id, and quantity are required.');
    }
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) {
      throw new ValidationError('quantity must be a positive integer.');
    }

    // Verify pharmacy is verified and look up authoritative inventory price.
    const inv = await db.query(
      `SELECT i.unit_price_minor
       FROM inventory i
       JOIN pharmacies p ON p.id = i.pharmacy_id
       WHERE i.pharmacy_id = $1
         AND i.medicine_id = $2
         AND i.status = 'ACTIVE'
         AND p.verification_status = 'VERIFIED'`,
      [pharmacy_id.trim(), medicine_id.trim()]
    );
    if (inv.rows.length === 0) {
      throw new NotFoundError('Medicine not available at this pharmacy');
    }
    const price = inv.rows[0].unit_price_minor;

    const result = await db.query(
      `INSERT INTO cart_items (id, user_id, medicine_id, pharmacy_id, quantity, unit_price_minor)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id, medicine_id, pharmacy_id)
       DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity,
                     unit_price_minor = EXCLUDED.unit_price_minor,
                     updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [uuidv4(), req.user!.id, medicine_id.trim(), pharmacy_id.trim(), quantity, price]
    );
    return sendSuccess(res, result.rows[0], 201);
  } catch (err) {
    next(err);
  }
});

v1Router.patch('/cart/:id', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { quantity } = req.body ?? {};
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) {
      throw new ValidationError('quantity must be a positive integer.');
    }
    const result = await db.query(
      `UPDATE cart_items SET quantity = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND user_id = $3
       RETURNING *`,
      [quantity, req.params.id, req.user!.id]
    );
    if (result.rows.length === 0) {
      throw new NotFoundError('Cart item');
    }
    return sendSuccess(res, result.rows[0]);
  } catch (err) {
    next(err);
  }
});

v1Router.delete('/cart/:id', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      `DELETE FROM cart_items WHERE id = $1 AND user_id = $2 RETURNING id`,
      [req.params.id, req.user!.id]
    );
    if (result.rows.length === 0) {
      throw new NotFoundError('Cart item');
    }
    return sendSuccess(res, { removed: true });
  } catch (err) {
    next(err);
  }
});

v1Router.delete('/cart', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await db.query(`DELETE FROM cart_items WHERE user_id = $1`, [req.user!.id]);
    return sendSuccess(res, { cleared: true });
  } catch (err) {
    next(err);
  }
});

// ==========================================
// 4. CUSTOMER ORDER ROUTES
// ==========================================
v1Router.post('/orders', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await OrderService.createOrder(req.user!.id, req.body, getCorrelationId(req));
    return sendSuccess(res, order, 201);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/orders', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orders = await OrderService.listCustomerOrders(req.user!.id);
    return sendSuccess(res, orders);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/orders/:id', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await OrderService.getOrderById(
      req.params.id,
      req.user!.id,
      req.user!.role,
      req.pharmacyId
    );
    return sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/orders/:id/cancel', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await OrderService.updateOrderStatus(
      req.params.id,
      'CANCELLED',
      req.user!.id,
      req.pharmacyId,
      req.user!.role
    );
    return sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/orders/:id/respond-transfer', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (typeof req.body?.accept !== 'boolean') {
      throw new ValidationError('accept must be a boolean.');
    }
    const order = await OrderService.respondToTransfer(
      req.params.id,
      req.user!.id,
      req.body.accept,
      getCorrelationId(req)
    );
    return sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
});

// ==========================================
// 4B. USER NOTIFICATIONS
// ==========================================
v1Router.get('/notifications', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const list = await NotificationService.getUserNotifications(req.user!.id);
    return sendSuccess(res, list);
  } catch (err) {
    next(err);
  }
});

v1Router.patch('/notifications/:id/read', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await NotificationService.markAsRead(req.params.id, req.user!.id);
    return sendSuccess(res, updated);
  } catch (err) {
    next(err);
  }
});

v1Router.patch('/notifications/read-all', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await NotificationService.markAllAsRead(req.user!.id);
    return sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
});

// ==========================================
// 5. PHARMACY OPERATIONAL ORDER ROUTES
// ==========================================
v1Router.get('/pharmacy/orders', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.query.status ? (String(req.query.status).toUpperCase() as any) : undefined;
    const orders = await OrderService.listPharmacyOrders(req.pharmacyId!, status);
    return sendSuccess(res, orders);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/pharmacy/orders/:id', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await OrderService.getOrderById(
      req.params.id,
      req.user!.id,
      req.user!.role,
      req.pharmacyId
    );
    return sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/pharmacy/orders/:id/accept', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await OrderService.acceptOrder(req.params.id, req.user!.id, req.pharmacyId!, getCorrelationId(req));
    return sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/pharmacy/orders/:id/reject', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { rejection_reason } = req.body;
    const order = await OrderService.rejectOrder(
      req.params.id,
      req.user!.id,
      req.pharmacyId!,
      rejection_reason,
      getCorrelationId(req)
    );
    return sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/pharmacy/sister-branches', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderId = typeof req.query.order_id === 'string' ? req.query.order_id : undefined;
    const branches = await PharmacyService.listSisterBranches(req.pharmacyId!, orderId);
    return sendSuccess(res, branches);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/pharmacy/orders/:id/propose-transfer', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await OrderService.proposeTransfer(
      req.params.id,
      req.pharmacyId!,
      req.body?.target_pharmacy_id,
      req.user!.id,
      getCorrelationId(req)
    );
    return sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/pharmacy/orders/:id/status', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    if (!status) throw new ValidationError('Target status is required.');
    const order = await OrderService.updateOrderStatus(
      req.params.id,
      status,
      req.user!.id,
      req.pharmacyId,
      req.user!.role,
      getCorrelationId(req)
    );
    return sendSuccess(res, order);
  } catch (err) {
    next(err);
  }
});

// ==========================================
// 6. INVENTORY & CONFIRMATION ROUTES
// ==========================================
v1Router.get('/inventory', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const inventory = await InventoryService.getPharmacyInventory(req.pharmacyId!);
    return sendSuccess(res, inventory);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/inventory/confirm', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { medicine_id, physical_quantity, unit_price_minor, note } = req.body;
    if (!medicine_id || physical_quantity === undefined) {
      throw new ValidationError('Medicine ID and physical quantity are required.');
    }
    const inv = await InventoryService.confirmPhysicalStock({
      pharmacy_id: req.pharmacyId!,
      medicine_id,
      physical_quantity: Number(physical_quantity),
      unit_price_minor: unit_price_minor ? Number(unit_price_minor) : undefined,
      note,
      actor_user_id: req.user!.id,
    }, getCorrelationId(req));
    return sendSuccess(res, inv);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/inventory/import', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { csv_content, rows } = req.body;
    let importRows = rows;
    if (!importRows && csv_content) {
      importRows = IntegrationService.parseCSV(csv_content);
    }
    if (!importRows || !Array.isArray(importRows)) {
      throw new ValidationError('csv_content string or rows array is required.');
    }

    const result = await IntegrationService.processFileImport(
      req.pharmacyId!,
      importRows,
      req.user!.id,
      undefined,
      getCorrelationId(req)
    );
    return sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/inventory/pos-sync', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { terminal_id } = req.body;
    const result = await IntegrationService.processPOSSync(
      req.pharmacyId!,
      terminal_id || 'POS-TERMINAL-01',
      req.user!.id
    );
    return sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/integrations', authenticateJwt, requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [connections, history] = await Promise.all([
      IntegrationService.getConnections(req.pharmacyId!),
      IntegrationService.getSyncHistory(req.pharmacyId!),
    ]);
    return sendSuccess(res, {
      connections,
      sync_history: history,
    });
  } catch (err) {
    next(err);
  }
});

v1Router.get('/notifications', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await NotificationService.getUserNotifications(req.user!.id));
  } catch (err) {
    next(err);
  }
});

v1Router.get('/notifications/preferences', authenticateJwt, requireRoles('CUSTOMER'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await NotificationService.getUserPreferences(req.user!.id));
  } catch (err) {
    next(err);
  }
});

v1Router.patch('/notifications/preferences', authenticateJwt, requireRoles('CUSTOMER'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const enabled = req.body?.browser_push_enabled;
    if (typeof enabled !== 'boolean') throw new ValidationError('browser_push_enabled must be a boolean.');
    return sendSuccess(res, await NotificationService.updateUserPreferences(req.user!.id, enabled));
  } catch (err) {
    next(err);
  }
});

v1Router.patch('/notifications/:id/read', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await NotificationService.markAsRead(req.params.id, req.user!.id));
  } catch (err) {
    next(err);
  }
});

v1Router.post('/notifications/:id/retry', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await NotificationService.retryForUser(req.params.id, req.user!.id));
  } catch (err) {
    next(err);
  }
});

// ==========================================
// 7. PRESCRIPTION ROUTES
// ==========================================
v1Router.get('/prescriptions/pending', authenticateJwt, requireRoles('PHARMACY_ADMIN', 'PHARMACY_STAFF'), requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const prescriptions = await PrescriptionService.listPendingForPharmacy(req.pharmacyId!);
    return sendSuccess(res, prescriptions);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/prescriptions', authenticateJwt, handlePrescriptionUpload, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const prescription = await PrescriptionService.uploadPrescriptionFile(req.user!.id, req.body.order_id, req.file!, getCorrelationId(req));
    return sendSuccess(res, prescription, 201);
  } catch (err) {
    next(err);
  }
});

v1Router.get('/prescriptions/:id', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const prescription = await PrescriptionService.getPrescriptionById(
      req.params.id,
      req.user!.id,
      req.user!.role,
      req.pharmacyId
    );
    return sendSuccess(res, prescription);
  } catch (err) {
    next(err);
  }
});

/**
 * Platform Ops: Trigger prescription retention cleanup according to statutory retention rules.
 */
v1Router.post(
  '/prescriptions/retention-purge',
  authenticateJwt,
  requireRoles('PLATFORM_OPS'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { retention_days, dry_run } = req.body || {};
      const result = await PrescriptionService.purgeExpiredPrescriptions({
        cancelledOrRejectedRetentionDays: retention_days ? Number(retention_days) : undefined,
        dryRun: Boolean(dry_run),
        actorUserId: req.user!.id,
        correlationId: getCorrelationId(req),
      });
      return sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }
);

v1Router.get('/prescriptions/:id/file', authenticateJwt, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const file = await PrescriptionService.getPrescriptionFile(
      req.params.id,
      req.user!.id,
      req.user!.role,
      req.pharmacyId
    );
    res.set({
      'Content-Type': file.mimeType,
      'Content-Disposition': 'inline',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    return res.send(file.buffer);
  } catch (err) {
    next(err);
  }
});

v1Router.post('/prescriptions/:id/review', authenticateJwt, requireRoles('PHARMACY_ADMIN', 'PHARMACY_STAFF'), requirePharmacyStaff, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const prescription = await PrescriptionService.reviewPrescription(
      req.params.id,
      req.user!.id,
      req.pharmacyId!,
      req.body,
      getCorrelationId(req)
    );
    return sendSuccess(res, prescription);
  } catch (err) {
    next(err);
  }
});

// ==========================================
// 8. PHARMACY ADMIN: STAFF MANAGEMENT
// ==========================================
v1Router.get('/pharmacy/staff', authenticateJwt, requirePharmacyAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await PharmacyService.listPharmacyStaff(req.pharmacyId!));
  } catch (err) { next(err); }
});

v1Router.post('/pharmacy/staff/invite', authenticateJwt, requirePharmacyAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await PharmacyService.inviteStaff(req.pharmacyId!, req.user!.id, req.body, getCorrelationId(req)), 201);
  } catch (err) { next(err); }
});

v1Router.patch('/pharmacy/staff/:userId', authenticateJwt, requirePharmacyAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await PharmacyService.updateStaffMember(req.pharmacyId!, req.user!.id, req.params.userId, req.body, getCorrelationId(req)));
  } catch (err) { next(err); }
});

v1Router.delete('/pharmacy/staff/:userId', authenticateJwt, requirePharmacyAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await PharmacyService.removeStaffMember(req.pharmacyId!, req.user!.id, req.params.userId, getCorrelationId(req));
    return sendSuccess(res, { removed: true });
  } catch (err) { next(err); }
});

// ==========================================
// 9. PHARMACY ADMIN: COMPLIANCE DOCUMENTS
// ==========================================

/** Upload an FDA / PCG / Superintendent ID document. */
v1Router.post(
  '/pharmacy/compliance-documents',
  authenticateJwt,
  requirePharmacyAdmin,
  handleComplianceUpload,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) throw new ValidationError('A document file is required.');
      const doc = await ComplianceService.uploadDocument(
        req.pharmacyId!,
        req.user!.id,
        String(req.body?.document_type || '').toUpperCase(),
        req.file
      );
      return sendSuccess(res, doc, 201);
    } catch (err) { next(err); }
  }
);

/** List compliance documents for the authenticated pharmacy. */
v1Router.get('/pharmacy/compliance-documents', authenticateJwt, requirePharmacyAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await ComplianceService.listDocumentsForPharmacy(req.pharmacyId!));
  } catch (err) { next(err); }
});

/**
 * Stream a compliance document file.
 * PLATFORM_OPS can view any doc; PHARMACY_ADMIN can only view their own.
 */
v1Router.get('/compliance-documents/:id/file', authenticateJwt, requireRoles('PLATFORM_OPS', 'PHARMACY_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { buffer, mimeType } = await ComplianceService.streamDocumentFile(
      req.params.id,
      req.user!.id,
      req.user!.role,
      req.pharmacyId
    );
    res.set({
      'Content-Type': mimeType,
      'Content-Disposition': 'inline',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    return res.send(buffer);
  } catch (err) { next(err); }
});

// ==========================================
// 10. PLATFORM OPS: COMPLIANCE REVIEW QUEUE
// ==========================================

/** List all PENDING compliance documents across all pharmacies (OPS dashboard). */
v1Router.get('/platform/compliance-documents/pending', authenticateJwt, requireRoles('PLATFORM_OPS'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    return sendSuccess(res, await ComplianceService.listPendingDocuments());
  } catch (err) { next(err); }
});

/** Record an OPS review decision (APPROVED or REJECTED) on a compliance document. */
v1Router.patch('/platform/compliance-documents/:id/review', authenticateJwt, requireRoles('PLATFORM_OPS'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { review_status, review_note } = req.body;
    const doc = await ComplianceService.reviewDocument(
      req.params.id,
      req.user!.id,
      String(review_status || '').toUpperCase(),
      review_note
    );
    return sendSuccess(res, doc);
  } catch (err) { next(err); }
});

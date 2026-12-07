import { v4 as uuidv4 } from 'uuid';
import { db, TransactionClient } from '../../database/connection.js';
import {
  Order,
  OrderItem,
  OrderStatus,
  FulfillmentType,
  Reservation,
  Inventory,
} from '../../common/types.js';
import {
  ValidationError,
  NotFoundError,
  ForbiddenError,
  OrderNotAcceptableError,
  ConflictError,
} from '../../common/errors.js';
import { AuditService } from '../audit/audit.service.js';
import { AvailabilityEngine } from '../availability/availability.engine.js';
import { NotificationService } from '../notification/notification.service.js';
import { PaymentService } from '../payment/payment.service.js';
import { PrescriptionService } from '../prescription/prescription.service.js';

export interface CreateOrderItemInput {
  medicine_id: string;
  quantity: number;
}

export interface CreateOrderInput {
  pharmacy_id: string;
  fulfillment_type: FulfillmentType;
  items: CreateOrderItemInput[];
  customer_note?: string;
  delivery_address?: string;
  payment_method?: 'ONLINE' | 'PAY_ON_DELIVERY';
  idempotency_key?: string;
}

export class OrderService {
  /**
   * Generates a readable order reference like PL-2609-ABCD
   */
  public static generateOrderNumber(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const d = new Date();
    const prefix = `${d.getFullYear().toString().slice(-2)}${String(d.getMonth() + 1).padStart(2, '0')}`;
    return `PL-${prefix}-${code}`;
  }

  /**
   * Customer creates an order in PENDING status.
   * Stock is NOT permanently reserved yet.
   */
  public static async createOrder(customerId: string, input: CreateOrderInput, correlationId?: string): Promise<Order> {
    if (!input.pharmacy_id || !input.items || input.items.length === 0) {
      throw new ValidationError('Pharmacy ID and at least one order item are required.');
    }
    if (input.fulfillment_type === 'DELIVERY' && !input.delivery_address?.trim()) {
      throw new ValidationError('A delivery address is required for delivery orders.');
    }

    // Verify pharmacy exists and is verified
    const pharmRes = await db.query(
      `SELECT * FROM pharmacies WHERE id = $1 AND verification_status = 'VERIFIED'`,
      [input.pharmacy_id]
    );
    if (pharmRes.rowCount === 0) {
      throw new ValidationError('The specified pharmacy is not currently verified or available.');
    }
    const pharmacy = pharmRes.rows[0];
    const fulfillmentOpts = typeof pharmacy.fulfillment_options === 'string'
      ? JSON.parse(pharmacy.fulfillment_options)
      : pharmacy.fulfillment_options;

    if (input.fulfillment_type === 'DELIVERY' && !fulfillmentOpts.delivery) {
      throw new ValidationError('This pharmacy does not offer delivery.');
    }

    return await db.transaction(async (tx) => {
      let subtotalMinor = 0;
      const orderId = uuidv4();
      const orderNumber = this.generateOrderNumber();
      const orderItemsToInsert: {
        id: string;
        medicine_id: string;
        display_name: string;
        quantity: number;
        unit_price_minor: number;
        line_total_minor: number;
      }[] = [];

      // Consolidate duplicate items for the same medicine_id
      const consolidatedItems = new Map<string, number>();
      for (const item of input.items) {
        if (!item.medicine_id) {
          throw new ValidationError('Medicine ID is required for each order item.');
        }
        if (!item.quantity || item.quantity <= 0) {
          throw new ValidationError('Quantity must be greater than zero.');
        }
        consolidatedItems.set(
          item.medicine_id,
          (consolidatedItems.get(item.medicine_id) || 0) + item.quantity
        );
      }

      for (const [medId, quantity] of consolidatedItems.entries()) {
        // Fetch medicine details
        const medRes = await tx.query(`SELECT * FROM medicines WHERE id = $1`, [medId]);
        if (medRes.rowCount === 0) {
          throw new NotFoundError(`Medicine ${medId}`);
        }
        const med = medRes.rows[0];

        // Fetch inventory price
        const invRes = await tx.query<Inventory>(
          `SELECT * FROM inventory WHERE pharmacy_id = $1 AND medicine_id = $2 AND status = 'ACTIVE'`,
          [input.pharmacy_id, medId]
        );

        if (invRes.rowCount === 0) {
          throw new ValidationError(`Medicine (${med.generic_name}) is not carried or currently offered by this pharmacy.`);
        }

        const unitPriceMinor = invRes.rows[0].unit_price_minor;
        const lineTotalMinor = unitPriceMinor * quantity;
        subtotalMinor += lineTotalMinor;

        const displayName = `${med.generic_name}${med.strength_value ? ` ${med.strength_value}${med.strength_unit || ''}` : ''} (${med.formulation})`;

        orderItemsToInsert.push({
          id: uuidv4(),
          medicine_id: med.id,
          display_name: displayName,
          quantity,
          unit_price_minor: unitPriceMinor,
          line_total_minor: lineTotalMinor,
        });
      }

      const deliveryFeeMinor = input.fulfillment_type === 'DELIVERY' ? (fulfillmentOpts.delivery_base_fee_minor || 2000) : 0;
      const totalMinor = subtotalMinor + deliveryFeeMinor;

      // Response window timeout (e.g. 30 minutes)
      const timeoutMinutes = fulfillmentOpts.response_window_minutes || 30;
      const expiresAt = new Date(Date.now() + timeoutMinutes * 60 * 1000);

      // Insert Order (Status: PENDING)
      const paymentMethod = input.payment_method === 'ONLINE' ? 'ONLINE' : 'PAY_ON_DELIVERY';
      await tx.query(
        `INSERT INTO orders (
          id, order_number, customer_id, pharmacy_id, status,
          fulfillment_type, subtotal_minor, delivery_fee_minor, total_minor,
          currency, customer_note, delivery_address, payment_method, expires_at, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, 'PENDING', $5, $6, $7, $8, 'GHS', $9, $10, $11, $12, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
        [
          orderId,
          orderNumber,
          customerId,
          input.pharmacy_id,
          input.fulfillment_type,
          subtotalMinor,
          deliveryFeeMinor,
          totalMinor,
          input.customer_note || null,
          input.delivery_address?.trim() || null,
          paymentMethod,
          expiresAt.toISOString(),
        ]
      );

      // Insert Order Items
      for (const item of orderItemsToInsert) {
        await tx.query(
          `INSERT INTO order_items (id, order_id, medicine_id, display_name, quantity, unit_price_minor, line_total_minor)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            item.id,
            orderId,
            item.medicine_id,
            item.display_name,
            item.quantity,
            item.unit_price_minor,
            item.line_total_minor,
          ]
        );
      }

      // Record Audit
      await AuditService.recordEvent({
        actorUserId: customerId,
        pharmacyId: input.pharmacy_id,
        eventType: 'ORDER_SUBMITTED',
        entityType: 'ORDER',
        entityId: orderId,
        correlationId,
        metadata: {
          order_number: orderNumber,
          total_minor: totalMinor,
          fulfillment_type: input.fulfillment_type,
        },
        client: tx,
      });

      // Queue notifications
      await NotificationService.queueNotification({
        userId: customerId,
        type: 'ORDER_SUBMITTED',
        channel: 'IN_APP',
        referenceType: 'ORDER',
        referenceId: orderId,
        client: tx,
      });

      const res = await tx.query<Order>(`SELECT * FROM orders WHERE id = $1`, [orderId]);
      return res.rows[0];
    });
  }

  /**
   * Pharmacy accepts order.
   * ATOMICALLY checks stock, creates reservation, decrements available stock, transitions to ACCEPTED.
   * Prevents race conditions! Throws HTTP 409 ORDER_NOT_ACCEPTABLE if stock was consumed.
   */
  public static async acceptOrder(orderId: string, actorUserId: string, pharmacyId: string, correlationId?: string): Promise<Order> {
    return await db.transaction(async (tx) => {
      // 1. Fetch order with lock
      const orderRes = await tx.query<Order>(
        `SELECT * FROM orders WHERE id = $1 FOR UPDATE`,
        [orderId]
      );

      if (orderRes.rowCount === 0) {
        throw new NotFoundError('Order');
      }

      const order = orderRes.rows[0];
      if (order.pharmacy_id !== pharmacyId) {
        throw new ForbiddenError('You can only accept orders for your own pharmacy.');
      }

      if (order.status !== 'PENDING') {
        throw new ConflictError(
          'ORDER_NOT_PENDING',
          `Cannot accept order in status ${order.status}. Only PENDING orders can be accepted.`
        );
      }

      if (order.expires_at && new Date(order.expires_at).getTime() < Date.now()) {
        // Automatically expire order
        await tx.query(`UPDATE orders SET status = 'EXPIRED' WHERE id = $1`, [orderId]);
        throw new ConflictError('ORDER_EXPIRED', 'This order has expired and can no longer be accepted.');
      }

      // 2. Fetch order items
      const itemsRes = await tx.query<OrderItem>(
        `SELECT * FROM order_items WHERE order_id = $1`,
        [orderId]
      );

      const prescriptionRes = await tx.query(
        `SELECT oi.display_name
         FROM order_items oi
         JOIN medicines m ON m.id = oi.medicine_id
         WHERE oi.order_id = $1
           AND m.prescription_required = TRUE
           AND NOT EXISTS (
             SELECT 1
             FROM prescriptions p
             WHERE p.order_id = oi.order_id
               AND p.status = 'APPROVED'
           )
         LIMIT 1`,
        [orderId]
      );

      if (prescriptionRes.rowCount > 0) {
        throw new OrderNotAcceptableError(
          `Prescription approval is required before accepting ${prescriptionRes.rows[0].display_name}.`
        );
      }

      // 3. Consolidate required quantity per medicine and sort deterministically by medicine_id ASC
      // to eliminate deadlock risk between concurrent orders with overlapping items.
      const itemMap = new Map<string, { quantity: number; display_name: string }>();
      for (const item of itemsRes.rows) {
        const existing = itemMap.get(item.medicine_id);
        if (existing) {
          existing.quantity += item.quantity;
        } else {
          itemMap.set(item.medicine_id, {
            quantity: item.quantity,
            display_name: item.display_name,
          });
        }
      }

      const sortedMedicineIds = Array.from(itemMap.keys()).sort();

      for (const medId of sortedMedicineIds) {
        const itemAgg = itemMap.get(medId)!;
        const invRes = await tx.query<Inventory>(
          `SELECT * FROM inventory WHERE pharmacy_id = $1 AND medicine_id = $2 FOR UPDATE`,
          [pharmacyId, medId]
        );

        if (invRes.rowCount === 0) {
          throw new OrderNotAcceptableError(
            `Medicine (${itemAgg.display_name}) is no longer in inventory.`
          );
        }

        const inv = invRes.rows[0];
        const sellableStock = inv.observed_quantity - inv.reserved_quantity;

        if (sellableStock < itemAgg.quantity) {
          throw new OrderNotAcceptableError(
            `Insufficient stock for ${itemAgg.display_name}. Requested: ${itemAgg.quantity}, Available to order: ${Math.max(0, sellableStock)}.`
          );
        }

        // 4. Create active stock reservation (valid for 2 hours)
        const reservationId = uuidv4();
        const reservationExpiry = new Date(Date.now() + 2 * 60 * 60 * 1000);

        await tx.query(
          `INSERT INTO reservations (id, order_id, inventory_id, quantity, status, expires_at)
           VALUES ($1, $2, $3, $4, 'ACTIVE', $5)`,
          [reservationId, orderId, inv.id, itemAgg.quantity, reservationExpiry.toISOString()]
        );

        // 5. Update inventory reserved_quantity and available_quantity atomically with SQL-level condition guard
        const newReserved = inv.reserved_quantity + itemAgg.quantity;
        const newAvailable = Math.max(0, inv.observed_quantity - newReserved);

        const newEval = AvailabilityEngine.evaluate({
          sourceType: inv.source_type,
          observedQuantity: inv.observed_quantity,
          reservedQuantity: newReserved,
          observedAt: inv.observed_at,
          confirmedAt: inv.confirmed_at,
        });

        const updateRes = await tx.query(
          `UPDATE inventory SET
            reserved_quantity = $1,
            available_quantity = $2,
            availability_state = $3,
            updated_at = CURRENT_TIMESTAMP
           WHERE id = $4 AND (observed_quantity - reserved_quantity) >= $5`,
          [newReserved, newAvailable, newEval.state, inv.id, itemAgg.quantity]
        );

        if (updateRes.rowCount === 0) {
          throw new OrderNotAcceptableError(
            `Insufficient stock for ${itemAgg.display_name}. Another transaction reserved this stock concurrently.`
          );
        }
      }

      // 6. Transition order to ACCEPTED
      await tx.query(
        `UPDATE orders SET
          status = 'ACCEPTED',
          accepted_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [orderId]
      );

      // 7. Audit log
      await AuditService.recordEvent({
        actorUserId,
        pharmacyId,
        eventType: 'ORDER_ACCEPTED',
        entityType: 'ORDER',
        entityId: orderId,
        correlationId,
        metadata: { order_number: order.order_number },
        client: tx,
      });

      // 8. Queue customer notification
      await NotificationService.queueNotification({
        userId: order.customer_id,
        type: 'ORDER_ACCEPTED',
        channel: 'IN_APP',
        referenceType: 'ORDER',
        referenceId: orderId,
        client: tx,
      });

      const updated = await tx.query<Order>(`SELECT * FROM orders WHERE id = $1`, [orderId]);
      return updated.rows[0];
    });
  }

  /**
   * Pharmacy rejects an order.
   * Releases any reservations if previously held, records rejection reason.
   */
  public static async rejectOrder(
    orderId: string,
    actorUserId: string,
    pharmacyId: string,
    rejectionReason: string,
    correlationId?: string
  ): Promise<Order> {
    if (!rejectionReason || rejectionReason.trim() === '') {
      throw new ValidationError('A rejection reason is required.');
    }

    return await db.transaction(async (tx) => {
      const orderRes = await tx.query<Order>(
        `SELECT * FROM orders WHERE id = $1 FOR UPDATE`,
        [orderId]
      );

      if (orderRes.rowCount === 0) {
        throw new NotFoundError('Order');
      }

      const order = orderRes.rows[0];
      if (order.pharmacy_id !== pharmacyId) {
        throw new ForbiddenError('You can only reject orders for your own pharmacy.');
      }

      if (order.status !== 'PENDING' && order.status !== 'ACCEPTED') {
        throw new ConflictError(
          'INVALID_STATE_TRANSITION',
          `Order in status ${order.status} cannot be rejected.`
        );
      }

      // Release any active reservations
      await this.releaseOrderReservationsInternal(orderId, tx);

      // Automatically reverse payment if already paid online
      const refundResult = await PaymentService.processOrderRefund(
        orderId,
        `Order rejected by pharmacy: ${rejectionReason.trim()}`,
        tx
      );

      await tx.query(
        `UPDATE orders SET
          status = 'REJECTED',
          rejection_reason = $1,
          updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [rejectionReason.trim(), orderId]
      );

      await AuditService.recordEvent({
        actorUserId,
        pharmacyId,
        eventType: 'ORDER_REJECTED',
        entityType: 'ORDER',
        entityId: orderId,
        correlationId,
        metadata: {
          rejection_reason: rejectionReason,
          auto_refunded: refundResult.refunded,
          refund_amount_minor: refundResult.amountMinor,
        },
        client: tx,
      });

      await NotificationService.queueNotification({
        userId: order.customer_id,
        type: refundResult.refunded ? 'ORDER_REJECTED_REFUNDED' : 'ORDER_REJECTED',
        channel: 'IN_APP',
        referenceType: 'ORDER',
        referenceId: orderId,
        client: tx,
      });

      const updated = await tx.query<Order>(`SELECT * FROM orders WHERE id = $1`, [orderId]);
      return updated.rows[0];
    });
  }

  /**
   * Updates fulfillment status following strict state machine rules (Doc 05 Section 33):
   * PENDING -> ACCEPTED / REJECTED / EXPIRED / CANCELLED
   * ACCEPTED -> PROCESSING / CANCELLED
   * PROCESSING -> READY / OUT_FOR_DELIVERY / CANCELLED
   * READY -> COMPLETED / CANCELLED
   * OUT_FOR_DELIVERY -> COMPLETED / CANCELLED
   */
  public static async updateOrderStatus(
    orderId: string,
    targetStatus: OrderStatus,
    actorUserId: string,
    pharmacyId?: string,
    actorRole?: string,
    correlationId?: string
  ): Promise<Order> {
    const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
      DRAFT: ['PENDING', 'CANCELLED'],
      PENDING: ['ACCEPTED', 'REJECTED', 'EXPIRED', 'CANCELLED'],
      ACCEPTED: ['PROCESSING', 'READY', 'OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED'],
      PROCESSING: ['READY', 'OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED'],
      READY: ['OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED'],
      OUT_FOR_DELIVERY: ['COMPLETED', 'CANCELLED'],
      COMPLETED: [],
      REJECTED: [],
      EXPIRED: [],
      CANCELLED: [],
    };

    return await db.transaction(async (tx) => {
      const orderRes = await tx.query<Order>(`SELECT * FROM orders WHERE id = $1 FOR UPDATE`, [orderId]);
      if (orderRes.rowCount === 0) {
        throw new NotFoundError('Order');
      }

      const order = orderRes.rows[0];

      // Enforce caller role and tenant/customer ownership bounds
      if (actorRole === 'PLATFORM_OPS') {
        // Platform ops may perform authorized status transitions
      } else if (actorRole === 'CUSTOMER' || (!actorRole && !pharmacyId)) {
        if (order.customer_id !== actorUserId) {
          throw new ForbiddenError('You do not have permission to modify this order.');
        }
        // Customers may only directly cancel orders while PENDING or DRAFT
        if (targetStatus === 'CANCELLED' && order.status !== 'PENDING' && order.status !== 'DRAFT') {
          throw new ConflictError(
            'CANNOT_CANCEL_IN_PROGRESS',
            `Orders in ${order.status} status cannot be cancelled directly by the customer. Please contact the dispensing pharmacy.`
          );
        }
      } else if (actorRole === 'PHARMACY_STAFF' || actorRole === 'PHARMACY_ADMIN' || pharmacyId) {
        if (pharmacyId && order.pharmacy_id !== pharmacyId) {
          throw new ForbiddenError('Unauthorized access to this order.');
        }
      }

      const validNext = allowedTransitions[order.status] || [];
      if (!validNext.includes(targetStatus)) {
        throw new ConflictError(
          'INVALID_STATUS_TRANSITION',
          `Cannot transition order from ${order.status} to ${targetStatus}. Allowed: ${validNext.join(', ') || 'None (Terminal state)'}`
        );
      }

      // Clinical safety gate: If dispensing or completing an order with Rx medicines,
      // verify that a licensed pharmacist approved the required prescription.
      if (['READY', 'OUT_FOR_DELIVERY', 'COMPLETED'].includes(targetStatus)) {
        const isPrescriptionApproved = await PrescriptionService.checkPrescriptionApproval(orderId, tx);
        if (!isPrescriptionApproved) {
          throw new ConflictError(
            'PRESCRIPTION_VERIFICATION_REQUIRED',
            'Cannot dispense prescription medications without verified pharmacist prescription approval.'
          );
        }
      }

      // If cancelling, release reservations & reverse payment if paid online
      let refundResult = { refunded: false, amountMinor: 0 };
      if (targetStatus === 'CANCELLED') {
        await this.releaseOrderReservationsInternal(orderId, tx);
        refundResult = await PaymentService.processOrderRefund(orderId, 'Order cancelled by customer or operator', tx, correlationId) as any;
      }

      // If completing, consume reservations and reduce physical stock
      if (targetStatus === 'COMPLETED') {
        await this.consumeOrderReservationsInternal(orderId, tx);
      }

      const completedAtClause = targetStatus === 'COMPLETED' ? ', completed_at = CURRENT_TIMESTAMP' : '';

      await tx.query(
        `UPDATE orders SET status = $1 ${completedAtClause}, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
        [targetStatus, orderId]
      );

      await AuditService.recordEvent({
        actorUserId,
        pharmacyId: order.pharmacy_id,
        eventType: `ORDER_${targetStatus}`,
        entityType: 'ORDER',
        entityId: orderId,
        correlationId,
        metadata: {
          from: order.status,
          to: targetStatus,
          auto_refunded: refundResult.refunded,
        },
        client: tx,
      });

      await NotificationService.queueNotification({
        userId: order.customer_id,
        type: refundResult.refunded ? `ORDER_${targetStatus}_REFUNDED` : `ORDER_${targetStatus}`,
        channel: 'IN_APP',
        referenceType: 'ORDER',
        referenceId: orderId,
        client: tx,
      });

      const updated = await tx.query<Order>(`SELECT * FROM orders WHERE id = $1`, [orderId]);
      return updated.rows[0];
    });
  }

  /**
   * Internal helper to release all active reservations for an order and restore available stock.
   */
  private static async releaseOrderReservationsInternal(orderId: string, tx: TransactionClient): Promise<void> {
    const resRes = await tx.query<Reservation>(
      `SELECT * FROM reservations WHERE order_id = $1 AND status = 'ACTIVE' FOR UPDATE`,
      [orderId]
    );

    if (resRes.rowCount === 0) {
      return;
    }

    // Mark reservations RELEASED
    await tx.query(
      `UPDATE reservations SET status = 'RELEASED', released_at = CURRENT_TIMESTAMP
       WHERE order_id = $1 AND status = 'ACTIVE'`,
      [orderId]
    );

    // Consolidate quantity per inventory_id and sort deterministically by inventory_id ASC
    const qtyByInv = new Map<string, number>();
    for (const r of resRes.rows) {
      qtyByInv.set(r.inventory_id, (qtyByInv.get(r.inventory_id) || 0) + r.quantity);
    }

    const sortedInvIds = Array.from(qtyByInv.keys()).sort();

    for (const invId of sortedInvIds) {
      const releaseQty = qtyByInv.get(invId)!;
      const invRes = await tx.query<Inventory>(
        `SELECT * FROM inventory WHERE id = $1 FOR UPDATE`,
        [invId]
      );

      if (invRes.rowCount > 0) {
        const inv = invRes.rows[0];
        const newReserved = Math.max(0, inv.reserved_quantity - releaseQty);
        const newAvailable = Math.max(0, inv.observed_quantity - newReserved);

        const newEval = AvailabilityEngine.evaluate({
          sourceType: inv.source_type,
          observedQuantity: inv.observed_quantity,
          reservedQuantity: newReserved,
          observedAt: inv.observed_at,
          confirmedAt: inv.confirmed_at,
        });

        await tx.query(
          `UPDATE inventory SET
            reserved_quantity = $1,
            available_quantity = $2,
            availability_state = $3,
            updated_at = CURRENT_TIMESTAMP
           WHERE id = $4`,
          [newReserved, newAvailable, newEval.state, inv.id]
        );
      }
    }
  }

  /**
   * Internal helper to consume reservations when order is completed.
   * Decrements observed_quantity and reserved_quantity.
   */
  private static async consumeOrderReservationsInternal(orderId: string, tx: TransactionClient): Promise<void> {
    const resRes = await tx.query<Reservation>(
      `SELECT * FROM reservations WHERE order_id = $1 AND status = 'ACTIVE' FOR UPDATE`,
      [orderId]
    );

    if (resRes.rowCount === 0) {
      return;
    }

    // Mark reservations CONSUMED
    await tx.query(
      `UPDATE reservations SET status = 'CONSUMED'
       WHERE order_id = $1 AND status = 'ACTIVE'`,
      [orderId]
    );

    // Consolidate quantity per inventory_id and sort deterministically by inventory_id ASC
    const qtyByInv = new Map<string, number>();
    for (const r of resRes.rows) {
      qtyByInv.set(r.inventory_id, (qtyByInv.get(r.inventory_id) || 0) + r.quantity);
    }

    const sortedInvIds = Array.from(qtyByInv.keys()).sort();

    for (const invId of sortedInvIds) {
      const consumeQty = qtyByInv.get(invId)!;
      const invRes = await tx.query<Inventory>(
        `SELECT * FROM inventory WHERE id = $1 FOR UPDATE`,
        [invId]
      );

      if (invRes.rowCount > 0) {
        const inv = invRes.rows[0];
        const newObserved = Math.max(0, inv.observed_quantity - consumeQty);
        const newReserved = Math.max(0, inv.reserved_quantity - consumeQty);
        const newAvailable = Math.max(0, newObserved - newReserved);

        const newEval = AvailabilityEngine.evaluate({
          sourceType: inv.source_type,
          observedQuantity: newObserved,
          reservedQuantity: newReserved,
          observedAt: inv.observed_at,
          confirmedAt: inv.confirmed_at,
        });

        await tx.query(
          `UPDATE inventory SET
            observed_quantity = $1,
            reserved_quantity = $2,
            available_quantity = $3,
            availability_state = $4,
            updated_at = CURRENT_TIMESTAMP
           WHERE id = $5`,
          [newObserved, newReserved, newAvailable, newEval.state, inv.id]
        );
      }
    }
  }

  public static async getOrderById(orderId: string, actorUserId: string, userRole: string, pharmacyId?: string) {
    const orderRes = await db.query<Order>(`SELECT * FROM orders WHERE id = $1`, [orderId]);
    if (orderRes.rowCount === 0) {
      throw new NotFoundError('Order');
    }
    const order = orderRes.rows[0];

    // Ownership check
    if (userRole === 'CUSTOMER' && order.customer_id !== actorUserId) {
      throw new ForbiddenError('You can only view your own orders.');
    }
    if ((userRole === 'PHARMACY_ADMIN' || userRole === 'PHARMACY_STAFF') && order.pharmacy_id !== pharmacyId) {
      throw new ForbiddenError('You can only view orders for your pharmacy.');
    }

    const itemsRes = await db.query<OrderItem>(`SELECT * FROM order_items WHERE order_id = $1`, [orderId]);
    const pharmRes = await db.query(`SELECT id, display_name, address_line, phone FROM pharmacies WHERE id = $1`, [
      order.pharmacy_id,
    ]);
    const presRes = await db.query(`SELECT * FROM prescriptions WHERE order_id = $1`, [orderId]);

    return {
      ...order,
      items: itemsRes.rows,
      pharmacy: pharmRes.rows[0] || null,
      prescriptions: presRes.rows,
    };
  }

  public static async listCustomerOrders(customerId: string) {
    const res = await db.query(
      `SELECT o.*, p.display_name as pharmacy_name, p.address_line as pharmacy_address,
              (
                SELECT p2.status
                FROM prescriptions p2
                WHERE p2.order_id = o.id
                ORDER BY p2.created_at DESC
                LIMIT 1
              ) as latest_prescription_status,
              (
                SELECT p2.review_note
                FROM prescriptions p2
                WHERE p2.order_id = o.id
                ORDER BY p2.created_at DESC
                LIMIT 1
              ) as latest_prescription_note,
              (
                SELECT p3.status
                FROM payments p3
                WHERE p3.order_id = o.id
                ORDER BY p3.created_at DESC
                LIMIT 1
              ) as payment_status,
              (
                SELECT p3.provider_reference
                FROM payments p3
                WHERE p3.order_id = o.id
                ORDER BY p3.created_at DESC
                LIMIT 1
              ) as payment_reference
       FROM orders o
       JOIN pharmacies p ON p.id = o.pharmacy_id
       WHERE o.customer_id = $1
       ORDER BY o.created_at DESC`,
      [customerId]
    );
    return res.rows;
  }

  public static async listPharmacyOrders(pharmacyId: string, status?: OrderStatus) {
    let sql = `SELECT o.*, u.first_name || ' ' || COALESCE(u.last_name, '') as customer_name, u.phone as customer_phone,
               (
                 SELECT p3.status
                 FROM payments p3
                 WHERE p3.order_id = o.id
                 ORDER BY p3.created_at DESC
                 LIMIT 1
               ) as payment_status,
               (
                 SELECT p3.provider_reference
                 FROM payments p3
                 WHERE p3.order_id = o.id
                 ORDER BY p3.created_at DESC
                 LIMIT 1
               ) as payment_reference,
                (
                  SELECT COALESCE(bool_or(m.prescription_required), false)
                  FROM order_items oi2
                  JOIN medicines m ON m.id = oi2.medicine_id
                  WHERE oi2.order_id = o.id
                ) as requires_prescription,
                (
                  SELECT p4.id
                  FROM prescriptions p4
                  WHERE p4.order_id = o.id
                  ORDER BY p4.created_at DESC
                  LIMIT 1
                ) as prescription_id,
                (
                  SELECT p4.status
                  FROM prescriptions p4
                  WHERE p4.order_id = o.id
                  ORDER BY p4.created_at DESC
                  LIMIT 1
                ) as prescription_status,
               (
                 SELECT COALESCE(json_agg(json_build_object(
                   'id', oi.id,
                   'medicine_id', oi.medicine_id,
                   'display_name', oi.display_name,
                   'quantity', oi.quantity,
                   'unit_price_minor', oi.unit_price_minor,
                   'line_total_minor', oi.line_total_minor
                 )), '[]'::json)
                 FROM order_items oi
                 WHERE oi.order_id = o.id
               ) as items
               FROM orders o
               JOIN users u ON u.id = o.customer_id
               WHERE o.pharmacy_id = $1`;
    const params: any[] = [pharmacyId];

    if (status) {
      params.push(status);
      sql += ` AND o.status = $${params.length}`;
    }

    sql += ` ORDER BY o.created_at DESC`;
    const res = await db.query(sql, params);
    return res.rows;
  }

  /**
   * Automatically sweeps PENDING orders that have exceeded their response window.
   * Transitions status to EXPIRED and records audit & notification events.
   */
  public static async sweepExpiredOrders(): Promise<number> {
    const expiredOrders = await db.query<Order>(
      `SELECT id, order_number, customer_id, pharmacy_id
       FROM orders
       WHERE status = 'PENDING' AND expires_at <= CURRENT_TIMESTAMP`
    );

    let count = 0;
    for (const order of expiredOrders.rows) {
      await db.transaction(async (tx) => {
        const orderLock = await tx.query<Order>(
          `SELECT id, order_number, customer_id, pharmacy_id, status FROM orders WHERE id = $1 FOR UPDATE`,
          [order.id]
        );
        if (orderLock.rowCount === 0 || orderLock.rows[0].status !== 'PENDING') return;

        await tx.query(
          `UPDATE orders SET status = 'EXPIRED', updated_at = CURRENT_TIMESTAMP WHERE id = $1 AND status = 'PENDING'`,
          [order.id]
        );
        await AuditService.recordEvent({
          actorUserId: null,
          pharmacyId: order.pharmacy_id,
          eventType: 'ORDER_EXPIRED',
          entityType: 'ORDER',
          entityId: order.id,
          metadata: { order_number: order.order_number, reason: 'Response window timeout' },
          client: tx,
        });
        await NotificationService.queueNotification({
          userId: order.customer_id,
          type: 'ORDER_EXPIRED',
          channel: 'IN_APP',
          referenceType: 'ORDER',
          referenceId: order.id,
          client: tx,
        });
        count++;
      });
    }
    return count;
  }

  /**
   * Automatically sweeps active stock reservations that have exceeded their 2-hour hold window.
   * Releases stock back to inventory and marks reservation EXPIRED.
   */
  public static async sweepExpiredReservations(): Promise<number> {
    const expiredRes = await db.query<Reservation>(
      `SELECT r.id, r.order_id, r.inventory_id, r.quantity
       FROM reservations r
       WHERE r.status = 'ACTIVE' AND r.expires_at <= CURRENT_TIMESTAMP`
    );

    let count = 0;
    for (const r of expiredRes.rows) {
      await db.transaction(async (tx) => {
        const updateRes = await tx.query(
          `UPDATE reservations SET status = 'EXPIRED', released_at = CURRENT_TIMESTAMP WHERE id = $1 AND status = 'ACTIVE'`,
          [r.id]
        );
        if (updateRes.rowCount === 0) return;

        const invRes = await tx.query<Inventory>(
          `SELECT * FROM inventory WHERE id = $1 FOR UPDATE`,
          [r.inventory_id]
        );
        if (invRes.rowCount > 0) {
          const inv = invRes.rows[0];
          const newReserved = Math.max(0, inv.reserved_quantity - r.quantity);
          const newAvailable = Math.max(0, inv.observed_quantity - newReserved);
          const newEval = AvailabilityEngine.evaluate({
            sourceType: inv.source_type,
            observedQuantity: inv.observed_quantity,
            reservedQuantity: newReserved,
            observedAt: inv.observed_at,
            confirmedAt: inv.confirmed_at,
          });
          await tx.query(
            `UPDATE inventory SET reserved_quantity = $1, available_quantity = $2, availability_state = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4`,
            [newReserved, newAvailable, newEval.state, inv.id]
          );
        }
        count++;
      });
    }
    return count;
  }

  /**
   * Pharmacy staff proposes transferring a PENDING order to a verified sister branch
   * in the same organization that carries all items. Customer must approve before moving.
   */
  public static async proposeTransfer(
    orderId: string,
    fromPharmacyId: string,
    targetPharmacyId: string,
    actorUserId: string,
    correlationId?: string
  ): Promise<Order> {
    if (!targetPharmacyId || targetPharmacyId === fromPharmacyId) {
      throw new ValidationError('Select a different sister branch to transfer this order.');
    }

    const orderRes = await db.query(
      `SELECT * FROM orders WHERE id = $1 AND pharmacy_id = $2`,
      [orderId, fromPharmacyId]
    );
    if (orderRes.rowCount === 0) throw new NotFoundError('Order');
    const order = orderRes.rows[0];
    if (order.status !== 'PENDING') {
      throw new OrderNotAcceptableError('Only PENDING orders can be proposed for branch transfer.');
    }

    const branchesRes = await db.query(
      `SELECT id, display_name, organization_id, verification_status
       FROM pharmacies WHERE id IN ($1, $2)`,
      [fromPharmacyId, targetPharmacyId]
    );
    const fromBranch = branchesRes.rows.find((b) => b.id === fromPharmacyId);
    const targetBranch = branchesRes.rows.find((b) => b.id === targetPharmacyId);
    if (!targetBranch || targetBranch.verification_status !== 'VERIFIED') {
      throw new ValidationError('Target branch must be a verified pharmacy.');
    }
    if (!fromBranch?.organization_id || fromBranch.organization_id !== targetBranch.organization_id) {
      throw new ForbiddenError('Orders can only be transferred between branches in the same organization.');
    }

    const itemsRes = await db.query(`SELECT medicine_id, quantity FROM order_items WHERE order_id = $1`, [orderId]);
    for (const item of itemsRes.rows) {
      const invRes = await db.query(
        `SELECT available_quantity FROM inventory
         WHERE pharmacy_id = $1 AND medicine_id = $2 AND status = 'ACTIVE'`,
        [targetPharmacyId, item.medicine_id]
      );
      if (invRes.rowCount === 0 || Number(invRes.rows[0].available_quantity) < Number(item.quantity)) {
        throw new ValidationError('Target sister branch does not have sufficient stock for all items in this order.');
      }
    }

    const updated = await db.query(
      `UPDATE orders
       SET transfer_target_pharmacy_id = $1,
           transfer_proposed_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [targetPharmacyId, orderId]
    );

    await AuditService.recordEvent({
      actorUserId,
      pharmacyId: fromPharmacyId,
      eventType: 'ORDER_TRANSFER_PROPOSED',
      entityType: 'ORDER',
      entityId: orderId,
      correlationId,
      metadata: { target_pharmacy_id: targetPharmacyId },
    });

    await NotificationService.queueNotification({
      userId: order.customer_id,
      type: 'ORDER_TRANSFER_PROPOSED',
      referenceType: 'ORDER',
      referenceId: orderId,
    }).catch(() => {});

    return updated.rows[0];
  }

  /**
   * Customer accepts or declines a proposed sister-branch transfer.
   */
  public static async respondToTransfer(
    orderId: string,
    customerId: string,
    accept: boolean,
    correlationId?: string
  ): Promise<Order> {
    const orderRes = await db.query(
      `SELECT * FROM orders WHERE id = $1 AND customer_id = $2`,
      [orderId, customerId]
    );
    if (orderRes.rowCount === 0) throw new NotFoundError('Order');
    const order = orderRes.rows[0];
    if (order.status !== 'PENDING' || !order.transfer_target_pharmacy_id) {
      throw new ValidationError('No pending branch transfer proposal found for this order.');
    }

    if (!accept) {
      await db.query(
        `UPDATE orders SET transfer_target_pharmacy_id = NULL, transfer_proposed_at = NULL WHERE id = $1`,
        [orderId]
      );
      await AuditService.recordEvent({
        actorUserId: customerId,
        pharmacyId: order.pharmacy_id,
        eventType: 'ORDER_TRANSFER_DECLINED',
        entityType: 'ORDER',
        entityId: orderId,
        correlationId,
        metadata: { declined_target_pharmacy_id: order.transfer_target_pharmacy_id },
      });
      return await this.updateOrderStatus(orderId, 'CANCELLED', customerId, undefined, 'CUSTOMER');
    }

    const targetPharmacyId = order.transfer_target_pharmacy_id;
    const updated = await db.query(
      `UPDATE orders
       SET pharmacy_id = $1,
           transfer_target_pharmacy_id = NULL,
           transfer_proposed_at = NULL,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [targetPharmacyId, orderId]
    );

    await AuditService.recordEvent({
      actorUserId: customerId,
      pharmacyId: targetPharmacyId,
      eventType: 'ORDER_TRANSFER_ACCEPTED',
      entityType: 'ORDER',
      entityId: orderId,
      correlationId,
      metadata: { from_pharmacy_id: order.pharmacy_id, to_pharmacy_id: targetPharmacyId },
    });

    const staffRes = await db.query(
      `SELECT user_id FROM pharmacy_users WHERE pharmacy_id = $1 AND status = 'ACTIVE'`,
      [targetPharmacyId]
    );
    for (const staff of staffRes.rows) {
      await NotificationService.queueNotification({
        userId: staff.user_id,
        type: 'ORDER_TRANSFERRED_IN',
        referenceType: 'ORDER',
        referenceId: orderId,
      }).catch(() => {});
    }

    return updated.rows[0];
  }
}

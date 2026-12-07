import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../backend/app.js';
import { seedDatabase } from '../backend/database/seed.js';
import { IntegrationService } from '../backend/modules/integration/integration.service.js';
import { NotificationService } from '../backend/modules/notification/notification.service.js';
import { db } from '../backend/database/connection.js';

const app = createApp();
let customerToken = '';
let platformToken = '';
let orderId = '';

beforeAll(async () => {
  await seedDatabase();
  const login = await request(app).post('/v1/auth/login').send({
    identifier: 'kwame.customer@gmail.com',
    password: 'Password123!',
  });
  customerToken = login.body.data.token;
  const platformLogin = await request(app).post('/v1/auth/login').send({
    identifier: 'ops@pharmalink.gh',
    password: 'Password123!',
  });
  platformToken = platformLogin.body.data.token;
  const order = await request(app).post('/v1/orders')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({
      pharmacy_id: 'e1111111-1111-1111-1111-111111111111',
      fulfillment_type: 'PICKUP',
      items: [{ medicine_id: 'a1111111-1111-1111-1111-111111111111', quantity: 1 }],
    });
  orderId = order.body.data.id;
});

describe('owned commerce and integration contracts', () => {
  it('supports owned in-app notifications with read state', async () => {
    const notifications = await request(app)
      .get('/v1/notifications')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(notifications.status).toBe(200);
    const submitted = notifications.body.data.find((item: any) =>
      item.type === 'ORDER_SUBMITTED' && item.reference_id === orderId
    );
    expect(submitted).toBeDefined();
    expect(submitted.channel).toBe('IN_APP');
    expect(submitted.read_at).toBeNull();

    const marked = await request(app)
      .patch(`/v1/notifications/${submitted.id}/read`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(marked.status).toBe(200);
    expect(marked.body.data.read_at).not.toBeNull();
  });

  it('persists browser notification opt-in for the signed-in customer only', async () => {
    const initial = await request(app)
      .get('/v1/notifications/preferences')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(initial.status).toBe(200);
    expect(initial.body.data.browser_push_enabled).toBe(false);

    const updated = await request(app)
      .patch('/v1/notifications/preferences')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ browser_push_enabled: true });
    expect(updated.status).toBe(200);
    expect(updated.body.data.browser_push_enabled).toBe(true);

    const persisted = await request(app)
      .get('/v1/notifications/preferences')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(persisted.body.data.browser_push_enabled).toBe(true);

    const invalid = await request(app)
      .patch('/v1/notifications/preferences')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ browser_push_enabled: 'yes' });
    expect(invalid.status).toBe(422);

    const nonCustomer = await request(app)
      .get('/v1/notifications/preferences')
      .set('Authorization', `Bearer ${platformToken}`);
    expect(nonCustomer.status).toBe(403);
  });

  it('keeps payment initiation idempotent and explicitly pending without a provider', async () => {
    const first = await request(app)
      .post(`/v1/payments/orders/${orderId}/payments`)
      .set('Authorization', `Bearer ${customerToken}`)
      .set('Idempotency-Key', 'commerce-test-payment-1');
    const second = await request(app)
      .post(`/v1/payments/orders/${orderId}/payments`)
      .set('Authorization', `Bearer ${customerToken}`)
      .set('Idempotency-Key', 'commerce-test-payment-1');

    expect(first.status).toBe(201);
    expect(first.body.data.status).toBe('PENDING');
    expect(first.body.data.provider).toBe('unavailable');
    expect(second.body.data.id).toBe(first.body.data.id);

    const concurrent = await Promise.all([
      request(app)
        .post(`/v1/payments/orders/${orderId}/payments`)
        .set('Authorization', `Bearer ${customerToken}`)
        .set('Idempotency-Key', 'commerce-test-payment-concurrent'),
      request(app)
        .post(`/v1/payments/orders/${orderId}/payments`)
        .set('Authorization', `Bearer ${customerToken}`)
        .set('Idempotency-Key', 'commerce-test-payment-concurrent'),
    ]);
    expect(concurrent[0].body.data.id).toBe(concurrent[1].body.data.id);
  });

  it('rejects unverifiable payment webhooks', async () => {
    const response = await request(app)
      .post('/v1/payments/webhooks/unavailable')
      .send({ provider_reference: 'missing', status: 'SUCCESS' });
    expect(response.status).toBe(403);
  });

  it('queues notifications and records provider failures instead of claiming delivery', async () => {
    const id = await NotificationService.queueNotification({
      userId: 'c0000000-0000-0000-0000-000000000006',
      type: 'COMMERCE_TEST',
      referenceType: 'ORDER',
      referenceId: orderId,
    });
    const duplicateId = await NotificationService.queueNotification({
      userId: 'c0000000-0000-0000-0000-000000000006',
      type: 'COMMERCE_TEST',
      referenceType: 'ORDER',
      referenceId: orderId,
    });
    expect(duplicateId).toBe(id);
    const notification = await NotificationService.dispatch(id);
    expect(notification.status).toBe('FAILED');
    expect(notification.provider_message_id).toBeNull();
    expect(notification.last_error).toContain('provider');
  });

  it('parses quoted CSV fields and exposes completed sync history', async () => {
    const rows = IntegrationService.parseCSV(
      'Medicine Name,Quantity,Unit Price,SKU\n"Paracetamol, 500mg",2,12.50,"SKU-1"'
    );
    expect(rows).toEqual([{
      medicine_name: 'Paracetamol, 500mg',
      quantity: '2',
      unit_price: '12.50',
      external_product_id: 'SKU-1',
    }]);

    const result = await IntegrationService.processFileImport(
      'e1111111-1111-1111-1111-111111111111',
      [{ medicine_name: 'Paracetamol 500mg', quantity: 2, unit_price: 12.5, external_product_id: 'SKU-2' }],
      'c0000000-0000-0000-0000-000000000002'
    );
    const history = await IntegrationService.getSyncHistory('e1111111-1111-1111-1111-111111111111');
    expect(result.status).toBe('SUCCESS');
    expect(history.some((item) => item.id === result.sync_id && item.status === 'SUCCESS')).toBe(true);
  });

  it('keeps pharmacy onboarding pending and does not create a privileged public registration role', async () => {
    const email = `commerce-${Date.now()}@example.com`;
    const registration = await request(app).post('/v1/auth/register').send({
      first_name: 'Pilot',
      email,
      password: 'Password123!',
      role: 'PHARMACY_ADMIN',
    });
    expect(registration.status).toBe(422);

    const customer = await request(app).post('/v1/auth/register').send({
      first_name: 'Pilot',
      email: `customer-${Date.now()}@example.com`,
      password: 'Password123!',
    });
    expect(customer.status).toBe(201);
    expect(customer.body.data.user.role).toBe('CUSTOMER');
  });

  it('lets platform operations review demo pharmacies through protected verification workflow', async () => {
    const forbidden = await request(app)
      .get('/v1/platform/pharmacies');
    expect(forbidden.status).toBe(401);

    const platformLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'ops@pharmalink.gh',
      password: 'Password123!',
    });
    expect(platformLogin.status).toBe(200);
    const demoPlatformToken = platformLogin.body.data.token;

    const list = await request(app)
      .get('/v1/platform/pharmacies')
      .set('Authorization', `Bearer ${demoPlatformToken}`);
    expect(list.status).toBe(200);
    expect(list.body.data.some((pharmacy: any) => pharmacy.verification_status === 'PENDING')).toBe(true);

    const update = await request(app)
      .patch('/v1/platform/pharmacies/e5555555-5555-5555-5555-555555555555/verification')
      .set('Authorization', `Bearer ${demoPlatformToken}`)
      .send({ verification_status: 'VERIFIED' });
    expect(update.status).toBe(200);
    expect(update.body.data.verification_status).toBe('VERIFIED');

    const audit = await request(app)
      .get('/v1/platform/audit?limit=10')
      .set('Authorization', `Bearer ${demoPlatformToken}`);
    expect(audit.status).toBe(200);
    expect(audit.body.data.some((event: any) => event.event_type === 'PHARMACY_VERIFICATION_UPDATED')).toBe(true);
  });

  it('automatically processes a refund reversal when a paid order is rejected by the pharmacy', async () => {
    // 1. Customer creates an order
    const orderRes = await request(app).post('/v1/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        pharmacy_id: 'e1111111-1111-1111-1111-111111111111',
        fulfillment_type: 'PICKUP',
        items: [{ medicine_id: 'a1111111-1111-1111-1111-111111111111', quantity: 2 }],
      });
    expect(orderRes.status).toBe(201);
    const paidOrderId = orderRes.body.data.id;

    // 2. Customer pays online (simulated successful payment)
    const paymentRes = await request(app)
      .post(`/v1/payments/orders/${paidOrderId}/payments`)
      .set('Authorization', `Bearer ${customerToken}`)
      .set('Idempotency-Key', `pay-reject-test-${Date.now()}`);
    expect(paymentRes.status).toBe(201);
    const paymentId = paymentRes.body.data.id;

    // Mark payment SUCCESS
    await db.query(`UPDATE payments SET status = 'SUCCESS' WHERE id = $1`, [paymentId]);

    // 3. Pharmacy staff logs in and rejects the order
    const pharmLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'admin@eastlegonrx.gh',
      password: 'Password123!',
    });
    expect(pharmLogin.status).toBe(200);
    const pharmToken = pharmLogin.body.data.token;

    const rejectRes = await request(app)
      .post(`/v1/pharmacy/orders/${paidOrderId}/reject`)
      .set('Authorization', `Bearer ${pharmToken}`)
      .send({ rejection_reason: 'Out of physical stock' });

    expect(rejectRes.status).toBe(200);
    expect(rejectRes.body.data.status).toBe('REJECTED');

    // 4. Verify payment status was automatically transitioned to REFUNDED
    const paymentCheck = await db.query(`SELECT status FROM payments WHERE id = $1`, [paymentId]);
    expect(paymentCheck.rows[0].status).toBe('REFUNDED');

    // 5. Verify customer order list returns REFUNDED payment status
    const customerOrders = await request(app)
      .get('/v1/orders')
      .set('Authorization', `Bearer ${customerToken}`);
    const foundOrder = customerOrders.body.data.find((o: any) => o.id === paidOrderId);
    expect(foundOrder).toBeDefined();
    expect(foundOrder.status).toBe('REJECTED');
    expect(foundOrder.payment_status).toBe('REFUNDED');
  });

  it('supports cross-platform cart CRUD with authoritative pricing and user isolation', async () => {
    await request(app)
      .delete('/v1/cart')
      .set('Authorization', `Bearer ${customerToken}`);

    // Invalid quantity rejected
    const invalidQty = await request(app)
      .post('/v1/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        medicine_id: 'a1111111-1111-1111-1111-111111111111',
        pharmacy_id: 'e1111111-1111-1111-1111-111111111111',
        quantity: 0,
      });
    expect(invalidQty.status).toBe(422);

    // Client-supplied unit_price_minor tampering is ignored in favor of inventory price
    const added = await request(app)
      .post('/v1/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        medicine_id: 'a1111111-1111-1111-1111-111111111111',
        pharmacy_id: 'e1111111-1111-1111-1111-111111111111',
        quantity: 2,
        unit_price_minor: 1,
      });
    expect(added.status).toBe(201);
    expect(added.body.data.id).toBeTruthy();
    expect(added.body.data.quantity).toBe(2);
    expect(added.body.data.unit_price_minor).toBeGreaterThan(1);

    const cartItemId = added.body.data.id;

    // GET /cart joins medicine & pharmacy metadata
    const listRes = await request(app)
      .get('/v1/cart')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBe(1);
    expect(listRes.body.data[0].generic_name).toBeTruthy();
    expect(listRes.body.data[0].pharmacy_name).toBeTruthy();
    expect(typeof listRes.body.data[0].prescription_required).toBe('boolean');

    // Another user cannot update or delete this customer's cart item
    const crossUserPatch = await request(app)
      .patch(`/v1/cart/${cartItemId}`)
      .set('Authorization', `Bearer ${platformToken}`)
      .send({ quantity: 5 });
    expect(crossUserPatch.status).toBe(404);

    // Owner updates quantity cleanly
    const patchRes = await request(app)
      .patch(`/v1/cart/${cartItemId}`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ quantity: 3 });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.quantity).toBe(3);

    // Owner deletes item
    const delRes = await request(app)
      .delete(`/v1/cart/${cartItemId}`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.data.removed).toBe(true);
  });

  it('supports organization linking and customer-consented sister-branch order transfer', async () => {
    const orgRes = await request(app)
      .post('/v1/platform/organizations')
      .set('Authorization', `Bearer ${platformToken}`)
      .send({ name: 'Accra Health Chain' });
    expect(orgRes.status).toBe(201);
    const orgId = orgRes.body.data.id;

    const eastLegonId = 'e1111111-1111-1111-1111-111111111111';
    const osuId = 'e2222222-2222-2222-2222-222222222222';
    const airportId = 'e3333333-3333-3333-3333-333333333333';

    const link1 = await request(app)
      .patch(`/v1/platform/pharmacies/${eastLegonId}/organization`)
      .set('Authorization', `Bearer ${platformToken}`)
      .send({ organization_id: orgId });
    expect(link1.status).toBe(200);

    const link2 = await request(app)
      .patch(`/v1/platform/pharmacies/${osuId}/organization`)
      .set('Authorization', `Bearer ${platformToken}`)
      .send({ organization_id: orgId });
    expect(link2.status).toBe(200);

    // Create a fresh PENDING order at East Legon
    const orderRes = await request(app)
      .post('/v1/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        pharmacy_id: eastLegonId,
        fulfillment_type: 'PICKUP',
        items: [{ medicine_id: 'a1111111-1111-1111-1111-111111111111', quantity: 1 }],
      });
    expect(orderRes.status).toBe(201);
    const transferOrderId = orderRes.body.data.id;

    const pharmLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'admin@eastlegonrx.gh',
      password: 'Password123!',
    });
    const pharmToken = pharmLogin.body.data.token;

    // Cross-org transfer to unlinked Airport branch is forbidden
    const crossOrg = await request(app)
      .post(`/v1/pharmacy/orders/${transferOrderId}/propose-transfer`)
      .set('Authorization', `Bearer ${pharmToken}`)
      .send({ target_pharmacy_id: airportId });
    expect(crossOrg.status).toBe(403);

    // Propose transfer to sister Osu branch
    const proposeRes = await request(app)
      .post(`/v1/pharmacy/orders/${transferOrderId}/propose-transfer`)
      .set('Authorization', `Bearer ${pharmToken}`)
      .send({ target_pharmacy_id: osuId });
    expect(proposeRes.status).toBe(200);
    expect(proposeRes.body.data.transfer_target_pharmacy_id).toBe(osuId);

    // Customer accepts transfer
    const acceptRes = await request(app)
      .post(`/v1/orders/${transferOrderId}/respond-transfer`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ accept: true });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.data.pharmacy_id).toBe(osuId);
    expect(acceptRes.body.data.transfer_target_pharmacy_id).toBeNull();
  });

  it('supports forgot-password and reset-password with 6-digit code', async () => {
    const forgotRes = await request(app)
      .post('/v1/auth/forgot-password')
      .send({ identifier: 'kwame.customer@gmail.com' });
    expect(forgotRes.status).toBe(200);
    const code = forgotRes.body.data.dev_code;
    expect(code).toMatch(/^\d{6}$/);

    const resetRes = await request(app)
      .post('/v1/auth/reset-password')
      .send({
        identifier: 'kwame.customer@gmail.com',
        code,
        new_password: 'NewPassword123!',
      });
    expect(resetRes.status).toBe(200);
    expect(resetRes.body.data.success).toBe(true);

    const loginNew = await request(app)
      .post('/v1/auth/login')
      .send({ identifier: 'kwame.customer@gmail.com', password: 'NewPassword123!' });
    expect(loginNew.status).toBe(200);
  });
});

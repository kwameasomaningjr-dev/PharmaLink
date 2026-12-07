import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../backend/app.js';
import { assertSecurityConfiguration } from '../backend/common/middleware.js';
import { db } from '../backend/database/connection.js';
import { seedDatabase } from '../backend/database/seed.js';
import { PaymentService } from '../backend/modules/payment/payment.service.js';
import { PaystackProvider } from '../backend/modules/payment/providers/paystack.provider.js';
import { v4 as uuidv4 } from 'uuid';
import { PrivateStorage } from '../backend/common/object-storage.js';
import { PrescriptionService } from '../backend/modules/prescription/prescription.service.js';

const app = createApp();
let customerToken = '';
let orderId = '';

beforeAll(async () => {
  await seedDatabase();
  const login = await request(app).post('/v1/auth/login').send({
    identifier: 'kwame.customer@gmail.com',
    password: 'Password123!',
  });
  expect(login.status).toBe(200);
  customerToken = login.body.data.token;

  const orderRes = await request(app)
    .post('/v1/orders')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({
      pharmacy_id: 'e1111111-1111-1111-1111-111111111111',
      fulfillment_type: 'PICKUP',
      items: [{ medicine_id: 'a1111111-1111-1111-1111-111111111111', quantity: 1 }],
    });
  expect(orderRes.status).toBe(201);
  orderId = orderRes.body.data.id;
});

describe('security and production readiness guards', () => {
  it('fails closed in production when JWT_SECRET is missing, short, or uses the dev default', () => {
    const prevEnv = process.env.NODE_ENV;
    const prevSecret = process.env.JWT_SECRET;
    try {
      process.env.NODE_ENV = 'production';

      delete process.env.JWT_SECRET;
      expect(() => assertSecurityConfiguration()).toThrow(/JWT_SECRET/);

      process.env.JWT_SECRET = 'too-short-secret';
      expect(() => assertSecurityConfiguration()).toThrow(/JWT_SECRET/);

      process.env.JWT_SECRET = 'pharmalink_dev_jwt_secret_key_change_in_production_min_32_chars';
      expect(() => assertSecurityConfiguration()).toThrow(/JWT_SECRET/);

      process.env.JWT_SECRET = 'production_unique_32_plus_char_signing_secret_value_12345';
      expect(() => assertSecurityConfiguration()).not.toThrow();
    } finally {
      process.env.NODE_ENV = prevEnv;
      if (prevSecret === undefined) delete process.env.JWT_SECRET;
      else process.env.JWT_SECRET = prevSecret;
    }
  });

  it('skips demo user seeding in production unless ALLOW_DEMO_SEED=true', async () => {
    const prevEnv = process.env.NODE_ENV;
    const prevAllow = process.env.ALLOW_DEMO_SEED;
    const prevEmbedded = process.env.ALLOW_EMBEDDED_DB_IN_PROD;
    const querySpy = vi.spyOn(db, 'query');
    const execSpy = vi.spyOn(db, 'exec');
    try {
      process.env.NODE_ENV = 'production';
      process.env.ALLOW_EMBEDDED_DB_IN_PROD = 'true';
      delete process.env.ALLOW_DEMO_SEED;

      await seedDatabase(true);

      const userInserts = querySpy.mock.calls.filter(([sql]) =>
        typeof sql === 'string' && sql.includes('INSERT INTO users')
      );
      const userDeletes = execSpy.mock.calls.filter(([sql]) =>
        typeof sql === 'string' && sql.includes('DELETE FROM users')
      );
      expect(userInserts).toHaveLength(0);
      expect(userDeletes).toHaveLength(0);
    } finally {
      querySpy.mockRestore();
      execSpy.mockRestore();
      process.env.NODE_ENV = prevEnv;
      if (prevAllow === undefined) delete process.env.ALLOW_DEMO_SEED;
      else process.env.ALLOW_DEMO_SEED = prevAllow;
      if (prevEmbedded === undefined) delete process.env.ALLOW_EMBEDDED_DB_IN_PROD;
      else process.env.ALLOW_EMBEDDED_DB_IN_PROD = prevEmbedded;
    }
  });

  it('refuses Paystack mock simulation in production without a live secret key', async () => {
    const prevEnv = process.env.NODE_ENV;
    try {
      process.env.NODE_ENV = 'production';
      const provider = new PaystackProvider('mock_test_key', 'pk_live_placeholder');

      await expect(
        provider.initiate({
          paymentId: 'pay-1',
          amountMinor: 2500,
          currency: 'GHS',
          orderId: 'ord-1',
        })
      ).rejects.toThrow(/PAYSTACK_SECRET_KEY/);

      await expect(provider.verifyTransaction('PL_PAY_123')).rejects.toThrow(/PAYSTACK_SECRET_KEY/);
      await expect(provider.refund('PL_PAY_123', 2500)).rejects.toThrow(/PAYSTACK_SECRET_KEY/);
    } finally {
      process.env.NODE_ENV = prevEnv;
    }
  });

  it('validates payment amount, currency, and ownership during verification', async () => {
    const originalProvider = PaymentService.getProvider();
    try {
      let stubAmount = 100; // Deliberately wrong underpayment
      let stubCurrency = 'GHS';
      PaymentService.setProvider({
        name: 'paystack',
        getPublicKey: () => 'pk_live_configured_from_server',
        async initiate({ paymentId }) {
          return {
            status: 'PENDING',
            providerReference: `REF_${paymentId}`,
            authorizationUrl: 'https://checkout.paystack.com/test',
          };
        },
        verifyWebhook() {
          return false;
        },
        async verifyTransaction() {
          return {
            status: 'SUCCESS',
            amount: stubAmount,
            currency: stubCurrency,
            raw: {},
          };
        },
      } as any);

      const initRes = await request(app)
        .post(`/v1/payments/orders/${orderId}/payments`)
        .set('Authorization', `Bearer ${customerToken}`)
        .set('Idempotency-Key', `sec-pay-${Date.now()}`);

      expect(initRes.status).toBe(201);
      expect(initRes.body.data.public_key).toBe('pk_live_configured_from_server');
      const ref = initRes.body.data.provider_reference;
      const expectedMinor = Number(initRes.body.data.amount_minor);

      // 1. Rejects unknown reference
      const unknownRes = await request(app)
        .post('/v1/payments/verify')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ reference: 'UNKNOWN_REF_999' });
      expect(unknownRes.status).toBe(404);

      // 2. Rejects tampered/underpaid amount
      const mismatchRes = await request(app)
        .post('/v1/payments/verify')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ reference: ref });
      expect(mismatchRes.status).toBe(409);
      expect(mismatchRes.body.error.code).toBe('PAYMENT_AMOUNT_MISMATCH');

      // 3. Rejects mismatched currency
      stubAmount = expectedMinor;
      stubCurrency = 'USD';
      const currencyMismatchRes = await request(app)
        .post('/v1/payments/verify')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ reference: ref });
      expect(currencyMismatchRes.status).toBe(409);

      // 4. Succeeds when exact amount & currency match
      stubCurrency = 'GHS';
      const okRes = await request(app)
        .post('/v1/payments/verify')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ reference: ref });
      expect(okRes.status).toBe(200);
      expect(okRes.body.data.status).toBe('SUCCESS');
    } finally {
      PaymentService.setProvider(originalProvider);
    }
  });

  it('rate limits excessive authentication attempts when enabled', async () => {
    const prevFlag = process.env.TEST_RATE_LIMIT;
    const prevMax = process.env.AUTH_RATE_LIMIT_MAX;
    try {
      process.env.TEST_RATE_LIMIT = 'true';
      process.env.AUTH_RATE_LIMIT_MAX = '2';
      const rateLimitedApp = createApp();

      const first = await request(rateLimitedApp).post('/v1/auth/login').send({
        identifier: 'kwame.customer@gmail.com',
        password: 'wrong-password',
      });
      const second = await request(rateLimitedApp).post('/v1/auth/login').send({
        identifier: 'kwame.customer@gmail.com',
        password: 'wrong-password',
      });
      const third = await request(rateLimitedApp).post('/v1/auth/login').send({
        identifier: 'kwame.customer@gmail.com',
        password: 'wrong-password',
      });

      expect(first.status).toBe(401);
      expect(second.status).toBe(401);
      expect(third.status).toBe(429);
      expect(third.body.error.code).toBe('RATE_LIMITED');
    } finally {
      if (prevFlag === undefined) delete process.env.TEST_RATE_LIMIT;
      else process.env.TEST_RATE_LIMIT = prevFlag;
      if (prevMax === undefined) delete process.env.AUTH_RATE_LIMIT_MAX;
      else process.env.AUTH_RATE_LIMIT_MAX = prevMax;
    }
  });

  it('uses valid PWA manifest shortcuts, real PNG icons, and contains no hardcoded Paystack keys in frontend source', () => {
    const manifestPath = path.resolve(process.cwd(), 'frontend/public/manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const shortcutUrls = (manifest.shortcuts || []).map((s: any) => s.url);

    expect(shortcutUrls).toEqual(['/medicines', '/pharmacies', '/prescriptions']);

    const icons = manifest.icons || [];
    expect(icons.length).toBeGreaterThanOrEqual(2);
    for (const icon of icons) {
      const iconPath = path.resolve(process.cwd(), 'frontend/public', String(icon.src).replace(/^\/+/, ''));
      expect(fs.existsSync(iconPath)).toBe(true);
      const buf = fs.readFileSync(iconPath);
      expect(buf.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      const [expectedW, expectedH] = String(icon.sizes).split('x').map(Number);
      expect(buf.readUInt32BE(16)).toBe(expectedW);
      expect(buf.readUInt32BE(20)).toBe(expectedH);
    }

    const appJsxPath = path.resolve(process.cwd(), 'frontend/src/App.jsx');
    const appJsx = fs.readFileSync(appJsxPath, 'utf8');
    expect(appJsx).not.toMatch(/pk_(test|live)_[a-zA-Z0-9]+/);
    expect(appJsx).not.toMatch(/sk_(test|live)_[a-zA-Z0-9]+/);
  });

  it('enforces WCAG 2.1/2.2 AA digital accessibility invariants across styles and modal structures', () => {
    const cssPath = path.resolve(process.cwd(), 'frontend/src/styles/app.css');
    const css = fs.readFileSync(cssPath, 'utf8');

    // 1. Skip link styles and sr-only classes exist
    expect(css).toContain('.skip-link');
    expect(css).toContain('.sr-only');

    // 2. Text muted contrast complies with WCAG AA (Slate 600 #475569)
    expect(css).toMatch(/--text-muted:\s*#475569;/);

    // 3. App.jsx contains skip navigation target and landmark anchoring
    const appJsxPath = path.resolve(process.cwd(), 'frontend/src/App.jsx');
    const appJsx = fs.readFileSync(appJsxPath, 'utf8');
    expect(appJsx).toContain('href="#main-content"');
    expect(appJsx).toContain('className="skip-link"');
    expect(appJsx).toContain('id="main-content"');

    // 4. Keyboard Escape listener exists in App.jsx
    expect(appJsx).toContain("e.key === 'Escape'");

    // 5. App.jsx modal cards declare role="dialog" and aria-modal="true"
    expect(appJsx).toContain('role="dialog"');
    expect(appJsx).toContain('aria-modal="true"');

    // 6. Modal close buttons provide descriptive aria-label
    const modalFiles = [
      'frontend/src/App.jsx',
      'frontend/src/components/CustomerOrdersModal.jsx',
      'frontend/src/components/MedicineDetailModal.jsx',
      'frontend/src/components/MoMoCheckoutModal.jsx',
      'frontend/src/components/PrescriptionWorkspaceModal.jsx',
    ];

    for (const file of modalFiles) {
      const content = fs.readFileSync(path.resolve(process.cwd(), file), 'utf8');
      expect(content).toContain('className="modal-close"');
      expect(content).toMatch(/aria-label="Close /);
    }
  });

  it('prohibits pharmacy staff from self-verifying or mutating regulatory fields via PATCH /v1/pharmacies/me', async () => {
    const staffLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'admin@eastlegonrx.gh',
      password: 'Password123!',
    });
    expect(staffLogin.status).toBe(200);
    const staffToken = staffLogin.body.data.token;

    // 1. Attempt mass-assignment of verification_status
    const tamperStatusRes = await request(app)
      .patch('/v1/pharmacies/me')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ verification_status: 'VERIFIED' });

    expect(tamperStatusRes.status).toBe(422);
    expect(tamperStatusRes.body.error.message).toMatch(/verification status/i);

    // 2. Attempt license number tampering
    const tamperLicenseRes = await request(app)
      .patch('/v1/pharmacies/me')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ license_number: 'TAMPERED-GHA-LIC-999' });

    expect(tamperLicenseRes.status).toBe(422);
    expect(tamperLicenseRes.body.error.message).toMatch(/license number/i);

    // 3. Legitimate profile update succeeds without modifying regulatory fields
    const validUpdateRes = await request(app)
      .patch('/v1/pharmacies/me')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ display_name: 'East Legon Community Pharmacy Updated' });

    expect(validUpdateRes.status).toBe(200);
    expect(validUpdateRes.body.data.display_name).toBe('East Legon Community Pharmacy Updated');
  });

  it('prevents unauthorized order cancellation (IDOR) across customer and pharmacy boundaries', async () => {
    // 1. Create a second customer (Ama)
    const amaEmail = `ama.security.${Date.now()}@gmail.com`;
    const amaRegister = await request(app).post('/v1/auth/register').send({
      email: amaEmail,
      phone: `+23324${Math.floor(1000000 + Math.random() * 9000000)}`,
      password: 'Password123!',
      first_name: 'Ama',
      last_name: 'Mensah',
    });
    expect(amaRegister.status).toBe(201);
    const amaToken = amaRegister.body.data.token;

    // 2. Create an order owned by Kwame
    const kwameOrderRes = await request(app)
      .post('/v1/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        pharmacy_id: 'e1111111-1111-1111-1111-111111111111',
        fulfillment_type: 'PICKUP',
        items: [{ medicine_id: 'a1111111-1111-1111-1111-111111111111', quantity: 1 }],
      });
    expect(kwameOrderRes.status).toBe(201);
    const targetOrderId = kwameOrderRes.body.data.id;

    // 3. Ama attempts to cancel Kwame's order -> must be rejected with 403 Forbidden
    const idorCancelRes = await request(app)
      .post(`/v1/orders/${targetOrderId}/cancel`)
      .set('Authorization', `Bearer ${amaToken}`)
      .send();

    expect(idorCancelRes.status).toBe(403);
    expect(idorCancelRes.body.error.code).toBe('FORBIDDEN');

    // 4. Kwame legitimately cancels his own PENDING order -> succeeds with 200 OK
    const legitCancelRes = await request(app)
      .post(`/v1/orders/${targetOrderId}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send();

    expect(legitCancelRes.status).toBe(200);
    expect(legitCancelRes.body.data.status).toBe('CANCELLED');
  });

  it('invalidates prior authentication tokens immediately upon password change', async () => {
    const testEmail = `token.revoke.${Date.now()}@gmail.com`;
    const registerRes = await request(app).post('/v1/auth/register').send({
      email: testEmail,
      phone: `+23320${Math.floor(1000000 + Math.random() * 9000000)}`,
      password: 'InitialPassword123!',
      first_name: 'Kofi',
      last_name: 'Tokens',
    });
    expect(registerRes.status).toBe(201);
    const initialToken = registerRes.body.data.token;

    // 1. Initial token is valid
    const initialMeRes = await request(app)
      .get('/v1/auth/me')
      .set('Authorization', `Bearer ${initialToken}`);
    expect(initialMeRes.status).toBe(200);

    // 2. Change password -> returns fresh token
    const changePwdRes = await request(app)
      .post('/v1/auth/change-password')
      .set('Authorization', `Bearer ${initialToken}`)
      .send({
        current_password: 'InitialPassword123!',
        new_password: 'NewStrongPassword123!',
      });
    expect(changePwdRes.status).toBe(200);
    expect(changePwdRes.body.data.token).toBeDefined();
    const freshToken = changePwdRes.body.data.token;

    // 3. Old token must now be rejected with 401 Unauthorized
    const oldTokenRes = await request(app)
      .get('/v1/auth/me')
      .set('Authorization', `Bearer ${initialToken}`);
    expect(oldTokenRes.status).toBe(401);
    expect(oldTokenRes.body.error.code).toBe('UNAUTHORIZED');

    // 4. Fresh token succeeds
    const freshTokenRes = await request(app)
      .get('/v1/auth/me')
      .set('Authorization', `Bearer ${freshToken}`);
    expect(freshTokenRes.status).toBe(200);
    expect(freshTokenRes.body.data.user.email).toBe(testEmail);
  });

  it('enforces strict role and cross-pharmacy boundaries on compliance document streaming', async () => {
    // 1. Log in East Legon Admin (Pharmacy A)
    const eastLegonLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'admin@eastlegonrx.gh',
      password: 'Password123!',
    });
    expect(eastLegonLogin.status).toBe(200);
    const eastLegonAdminToken = eastLegonLogin.body.data.token;

    // 2. Upload a compliance document for East Legon
    const uploadRes = await request(app)
      .post('/v1/pharmacy/compliance-documents')
      .set('Authorization', `Bearer ${eastLegonAdminToken}`)
      .field('document_type', 'FDA_LICENSE')
      .attach('file', Buffer.from('%PDF-1.7\nFDA License East Legon Pharmacy 2026'), {
        filename: 'fda-license.pdf',
        contentType: 'application/pdf',
      });
    expect(uploadRes.status).toBe(201);
    const docId = uploadRes.body.data.id;

    // 3. Customer attempts to access compliance document -> rejected 403
    const customerAccessRes = await request(app)
      .get(`/v1/compliance-documents/${docId}/file`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(customerAccessRes.status).toBe(403);

    // 4. Admin of a DIFFERENT pharmacy (Osu Chemist) attempts to access East Legon's compliance file -> rejected 403
    const osuLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'admin@osuchemist.gh',
      password: 'Password123!',
    });
    expect(osuLogin.status).toBe(200);
    const osuAdminToken = osuLogin.body.data.token;

    const crossPharmacyAccessRes = await request(app)
      .get(`/v1/compliance-documents/${docId}/file`)
      .set('Authorization', `Bearer ${osuAdminToken}`);
    expect(crossPharmacyAccessRes.status).toBe(403);

    // 5. East Legon Admin can stream their own compliance file -> 200 OK
    const ownDocRes = await request(app)
      .get(`/v1/compliance-documents/${docId}/file`)
      .set('Authorization', `Bearer ${eastLegonAdminToken}`);
    expect(ownDocRes.status).toBe(200);

    // 6. Platform Ops can stream the compliance file for review -> 200 OK
    const opsLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'ops@pharmalink.gh',
      password: 'Password123!',
    });
    expect(opsLogin.status).toBe(200);
    const opsToken = opsLogin.body.data.token;

    const opsStreamRes = await request(app)
      .get(`/v1/compliance-documents/${docId}/file`)
      .set('Authorization', `Bearer ${opsToken}`);
    expect(opsStreamRes.status).toBe(200);
  });

  it('enforces patient privacy and active pharmacy tenancy on prescription streaming', async () => {
    // 1. Kwame creates an order directed to East Legon Pharmacy
    const orderRes = await request(app)
      .post('/v1/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        pharmacy_id: 'e1111111-1111-1111-1111-111111111111',
        fulfillment_type: 'PICKUP',
        items: [{ medicine_id: 'a1111111-1111-1111-1111-111111111111', quantity: 1 }],
      });
    expect(orderRes.status).toBe(201);
    const presOrderId = orderRes.body.data.id;

    // 2. Kwame uploads a prescription for the order
    const uploadRes = await request(app)
      .post('/v1/prescriptions')
      .set('Authorization', `Bearer ${customerToken}`)
      .field('order_id', presOrderId)
      .attach('file', Buffer.from('%PDF-1.7\nConfidential Medical Prescription Data'), {
        filename: 'prescription.pdf',
        contentType: 'application/pdf',
      });
    expect(uploadRes.status).toBe(201);
    const prescriptionId = uploadRes.body.data.id;

    // 3. Platform Ops attempts to stream prescription -> rejected 403 (clinical privacy protection)
    const opsLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'ops@pharmalink.gh',
      password: 'Password123!',
    });
    const opsToken = opsLogin.body.data.token;

    const opsPrescriptionRes = await request(app)
      .get(`/v1/prescriptions/${prescriptionId}/file`)
      .set('Authorization', `Bearer ${opsToken}`);
    expect(opsPrescriptionRes.status).toBe(403);
    expect(opsPrescriptionRes.body.error.message).toMatch(/platform operations cannot access prescription/i);

    // 4. A different customer (Abena) attempts to stream Kwame's prescription -> rejected 403
    const abenaLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'abena.customer@yahoo.com',
      password: 'Password123!',
    });
    const abenaToken = abenaLogin.body.data.token;

    const abenaPrescriptionRes = await request(app)
      .get(`/v1/prescriptions/${prescriptionId}/file`)
      .set('Authorization', `Bearer ${abenaToken}`);
    expect(abenaPrescriptionRes.status).toBe(403);
    expect(abenaPrescriptionRes.body.error.message).toMatch(/only view your own prescriptions/i);

    // 5. Admin of a DIFFERENT pharmacy (Osu Chemist) attempts to view prescription -> rejected 403
    const osuLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'admin@osuchemist.gh',
      password: 'Password123!',
    });
    const osuToken = osuLogin.body.data.token;

    const osuPrescriptionRes = await request(app)
      .get(`/v1/prescriptions/${prescriptionId}/file`)
      .set('Authorization', `Bearer ${osuToken}`);
    expect(osuPrescriptionRes.status).toBe(403);

    // 6. Kwame (owner) streams prescription -> 200 OK
    const ownerStreamRes = await request(app)
      .get(`/v1/prescriptions/${prescriptionId}/file`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(ownerStreamRes.status).toBe(200);

    // 7. Dispensing pharmacy staff (East Legon) streams prescription -> 200 OK
    const eastLegonLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'admin@eastlegonrx.gh',
      password: 'Password123!',
    });
    const eastLegonToken = eastLegonLogin.body.data.token;

    const pharmacyStreamRes = await request(app)
      .get(`/v1/prescriptions/${prescriptionId}/file`)
      .set('Authorization', `Bearer ${eastLegonToken}`);
    expect(pharmacyStreamRes.status).toBe(200);
  });

  it('rejects order creation for medicines not carried by the pharmacy and consolidates duplicate lines', async () => {
    // East Legon pharmacy ID: e1111111-1111-1111-1111-111111111111
    // Amlodipine is only in Osu in seed data: ba999999-9999-9999-9999-999999999999
    const uncarriedRes = await request(app)
      .post('/v1/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        pharmacy_id: 'e1111111-1111-1111-1111-111111111111',
        fulfillment_type: 'PICKUP',
        items: [{ medicine_id: 'ba999999-9999-9999-9999-999999999999', quantity: 1 }],
      });

    expect(uncarriedRes.status).toBe(422);
    expect(uncarriedRes.body.error.message).toMatch(/not carried or currently offered/i);

    // Consolidated duplicate order items for carried medicine
    const duplicateLinesRes = await request(app)
      .post('/v1/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        pharmacy_id: 'e1111111-1111-1111-1111-111111111111',
        fulfillment_type: 'PICKUP',
        items: [
          { medicine_id: 'a1111111-1111-1111-1111-111111111111', quantity: 1 },
          { medicine_id: 'a1111111-1111-1111-1111-111111111111', quantity: 2 },
        ],
      });

    expect(duplicateLinesRes.status).toBe(201);
    const getOrderRes = await request(app)
      .get(`/v1/orders/${duplicateLinesRes.body.data.id}`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(getOrderRes.status).toBe(200);
    expect(getOrderRes.body.data.items.length).toBe(1);
    expect(getOrderRes.body.data.items[0].quantity).toBe(3);

    // Cancel test order
    await request(app)
      .post(`/v1/orders/${duplicateLinesRes.body.data.id}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`);
  });

  it('prevents overselling under concurrent order acceptance for the last stock unit', async () => {
    const staffLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'admin@eastlegonrx.gh',
      password: 'Password123!',
    });
    const staffToken = staffLogin.body.data.token;

    const abenaLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'abena.customer@yahoo.com',
      password: 'Password123!',
    });
    const abenaToken = abenaLogin.body.data.token;

    const paraMedId = 'a1111111-1111-1111-1111-111111111111';
    const eastLegonId = 'e1111111-1111-1111-1111-111111111111';

    // 1. Set physical stock to exactly 1 unit
    await request(app)
      .post('/v1/inventory/confirm')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({
        medicine_id: paraMedId,
        physical_quantity: 1,
      });

    // 2. Both customers create an order for 1 unit
    const order1Res = await request(app)
      .post('/v1/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        pharmacy_id: eastLegonId,
        fulfillment_type: 'PICKUP',
        items: [{ medicine_id: paraMedId, quantity: 1 }],
      });
    expect(order1Res.status).toBe(201);
    const order1Id = order1Res.body.data.id;

    const order2Res = await request(app)
      .post('/v1/orders')
      .set('Authorization', `Bearer ${abenaToken}`)
      .send({
        pharmacy_id: eastLegonId,
        fulfillment_type: 'PICKUP',
        items: [{ medicine_id: paraMedId, quantity: 1 }],
      });
    expect(order2Res.status).toBe(201);
    const order2Id = order2Res.body.data.id;

    // 3. Concurrently accept both orders for the single available unit
    const [accept1, accept2] = await Promise.all([
      request(app)
        .post(`/v1/pharmacy/orders/${order1Id}/accept`)
        .set('Authorization', `Bearer ${staffToken}`),
      request(app)
        .post(`/v1/pharmacy/orders/${order2Id}/accept`)
        .set('Authorization', `Bearer ${staffToken}`),
    ]);

    const statuses = [accept1.status, accept2.status].sort();
    expect(statuses).toEqual([200, 409]);

    const rejectedRes = accept1.status === 409 ? accept1 : accept2;
    expect(rejectedRes.body.error.code).toBe('ORDER_NOT_ACCEPTABLE');

    // 4. Verify inventory state: strictly 1 reserved, 0 available, NO overselling
    const invRes = await request(app)
      .get('/v1/inventory')
      .set('Authorization', `Bearer ${staffToken}`);
    const paraInv = invRes.body.data.find((i: any) => i.medicine_id === paraMedId);
    expect(paraInv.observed_quantity).toBe(1);
    expect(paraInv.reserved_quantity).toBe(1);
    expect(paraInv.available_quantity).toBe(0);

    // Clean up
    const acceptedId = accept1.status === 200 ? order1Id : order2Id;
    await request(app)
      .post(`/v1/pharmacy/orders/${acceptedId}/reject`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ rejection_reason: 'Concurrency test cleanup' });
  });

  it('handles concurrent acceptance of multi-item orders without deadlock', async () => {
    const staffLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'admin@eastlegonrx.gh',
      password: 'Password123!',
    });
    const staffToken = staffLogin.body.data.token;

    const abenaLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'abena.customer@yahoo.com',
      password: 'Password123!',
    });
    const abenaToken = abenaLogin.body.data.token;

    const med1 = 'a1111111-1111-1111-1111-111111111111'; // Paracetamol
    const med2 = 'ba111111-1111-1111-1111-111111111111'; // Lonart DS
    const eastLegonId = 'e1111111-1111-1111-1111-111111111111';

    // Ensure ample stock for both medicines
    await request(app)
      .post('/v1/inventory/confirm')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ medicine_id: med1, physical_quantity: 20 });
    await request(app)
      .post('/v1/inventory/confirm')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ medicine_id: med2, physical_quantity: 20 });

    // Order A has items: [med1, med2]
    const orderARes = await request(app)
      .post('/v1/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        pharmacy_id: eastLegonId,
        fulfillment_type: 'PICKUP',
        items: [
          { medicine_id: med1, quantity: 2 },
          { medicine_id: med2, quantity: 3 },
        ],
      });
    expect(orderARes.status).toBe(201);
    const orderAId = orderARes.body.data.id;

    // Order B has reverse order: [med2, med1]
    const orderBRes = await request(app)
      .post('/v1/orders')
      .set('Authorization', `Bearer ${abenaToken}`)
      .send({
        pharmacy_id: eastLegonId,
        fulfillment_type: 'PICKUP',
        items: [
          { medicine_id: med2, quantity: 2 },
          { medicine_id: med1, quantity: 3 },
        ],
      });
    expect(orderBRes.status).toBe(201);
    const orderBId = orderBRes.body.data.id;

    // Accept both concurrently - with deterministic ASC lock order, no deadlock occurs
    const [acceptA, acceptB] = await Promise.all([
      request(app)
        .post(`/v1/pharmacy/orders/${orderAId}/accept`)
        .set('Authorization', `Bearer ${staffToken}`),
      request(app)
        .post(`/v1/pharmacy/orders/${orderBId}/accept`)
        .set('Authorization', `Bearer ${staffToken}`),
    ]);

    expect(acceptA.status).toBe(200);
    expect(acceptB.status).toBe(200);

    // Clean up
    await request(app)
      .post(`/v1/pharmacy/orders/${orderAId}/reject`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ rejection_reason: 'Deadlock test cleanup' });
    await request(app)
      .post(`/v1/pharmacy/orders/${orderBId}/reject`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ rejection_reason: 'Deadlock test cleanup' });
  });

  it('redacts sensitive fields and masks PII in audit event metadata', async () => {
    const { AuditService } = await import('../backend/modules/audit/audit.service.js');
    const { db } = await import('../backend/database/connection.js');

    const testCorrelation = `audit-test-${Date.now()}`;
    await AuditService.recordEvent({
      actorUserId: null,
      pharmacyId: 'e1111111-1111-1111-1111-111111111111',
      eventType: 'SECURITY_AUDIT_TEST',
      entityType: 'TEST_ENTITY',
      entityId: '00000000-0000-0000-0000-000000000001',
      correlationId: testCorrelation,
      metadata: {
        password: 'SuperSecretPassword123!',
        user_token: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjEyMyJ9.signature1234567890',
        payment_info: {
          card_number: '4111111111111234',
          cvv: '123',
          momo_pin: '9876',
        },
        contact: {
          email: 'customer.private@gmail.com',
          phone: '+233240001234',
        },
        safe_metric: 42,
        action: 'VERIFY_TEST',
      },
    });

    const recorded = await db.query(
      `SELECT * FROM audit_events WHERE correlation_id = $1`,
      [testCorrelation]
    );

    expect(recorded.rowCount).toBe(1);
    const meta = typeof recorded.rows[0].metadata === 'string'
      ? JSON.parse(recorded.rows[0].metadata)
      : recorded.rows[0].metadata;

    // Credentials & financial secrets must be completely redacted
    expect(meta.password).toBe('[REDACTED]');
    expect(meta.user_token).toBe('[REDACTED]');
    expect(meta.payment_info.card_number).toBe('[REDACTED]');
    expect(meta.payment_info.cvv).toBe('[REDACTED]');
    expect(meta.payment_info.momo_pin).toBe('[REDACTED]');

    // PII must be masked
    expect(meta.contact.email).toBe('c***@gmail.com');
    expect(meta.contact.phone).toBe('+233****1234');

    // Safe fields are preserved
    expect(meta.safe_metric).toBe(42);
    expect(meta.action).toBe('VERIFY_TEST');
  });

  it('enforces RBAC and pharmacy tenant isolation on audit log endpoints', async () => {
    const platformLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'ops@pharmalink.gh',
      password: 'Password123!',
    });
    expect(platformLogin.status).toBe(200);
    const opsToken = platformLogin.body.data.token;

    const staffLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'admin@eastlegonrx.gh',
      password: 'Password123!',
    });
    expect(staffLogin.status).toBe(200);
    const eastLegonAdminToken = staffLogin.body.data.token;

    // 1. Customer cannot access platform audit log -> 403 Forbidden
    const customerAudit = await request(app)
      .get('/v1/platform/audit')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(customerAudit.status).toBe(403);

    // 2. Pharmacy staff cannot access platform audit log -> 403 Forbidden
    const staffPlatformAudit = await request(app)
      .get('/v1/platform/audit')
      .set('Authorization', `Bearer ${eastLegonAdminToken}`);
    expect(staffPlatformAudit.status).toBe(403);

    // 3. Platform Ops can access platform audit log -> 200 OK
    const opsAudit = await request(app)
      .get('/v1/platform/audit?limit=5')
      .set('Authorization', `Bearer ${opsToken}`);
    expect(opsAudit.status).toBe(200);
    expect(Array.isArray(opsAudit.body.data)).toBe(true);

    // 4. Customer cannot access pharmacy audit log -> 403 Forbidden
    const customerPharmAudit = await request(app)
      .get('/v1/pharmacies/me/audit')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(customerPharmAudit.status).toBe(403);

    // 5. Pharmacy Admin accesses their own audit log -> 200 OK, only contains their pharmacy's events
    const pharmAudit = await request(app)
      .get('/v1/pharmacies/me/audit?limit=20')
      .set('Authorization', `Bearer ${eastLegonAdminToken}`);
    expect(pharmAudit.status).toBe(200);
    expect(Array.isArray(pharmAudit.body.data)).toBe(true);
    for (const evt of pharmAudit.body.data) {
      if (evt.pharmacy_id) {
        expect(evt.pharmacy_id).toBe('e1111111-1111-1111-1111-111111111111');
      }
    }
  });

  it('enforces statutory retention cleanup: purges expired files on cancelled/rejected orders, protects active prescriptions, and records audit trail', async () => {
    // 1. Log in as Customer and Platform Ops
    const customerLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'kwame.customer@gmail.com',
      password: 'Password123!',
    });
    expect(customerLogin.status).toBe(200);
    const kwameToken = customerLogin.body.data.token;
    const kwameId = customerLogin.body.data.user.id;

    const platformLogin = await request(app).post('/v1/auth/login').send({
      identifier: 'ops@pharmalink.gh',
      password: 'Password123!',
    });
    expect(platformLogin.status).toBe(200);
    const opsToken = platformLogin.body.data.token;

    // 2. Create Order A (cancelled order with prescription)
    const orderARes = await db.query(
      `INSERT INTO orders (id, order_number, customer_id, pharmacy_id, status, subtotal_minor, total_minor, currency, delivery_address, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'CANCELLED', 5000, 5000, 'GHS', 'Accra', CURRENT_TIMESTAMP - INTERVAL '35 days', CURRENT_TIMESTAMP)
       RETURNING *`,
      [uuidv4(), 'ORD-RETENTION-CANCELLED', kwameId, 'e1111111-1111-1111-1111-111111111111']
    );
    const orderA = orderARes.rows[0];

    // Upload prescription file for Order A
    const pdfBuffer = Buffer.from('%PDF-1.4 simulated prescription content for retention test');
    const rxA = await PrescriptionService.uploadPrescriptionFile(
      kwameId,
      orderA.id,
      { buffer: pdfBuffer, mimetype: 'application/pdf', size: pdfBuffer.length }
    );
    expect(rxA.status).toBe('UPLOADED');

    // Manually backdate rxA created_at to 35 days ago to simulate exceeding retention
    await db.query(
      `UPDATE prescriptions SET created_at = CURRENT_TIMESTAMP - INTERVAL '35 days' WHERE id = $1`,
      [rxA.id]
    );

    // Verify file exists in PrivateStorage
    const fileBefore = await PrivateStorage.getObject(rxA.storage_key);
    expect(fileBefore).not.toBeNull();

    // 3. Create Order B (active completed or pending order with prescription within retention window)
    const orderBRes = await db.query(
      `INSERT INTO orders (id, order_number, customer_id, pharmacy_id, status, subtotal_minor, total_minor, currency, delivery_address, created_at, updated_at)
       VALUES ($1, $2, $3, $4, 'ACCEPTED', 5000, 5000, 'GHS', 'Accra', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING *`,
      [uuidv4(), 'ORD-RETENTION-ACTIVE', kwameId, 'e1111111-1111-1111-1111-111111111111']
    );
    const orderB = orderBRes.rows[0];

    const rxB = await PrescriptionService.uploadPrescriptionFile(
      kwameId,
      orderB.id,
      { buffer: pdfBuffer, mimetype: 'application/pdf', size: pdfBuffer.length }
    );

    // 4. Non-platform users cannot trigger retention purge -> 403 Forbidden
    const unauthPurge = await request(app)
      .post('/v1/prescriptions/retention-purge')
      .set('Authorization', `Bearer ${kwameToken}`)
      .send({ retention_days: 30 });
    expect(unauthPurge.status).toBe(403);

    // 5. Platform Ops triggers retention purge -> 200 OK
    const opsPurge = await request(app)
      .post('/v1/prescriptions/retention-purge')
      .set('Authorization', `Bearer ${opsToken}`)
      .send({ retention_days: 30 });
    expect(opsPurge.status).toBe(200);
    expect(opsPurge.body.data.purged).toBeGreaterThanOrEqual(1);

    // 6. Verify rxA is purged: file removed from storage, DB status updated to PURGED
    const fileAfter = await PrivateStorage.getObject(rxA.storage_key);
    expect(fileAfter).toBeNull();

    const rxADb = await db.query(`SELECT * FROM prescriptions WHERE id = $1`, [rxA.id]);
    expect(rxADb.rows[0].status).toBe('PURGED');
    expect(rxADb.rows[0].storage_key).toBe('PURGED');

    // 7. Verify subsequent attempt to stream rxA file returns 404 Not Found
    const streamAttempt = await request(app)
      .get(`/v1/prescriptions/${rxA.id}/file`)
      .set('Authorization', `Bearer ${kwameToken}`);
    expect(streamAttempt.status).toBe(404);

    // 8. Verify active prescription rxB was NOT purged
    const rxBDb = await db.query(`SELECT * FROM prescriptions WHERE id = $1`, [rxB.id]);
    expect(rxBDb.rows[0].status).toBe('UPLOADED');
    const rxBFile = await PrivateStorage.getObject(rxB.storage_key);
    expect(rxBFile).not.toBeNull();

    // 9. Verify audit trail was recorded for the purged prescription
    const purgeAudit = await db.query(
      `SELECT * FROM audit_events WHERE event_type = 'PRESCRIPTION_FILE_PURGED' AND entity_id = $1`,
      [rxA.id]
    );
    expect(purgeAudit.rowCount).toBe(1);
    const purgeMeta = typeof purgeAudit.rows[0].metadata === 'string'
      ? JSON.parse(purgeAudit.rows[0].metadata)
      : purgeAudit.rows[0].metadata;
    expect(purgeMeta.reason).toBe('DATA_RETENTION_POLICY_EXPIRED');
  });
});


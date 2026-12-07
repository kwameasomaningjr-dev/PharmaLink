import crypto from 'node:crypto';
import { PaymentProvider, PaymentStatus } from '../payment.service.js';
import { ValidationError } from '../../../common/errors.js';

export interface PaystackInitializeInput {
  paymentId: string;
  amountMinor: number;
  currency: string;
  orderId: string;
  customerEmail?: string;
  callbackUrl?: string;
  metadata?: Record<string, any>;
  mobileMoney?: { phone: string; provider: 'mtn' | 'vod' | 'atl' };
}

export interface PaystackInitializeResponse {
  status: PaymentStatus;
  providerReference: string;
  authorizationUrl?: string;
  accessCode?: string;
  displayText?: string;
}

export class PaystackProvider implements PaymentProvider {
  readonly name = 'paystack';

  constructor(
    private secretKey: string = process.env.PAYSTACK_SECRET_KEY || '',
    private publicKey: string = process.env.PAYSTACK_PUBLIC_KEY || ''
  ) {}

  public getPublicKey(): string {
    return this.publicKey;
  }

  private isTestOrMockAllowed(): boolean {
    return (
      process.env.NODE_ENV === 'test' ||
      (process.env.NODE_ENV !== 'production' && (!this.secretKey || this.secretKey.startsWith('mock_')))
    );
  }

  private assertLiveKeyIfProduction(): void {
    if (process.env.NODE_ENV === 'production' && (!this.secretKey || this.secretKey.startsWith('mock_'))) {
      throw new Error('Live PAYSTACK_SECRET_KEY is required in production.');
    }
  }

  async initiate(input: PaystackInitializeInput): Promise<PaystackInitializeResponse> {
    const email = input.customerEmail || 'customer@pharmalink.gh';
    const reference = `PL_PAY_${input.paymentId.replace(/-/g, '').slice(0, 12)}_${Date.now().toString(36)}`;
    const callbackUrl = input.callbackUrl || `${process.env.APP_URL || 'http://localhost:4000'}/`;

    this.assertLiveKeyIfProduction();

    // Simulation fallback in test or non-production local environments without live key
    if (this.isTestOrMockAllowed()) {
      return {
        status: 'PENDING',
        providerReference: reference,
        authorizationUrl: input.mobileMoney ? undefined : `https://checkout.paystack.com/mock_auth_${reference}`,
        accessCode: `mock_code_${reference}`,
        displayText: input.mobileMoney ? 'Mock payment: no real mobile money prompt was sent.' : undefined,
      };
    }

    try {
      const response = await fetch(input.mobileMoney ? 'https://api.paystack.co/charge' : 'https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.secretKey}`,
        },
        body: JSON.stringify(input.mobileMoney ? {
          email,
          amount: input.amountMinor,
          currency: input.currency || 'GHS',
          reference,
          mobile_money: input.mobileMoney,
          metadata: { payment_id: input.paymentId, order_id: input.orderId, ...(input.metadata || {}) },
        } : {
          email,
          amount: input.amountMinor, // Pesewas (1 GHS = 100 pesewas)
          currency: input.currency || 'GHS',
          reference,
          callback_url: callbackUrl,
          channels: ['mobile_money', 'card'],
          metadata: {
            payment_id: input.paymentId,
            order_id: input.orderId,
            ...(input.metadata || {}),
          },
        }),
      });

      const data: any = await response.json().catch(() => ({}));
      if (!response.ok || !data.status) {
        throw new Error(data.message || `Paystack initialization failed (HTTP ${response.status})`);
      }

      return {
        status: 'PENDING',
        providerReference: data.data?.reference || reference,
        authorizationUrl: data.data?.authorization_url,
        accessCode: data.data?.access_code,
        displayText: data.data?.display_text,
      };
    } catch (err: any) {
      throw new Error(`Paystack error: ${err.message}`);
    }
  }

  verifyWebhook(payload: string | Buffer, signature: string | undefined): boolean {
    if (!signature || !this.secretKey) return false;
    try {
      const hash = crypto.createHmac('sha512', this.secretKey).update(payload).digest('hex');
      const sigBuf = Buffer.from(signature, 'hex');
      const hashBuf = Buffer.from(hash, 'hex');
      if (sigBuf.length !== hashBuf.length || sigBuf.length === 0) return false;
      return crypto.timingSafeEqual(sigBuf, hashBuf);
    } catch {
      return false;
    }
  }

  async verifyTransaction(reference: string): Promise<{ status: PaymentStatus; amount: number; currency?: string; raw: any }> {
    this.assertLiveKeyIfProduction();

    if (this.isTestOrMockAllowed()) {
      return { status: 'SUCCESS', amount: 1000, currency: 'GHS', raw: { reference, status: 'success' } };
    }

    try {
      const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
        headers: { 'Authorization': `Bearer ${this.secretKey}` },
      });
      const data: any = await res.json().catch(() => ({}));
      if (!res.ok || !data.status) {
        throw new Error(data.message || 'Verification failed');
      }

      const txStatus = data.data?.status;
      const mappedStatus: PaymentStatus =
        txStatus === 'success' ? 'SUCCESS' : txStatus === 'failed' ? 'FAILED' : 'PENDING';

      return {
        status: mappedStatus,
        amount: data.data?.amount,
        currency: data.data?.currency,
        raw: data.data,
      };
    } catch (err: any) {
      throw new Error(`Paystack verification failed: ${err.message}`);
    }
  }

  async refund(providerReference: string, amountMinor?: number): Promise<{ success: boolean; refundId: string }> {
    this.assertLiveKeyIfProduction();

    if (this.isTestOrMockAllowed()) {
      return { success: true, refundId: `ref_${Date.now()}` };
    }

    try {
      const res = await fetch('https://api.paystack.co/refund', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.secretKey}`,
        },
        body: JSON.stringify({
          transaction: providerReference,
          amount: amountMinor,
        }),
      });
      const data: any = await res.json().catch(() => ({}));
      if (!res.ok || !data.status) {
        throw new Error(data.message || 'Refund failed');
      }
      return { success: true, refundId: data.data?.id || `ref_${Date.now()}` };
    } catch (err: any) {
      throw new Error(`Paystack refund failed: ${err.message}`);
    }
  }
}

import { afterEach, describe, expect, it, vi } from 'vitest';
import { PaystackProvider } from '../backend/modules/payment/providers/paystack.provider.js';

describe('Paystack Ghana mobile money charges', () => {
  const previousNodeEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = previousNodeEnv;
    vi.unstubAllGlobals();
  });

  it('sends the server-calculated GHS amount and selected provider to the charge API', async () => {
    process.env.NODE_ENV = 'production';
    const fetchMock = vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => new Response(JSON.stringify({
      status: true,
      data: { reference: 'PL_MOMO_TEST', status: 'pay_offline', display_text: 'Approve the prompt on your phone.' },
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    vi.stubGlobal('fetch', fetchMock);

    const provider = new PaystackProvider('sk_test_unit_test', 'pk_test_unit_test');
    const result = await provider.initiate({
      paymentId: 'payment-unit-test',
      amountMinor: 2750,
      currency: 'GHS',
      orderId: 'order-unit-test',
      customerEmail: 'customer@example.invalid',
      mobileMoney: { phone: '0241234567', provider: 'mtn' },
    });

    expect(fetchMock).toHaveBeenCalledWith('https://api.paystack.co/charge', expect.objectContaining({ method: 'POST' }));
    const request = fetchMock.mock.calls[0][1];
    const body = JSON.parse(String(request?.body));
    expect(body).toMatchObject({ amount: 2750, currency: 'GHS', mobile_money: { phone: '0241234567', provider: 'mtn' } });
    expect(result).toMatchObject({ status: 'PENDING', providerReference: 'PL_MOMO_TEST', displayText: 'Approve the prompt on your phone.' });
  });
});

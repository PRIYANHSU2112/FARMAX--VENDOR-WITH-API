import { api } from '@/api/client';
import { payWithRazorpay } from '@/lib/razorpay';

import type { AdCheckout } from '../types';

export interface VerifyBody {
  providerOrderId: string;
  providerPaymentId: string;
  signature: string;
}

/**
 * Pays an ads-service checkout and answers the body of its verify route. Razorpay Checkout in real
 * use; the mock gateway of a dev stack answers by itself (the route is 404 on a real gateway).
 */
export async function payCheckout(c: AdCheckout, description: string): Promise<VerifyBody> {
  if (c.provider.toLowerCase() === 'mock')
    return (await api.aux<VerifyBody>('postVendorAdsPaymentsByIdMockPay', { params: { id: c.adPaymentId }, body: { outcome: 'succeed' } })).data;
  if (c.providerOrderId === null) throw new Error('The payment order is missing');
  const r = await payWithRazorpay({ keyId: c.keyId, orderId: c.providerOrderId, amount: c.amountPaise, currency: 'INR', name: 'FarmX Ads', description });
  return { providerOrderId: r.razorpay_order_id, providerPaymentId: r.razorpay_payment_id, signature: r.razorpay_signature };
}

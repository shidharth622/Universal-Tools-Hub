import { apiGet, apiPost } from './api';

export type PaymentProvider = 'stripe' | 'razorpay' | 'paypal' | '';

export type PaymentPrice = {
  amount: number;
  currency: string;
  minorAmount: number;
  source: 'free' | 'base' | 'exchange-rate' | 'static-fallback' | 'fallback';
  requestedCurrency?: string;
  lastUpdatedAt?: string;
};

export type PaymentPlan = {
  id: string;
  checkoutPlan: 'free' | 'monthly' | 'yearly' | 'lifetime';
  name: string;
  interval: string;
  basePriceUSD: number;
  features: string[];
  price: PaymentPrice;
};

export type PaymentPlansResponse = {
  configured: boolean;
  country: string;
  currency: string;
  defaultProvider: PaymentProvider;
  providers: Record<string, boolean>;
  message?: string;
  plans: PaymentPlan[];
};

export type CheckoutResponse = {
  configured: boolean;
  provider: PaymentProvider;
  type?: 'redirect' | 'razorpay';
  url?: string;
  sessionId?: string;
  keyId?: string;
  order?: { id: string; amount: number; currency: string };
  plan?: PaymentPlan;
  price?: PaymentPrice;
  message?: string;
  error?: string;
};

export type VerifyPaymentResponse = {
  active: boolean;
  provider: PaymentProvider;
  plan?: string;
  customerId?: string | null;
  subscriptionId?: string | null;
  accessToken?: string;
  message?: string;
  error?: string;
};

export type PaymentInvoice = {
  id: string;
  number: string | null;
  status: string | null;
  amountPaid: number;
  currency: string;
  hostedInvoiceUrl: string | null;
  invoicePdf: string | null;
  created: number;
};

export function getPaymentPlans(country: string, currency: string) {
  const params = new URLSearchParams({ country, currency });
  return apiGet<PaymentPlansResponse>(`/api/payments/plans?${params.toString()}`);
}

export function createPaymentCheckout(body: {
  plan: string;
  provider?: string;
  country: string;
  currency: string;
  returnUrl: string;
  userId?: string;
  email?: string | null;
}) {
  return apiPost<CheckoutResponse>('/api/payments/create-checkout', body);
}

export function verifyPayment(body: Record<string, unknown>) {
  return apiPost<VerifyPaymentResponse>('/api/payments/verify', body);
}

export function getPaymentStatus(access: string) {
  const key = access.startsWith('cus_') ? 'customerId' : 'access';
  return apiGet<{ active: boolean; provider?: string; plan?: string; status?: string; premiumUntil?: number }>(`/api/payments/subscription-status?${key}=${encodeURIComponent(access)}`);
}

export function getPaymentHistory(access: string) {
  const key = access.startsWith('cus_') ? 'customerId' : 'access';
  return apiGet<{ invoices: PaymentInvoice[]; message?: string }>(`/api/payments/history?${key}=${encodeURIComponent(access)}`);
}

export function createPaymentPortal(body: { access: string; customerId?: string | null; returnUrl: string }) {
  return apiPost<{ url: string; provider: string }>('/api/payments/create-portal', body);
}

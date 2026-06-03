import { getStripe, json, rateLimit, verifyEntitlement } from './_utils.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'payment-history', 30, 60_000)) return;

  const url = new URL(req.url || '/', 'http://localhost');
  const access = url.searchParams.get('access') || '';
  const legacyCustomerId = url.searchParams.get('customerId') || '';
  const payload = verifyEntitlement(access) || {};
  const customerId = payload.customerId || legacyCustomerId;
  if (!customerId) return json(res, 200, { invoices: [], message: 'No provider invoice history is available for this payment method yet.' });

  try {
    const stripe = getStripe();
    const invoices = await stripe.invoices.list({ customer: customerId, limit: 20 });
    return json(res, 200, {
      invoices: invoices.data.map(inv => ({
        id: inv.id,
        number: inv.number,
        status: inv.status,
        amountPaid: inv.amount_paid,
        currency: inv.currency,
        hostedInvoiceUrl: inv.hosted_invoice_url,
        invoicePdf: inv.invoice_pdf,
        created: inv.created,
      })),
    });
  } catch {
    return json(res, 500, { error: 'Could not load payment history' });
  }
}

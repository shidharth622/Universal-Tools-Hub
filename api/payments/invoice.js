import { getStripe, json, rateLimit } from './_utils.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'payment-invoice', 30, 60_000)) return;

  const url = new URL(req.url || '/', 'http://localhost');
  const id = url.searchParams.get('id') || url.pathname.split('/').filter(Boolean).pop() || '';
  if (!id || id === 'invoice') return json(res, 400, { error: 'Invoice id required' });

  try {
    const stripe = getStripe();
    const inv = await stripe.invoices.retrieve(id);
    return json(res, 200, {
      invoice: {
        id: inv.id,
        number: inv.number,
        status: inv.status,
        amountPaid: inv.amount_paid,
        currency: inv.currency,
        hostedInvoiceUrl: inv.hosted_invoice_url,
        invoicePdf: inv.invoice_pdf,
        created: inv.created,
      },
    });
  } catch {
    return json(res, 404, { error: 'Invoice not found' });
  }
}

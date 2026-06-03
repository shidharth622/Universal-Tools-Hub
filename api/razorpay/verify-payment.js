import { assertRazorpayConfig, errorMessage, json, rateLimit, readJson } from '../payments/_utils.js';
import { verifyRazorpaySignature } from './create-order.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'razorpay-verify', 30, 60_000)) return;

  try {
    const { keySecret: secret } = assertRazorpayConfig();
    const body = await readJson(req);
    const ok = verifyRazorpaySignature(
      String(body.razorpay_order_id || ''),
      String(body.razorpay_payment_id || ''),
      String(body.razorpay_signature || ''),
      secret,
    );
    return json(res, ok ? 200 : 400, { verified: ok });
  } catch (error) {
    return json(res, 500, { error: errorMessage(error, 'Razorpay verification failed') });
  }
}

import crypto from 'node:crypto';
import { assertRazorpayConfig, errorMessage, json, rateLimit, readJson } from '../payments/_utils.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'razorpay-order', 15, 60_000)) return;

  try {
    const { keyId, keySecret } = assertRazorpayConfig();

    const body = await readJson(req);
    const amount = Math.max(100, Math.min(5000000, Number(body.amount || 0)));
    const currency = String(body.currency || 'INR').toUpperCase();
    const receipt = `uthub_${Date.now()}`;

    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount, currency, receipt }),
    });
    const data = await response.json();
    if (!response.ok) return json(res, 500, { error: data.error?.description || 'Razorpay order failed' });
    return json(res, 200, { order: data, keyId });
  } catch (error) {
    return json(res, 500, { error: errorMessage(error, 'Razorpay order failed') });
  }
}

export function verifyRazorpaySignature(orderId, paymentId, signature, secret) {
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(`${orderId}|${paymentId}`);
  return hmac.digest('hex') === signature;
}

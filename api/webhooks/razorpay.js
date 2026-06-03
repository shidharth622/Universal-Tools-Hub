import crypto from 'node:crypto';
import { env, json, readRaw } from '../payments/_utils.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  try {
    const secret = env('RAZORPAY_WEBHOOK_SECRET');
    if (!secret) return json(res, 500, { error: 'RAZORPAY_WEBHOOK_SECRET missing' });
    const raw = await readRaw(req);
    const signature = String(req.headers['x-razorpay-signature'] || '');
    const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex');
    const ok = Boolean(signature) && Buffer.byteLength(signature) === Buffer.byteLength(expected) && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
    if (!ok) return json(res, 400, { error: 'Invalid Razorpay webhook signature' });
    const event = JSON.parse(raw.toString('utf8') || '{}');
    console.log('[razorpay-webhook]', event.event || 'unknown', event.payload?.payment?.entity?.id || '');
    return json(res, 200, { received: true });
  } catch {
    return json(res, 400, { error: 'Invalid Razorpay webhook' });
  }
}

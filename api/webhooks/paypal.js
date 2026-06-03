import { env, json, paypalAccessToken, paypalBaseUrl, readJson } from '../payments/_utils.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  try {
    const webhookId = env('PAYPAL_WEBHOOK_ID');
    if (!webhookId) return json(res, 500, { error: 'PAYPAL_WEBHOOK_ID missing' });
    const event = await readJson(req);
    const token = await paypalAccessToken();
    const response = await fetch(`${paypalBaseUrl()}/v1/notifications/verify-webhook-signature`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        auth_algo: req.headers['paypal-auth-algo'],
        cert_url: req.headers['paypal-cert-url'],
        transmission_id: req.headers['paypal-transmission-id'],
        transmission_sig: req.headers['paypal-transmission-sig'],
        transmission_time: req.headers['paypal-transmission-time'],
        webhook_id: webhookId,
        webhook_event: event,
      }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || data?.verification_status !== 'SUCCESS') {
      return json(res, 400, { error: 'Invalid PayPal webhook signature' });
    }
    console.log('[paypal-webhook]', event.event_type || 'unknown', event.id || '');
    return json(res, 200, { received: true });
  } catch {
    return json(res, 400, { error: 'Invalid PayPal webhook' });
  }
}

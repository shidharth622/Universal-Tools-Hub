import Stripe from 'stripe';

let stripe;
const buckets = new Map();

export function applySecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
}

export function json(res, statusCode, body) {
  applySecurityHeaders(res);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

export async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  if (chunks.length === 0) return {};
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw.trim()) return {};
  return JSON.parse(raw);
}

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('STRIPE_SECRET_KEY missing');
  if (!stripe) stripe = new Stripe(key, { apiVersion: '2024-06-20' });
  return stripe;
}

export function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

export function rateLimit(req, res, key, limit = 30, windowMs = 60_000) {
  const id = `${key}:${getClientIp(req)}`;
  const now = Date.now();
  const current = buckets.get(id) || { count: 0, resetAt: now + windowMs };
  if (now > current.resetAt) {
    current.count = 0;
    current.resetAt = now + windowMs;
  }
  current.count += 1;
  buckets.set(id, current);
  res.setHeader('X-RateLimit-Limit', String(limit));
  res.setHeader('X-RateLimit-Remaining', String(Math.max(0, limit - current.count)));
  if (current.count > limit) {
    json(res, 429, { error: 'Too many requests. Please try again later.' });
    return false;
  }
  return true;
}

export function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} missing`);
  return value;
}

export function sanitizeUrl(url) {
  const parsed = new URL(url);
  if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Invalid URL');
  const frontendUrl = process.env.FRONTEND_URL || '';
  const allowedOrigin = frontendUrl ? new URL(frontendUrl).origin : '';
  const isLocalhost = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
  if (allowedOrigin && parsed.origin !== allowedOrigin && !isLocalhost) {
    throw new Error('URL origin is not allowed');
  }
  if (!allowedOrigin && !isLocalhost) {
    throw new Error('FRONTEND_URL missing for production return URL validation');
  }
  return parsed.toString();
}

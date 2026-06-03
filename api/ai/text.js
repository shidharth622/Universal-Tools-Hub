import { handleAiRoute } from './_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, { capability: 'text', rateLimitKey: 'ai-text', rateLimit: 30 });
}

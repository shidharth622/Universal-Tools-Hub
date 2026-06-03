import { handleAiRoute } from './_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, { capability: 'structured', rateLimitKey: 'ai-structured', rateLimit: 25 });
}

import { handleAiRoute } from './_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, { capability: 'assistant', rateLimitKey: 'ai-assistant', rateLimit: 30 });
}

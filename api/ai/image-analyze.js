import { handleAiRoute } from './_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, { capability: 'image_analysis', rateLimitKey: 'ai-image-analyze', rateLimit: 20 });
}

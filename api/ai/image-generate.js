import { handleAiRoute } from './_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, { capability: 'image_generation', rateLimitKey: 'ai-image-generate', rateLimit: 12 });
}

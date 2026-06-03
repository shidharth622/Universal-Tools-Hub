import { handleAiRoute } from './_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, { capability: 'image_edit', rateLimitKey: 'ai-image-edit', rateLimit: 12 });
}

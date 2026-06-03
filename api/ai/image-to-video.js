import { handleAiRoute } from './_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, { capability: 'image_to_video', rateLimitKey: 'ai-image-to-video', rateLimit: 8 });
}

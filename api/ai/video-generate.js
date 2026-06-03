import { handleAiRoute } from './_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, { capability: 'video_generation', rateLimitKey: 'ai-video-generate', rateLimit: 8 });
}

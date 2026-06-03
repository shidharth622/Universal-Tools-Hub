import { handleAiRoute } from './_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, { capability: 'video_analysis', rateLimitKey: 'ai-video-analyze', rateLimit: 12 });
}

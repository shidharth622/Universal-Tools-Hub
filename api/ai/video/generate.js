import { handleAiVideoRoute } from './_route.js';

export default async function handler(req, res) {
  return handleAiVideoRoute(req, res, {
    capability: 'video_generation',
    rateLimitKey: 'ai-video-generate',
    rateLimit: 8,
  });
}

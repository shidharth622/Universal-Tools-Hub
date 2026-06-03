import { handleAiVideoRoute } from './_route.js';

export default async function handler(req, res) {
  return handleAiVideoRoute(req, res, {
    capability: 'video_background_remove',
    requiresVideoUpload: true,
    rateLimitKey: 'ai-video-background-remove',
    rateLimit: 6,
  });
}

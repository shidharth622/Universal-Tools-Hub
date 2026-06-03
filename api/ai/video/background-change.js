import { handleAiVideoRoute } from './_route.js';

export default async function handler(req, res) {
  return handleAiVideoRoute(req, res, {
    capability: 'video_background_change',
    requiresVideoUpload: true,
    rateLimitKey: 'ai-video-background-change',
    rateLimit: 6,
  });
}

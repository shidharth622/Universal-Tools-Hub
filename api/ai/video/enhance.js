import { handleAiVideoRoute } from './_route.js';

export default async function handler(req, res) {
  return handleAiVideoRoute(req, res, {
    capability: 'video_enhance',
    requiresVideoUpload: true,
    rateLimitKey: 'ai-video-enhance',
    rateLimit: 6,
  });
}

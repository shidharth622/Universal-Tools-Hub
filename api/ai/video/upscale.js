import { handleAiVideoRoute } from './_route.js';

export default async function handler(req, res) {
  return handleAiVideoRoute(req, res, {
    capability: 'video_upscale',
    requiresVideoUpload: true,
    rateLimitKey: 'ai-video-upscale',
    rateLimit: 6,
  });
}

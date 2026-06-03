import { handleAiVideoRoute } from './_route.js';

export default async function handler(req, res) {
  return handleAiVideoRoute(req, res, {
    capability: 'image_to_video',
    requiresImageUpload: true,
    rateLimitKey: 'ai-video-image-to-video',
    rateLimit: 8,
  });
}

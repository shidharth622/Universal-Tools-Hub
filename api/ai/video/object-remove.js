import { handleAiVideoRoute } from './_route.js';

export default async function handler(req, res) {
  return handleAiVideoRoute(req, res, {
    capability: 'video_object_remove',
    requiresVideoUpload: true,
    rateLimitKey: 'ai-video-object-remove',
    rateLimit: 6,
  });
}

import { handleAiVideoRoute } from './_route.js';

export default async function handler(req, res) {
  return handleAiVideoRoute(req, res, {
    capability: 'video_face_swap',
    requiresVideoUpload: true,
    requiresImageUpload: true,
    premiumRequired: true,
    rateLimitKey: 'ai-video-face-swap',
    rateLimit: 4,
  });
}

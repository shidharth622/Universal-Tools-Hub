import { handleAiVideoRoute } from './_route.js';

export default async function handler(req, res) {
  return handleAiVideoRoute(req, res, {
    capability: 'lip_sync',
    requiresAudioUpload: true,
    rateLimitKey: 'ai-video-lip-sync',
    rateLimit: 5,
  });
}

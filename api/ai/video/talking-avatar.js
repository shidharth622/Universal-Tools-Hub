import { handleAiVideoRoute } from './_route.js';

export default async function handler(req, res) {
  return handleAiVideoRoute(req, res, {
    capability: 'talking_avatar',
    rateLimitKey: 'ai-video-talking-avatar',
    rateLimit: 5,
  });
}

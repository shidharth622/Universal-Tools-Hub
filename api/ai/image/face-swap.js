import { handleAiRoute } from '../_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, {
    providerType: 'image',
    capability: 'face_swap',
    requiresUpload: true,
    rateLimitKey: 'ai-face-swap',
    rateLimit: 4,
    systemInstruction: 'Handle only consented, non-deceptive, non-adult, non-celebrity face swap requests. If safety cannot be guaranteed, refuse or return safe guidance instead of media.',
  });
}

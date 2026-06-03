import { handleAiRoute } from '../_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, {
    providerType: 'image',
    capability: 'upscale',
    requiresUpload: true,
    rateLimitKey: 'ai-image-upscale',
    rateLimit: 10,
    systemInstruction: 'Upscale and enhance the uploaded image safely. Preserve natural texture and avoid identity changes. If media cannot be returned, provide upscaling instructions.',
  });
}

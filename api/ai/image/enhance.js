import { handleAiRoute } from '../_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, {
    providerType: 'image',
    capability: 'enhance',
    requiresUpload: true,
    rateLimitKey: 'ai-photo-enhance',
    rateLimit: 10,
    systemInstruction: 'Enhance the uploaded photo for clarity, lighting, denoise, color, and detail while preserving realistic appearance. If media cannot be returned, provide enhancement instructions.',
  });
}

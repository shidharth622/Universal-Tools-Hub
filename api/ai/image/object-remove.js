import { handleAiRoute } from '../_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, {
    providerType: 'image',
    capability: 'object_remove',
    requiresUpload: true,
    rateLimitKey: 'ai-object-remove',
    rateLimit: 10,
    systemInstruction: 'Remove the requested object or area from the uploaded image and reconstruct the background naturally. If media cannot be returned, provide masking and prompt fallback.',
  });
}

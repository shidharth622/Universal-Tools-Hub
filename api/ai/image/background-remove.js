import { handleAiRoute } from '../_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, {
    providerType: 'image',
    capability: 'background_remove',
    requiresUpload: true,
    rateLimitKey: 'ai-background-remove',
    rateLimit: 10,
    systemInstruction: 'Remove the background from the uploaded image while preserving the subject and clean edges. If media cannot be returned, provide transparent-background edit instructions.',
  });
}

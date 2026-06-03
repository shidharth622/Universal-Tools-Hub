import { handleAiRoute } from '../_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, {
    providerType: 'image',
    capability: 'background_change',
    requiresUpload: true,
    rateLimitKey: 'ai-background-change',
    rateLimit: 10,
    systemInstruction: 'Replace or regenerate the background of the uploaded image using the requested safe scene prompt. Preserve the subject accurately.',
  });
}

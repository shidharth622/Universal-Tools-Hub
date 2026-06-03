import { handleAiRoute } from '../_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, {
    providerType: 'image',
    capability: 'image_edit',
    requiresUpload: true,
    rateLimitKey: 'ai-image-edit',
    rateLimit: 10,
    systemInstruction: 'You are the secure AI Image Studio image-edit backend. Use uploaded images only for safe edits requested by the user. Preserve identity-sensitive content only with consent. If media cannot be returned, provide prompt-only edit instructions.',
  });
}

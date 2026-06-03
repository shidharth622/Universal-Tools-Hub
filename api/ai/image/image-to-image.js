import { handleAiRoute } from '../_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, {
    providerType: 'image',
    capability: 'image_to_image',
    requiresUpload: true,
    rateLimitKey: 'ai-image-to-image',
    rateLimit: 10,
    systemInstruction: 'Transform the uploaded reference image into a new safe image according to the prompt while preserving requested structure. If media generation is unavailable, return prompt-only transformation guidance.',
  });
}

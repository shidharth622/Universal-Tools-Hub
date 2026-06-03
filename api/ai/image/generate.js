import { handleAiRoute } from '../_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, {
    providerType: 'image',
    capability: 'image_generation',
    rateLimitKey: 'ai-image-generate',
    rateLimit: 12,
    systemInstruction: 'You are the secure AI Image Studio backend. Generate one safe real image when the provider supports media output. Use the requested aspect ratio, style, quality, and tool context. Never expose secrets. If media cannot be returned, clearly provide prompt-only fallback.',
  });
}

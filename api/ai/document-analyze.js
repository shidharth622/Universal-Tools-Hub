import { handleAiRoute } from './_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, { capability: 'document_analysis', rateLimitKey: 'ai-document-analyze', rateLimit: 20 });
}

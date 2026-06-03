import { handleAiRoute } from './_routeHandler.js';

export default async function handler(req, res) {
  return handleAiRoute(req, res, { capability: 'tool_suggest', rateLimitKey: 'ai-tool-suggest', rateLimit: 30 });
}

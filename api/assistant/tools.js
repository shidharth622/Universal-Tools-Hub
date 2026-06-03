import { backendToolRegistry, handleOptions, json, rateLimit } from './_utils.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'assistant-tools', 80, 60_000)) return;
  return json(res, 200, { tools: backendToolRegistry });
}

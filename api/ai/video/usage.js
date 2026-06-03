import { json, rateLimit, readJson } from '../../stripe/_utils.js';
import { getAiVideoUsageSnapshot } from './_route.js';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'ai-video-usage', 80, 60_000)) return;
  const body = req.method === 'POST' ? await readJson(req) : {};
  return json(res, 200, { status: 'success', usage: getAiVideoUsageSnapshot(body, req) });
}

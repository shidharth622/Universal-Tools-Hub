import { json, rateLimit, readJson } from '../../stripe/_utils.js';
import { getToolAiConfig } from '../_toolAiRegistry.js';
import { getUsageSnapshot, resolveUser } from '../_usageLimits.js';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'ai-image-usage', 60, 60_000)) return;
  const body = req.method === 'POST' ? await readJson(req) : {};
  const capability = body.aiCapability || 'image_generation';
  const config = getToolAiConfig({
    toolId: body.toolId || 'ai-image-studio',
    slug: body.toolSlug || body.toolId || 'ai-image-studio',
    category: 'ai-image-studio',
    capability,
  });
  const user = resolveUser(req, body);
  return json(res, 200, { status: 'success', usage: getUsageSnapshot(config, user) });
}

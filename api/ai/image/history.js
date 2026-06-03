import { json, rateLimit, readJson } from '../../stripe/_utils.js';
import { resolveUser } from '../_usageLimits.js';
import { getAiImageHistory, saveAiImageGeneration } from './_aiImageStore.js';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'ai-image-history', 40, 60_000)) return;

  const body = req.method === 'POST' ? await readJson(req) : {};
  const user = resolveUser(req, body);
  if (req.method === 'POST' && body.action === 'save') {
    const record = saveAiImageGeneration({
      ...(body.generation || {}),
      userId: user.userId,
      userEmail: user.userEmail,
      userRole: user.userRole,
      savedManually: true,
    });
    return json(res, 200, { status: 'success', generation: record });
  }

  return json(res, 200, {
    status: 'success',
    history: getAiImageHistory({
      userId: user.userId,
      userRole: user.userRole,
      toolId: body.toolId || '',
      limit: body.limit || 60,
    }),
  });
}

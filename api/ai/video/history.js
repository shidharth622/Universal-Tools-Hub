import { json, rateLimit, readJson } from '../../stripe/_utils.js';
import { resolveUser } from '../_usageLimits.js';
import { getAiVideoHistory, saveAiVideoHistory } from './_aiVideoStore.js';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'ai-video-history', 50, 60_000)) return;
  const body = req.method === 'POST' ? await readJson(req) : {};
  const user = resolveUser(req, body);
  if (req.method === 'POST' && body.action === 'save') {
    const record = saveAiVideoHistory({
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
    history: getAiVideoHistory({
      userId: user.userId,
      userRole: user.userRole,
      toolId: body.toolId || '',
      limit: body.limit || 60,
    }),
  });
}

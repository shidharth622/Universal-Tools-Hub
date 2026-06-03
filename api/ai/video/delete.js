import { json, rateLimit, readJson } from '../../stripe/_utils.js';
import { resolveUser } from '../_usageLimits.js';
import { deleteAiVideoHistory } from './_aiVideoStore.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'ai-video-delete', 40, 60_000)) return;
  const body = await readJson(req);
  const user = resolveUser(req, body);
  const deleted = deleteAiVideoHistory({ id: body.id || body.jobId, userId: user.userId, userRole: user.userRole });
  return json(res, 200, { status: deleted ? 'success' : 'not_found', deleted });
}

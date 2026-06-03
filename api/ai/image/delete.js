import { json, rateLimit, readJson } from '../../stripe/_utils.js';
import { resolveUser } from '../_usageLimits.js';
import { deleteAiImageGeneration } from './_aiImageStore.js';

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'DELETE') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'ai-image-delete', 30, 60_000)) return;
  const body = await readJson(req);
  const user = resolveUser(req, body);
  const deleted = deleteAiImageGeneration({ id: body.id, userId: user.userId, userRole: user.userRole });
  return json(res, 200, { status: deleted ? 'success' : 'not_found', deleted });
}

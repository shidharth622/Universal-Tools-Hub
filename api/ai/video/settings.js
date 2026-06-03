import { json, rateLimit, readJson } from '../../stripe/_utils.js';
import { resolveUser } from '../_usageLimits.js';
import { getAiVideoSettings, updateAiVideoSettings } from './_aiVideoStore.js';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'ai-video-settings', 30, 60_000)) return;
  if (req.method === 'GET') return json(res, 200, { status: 'success', settings: getAiVideoSettings() });
  const body = await readJson(req);
  const user = resolveUser(req, body);
  if (!['admin', 'super_admin'].includes(user.userRole)) return json(res, 403, { error: 'Admin role required.' });
  return json(res, 200, { status: 'success', settings: updateAiVideoSettings(body.settings || body) });
}

import { json, rateLimit, readJson } from '../../stripe/_utils.js';
import { resolveUser } from '../_usageLimits.js';
import { cancelAiVideoJob } from './_aiVideoStore.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'ai-video-cancel', 30, 60_000)) return;
  const body = await readJson(req);
  const user = resolveUser(req, body);
  const job = cancelAiVideoJob({ id: body.jobId || body.id, userId: user.userId, userRole: user.userRole });
  if (!job) return json(res, 404, { status: 'not_found', text: 'Video job was not found.' });
  return json(res, 200, { ...job, jobId: job.id });
}

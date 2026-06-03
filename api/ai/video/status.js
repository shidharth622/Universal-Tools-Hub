import { json, rateLimit, readJson } from '../../stripe/_utils.js';
import { resolveUser } from '../_usageLimits.js';
import { getAiVideoJob } from './_aiVideoStore.js';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'ai-video-status', 80, 60_000)) return;
  const body = req.method === 'POST' ? await readJson(req) : {};
  const user = resolveUser(req, body);
  const query = new URL(req.url || '/', 'http://localhost').searchParams;
  const jobId = body.jobId || body.id || query.get('jobId') || query.get('id');
  const job = getAiVideoJob({ id: jobId, userId: user.userId, userRole: user.userRole });
  if (!job) return json(res, 404, { status: 'not_found', text: 'Video job was not found.' });
  return json(res, 200, { ...job, jobId: job.id });
}

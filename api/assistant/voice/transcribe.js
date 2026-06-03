import { handleOptions, json, rateLimit } from '../_utils.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'assistant-transcribe', 15, 60_000)) return;
  if (!process.env.STT_PROVIDER || !process.env.STT_API_KEY) {
    return json(res, 200, {
      configured: false,
      text: 'Server-side speech-to-text is not configured yet. Browser push-to-talk voice input can be used where supported.',
    });
  }
  return json(res, 501, {
    configured: false,
    text: 'Speech-to-text provider wiring is backend-ready but not implemented in this deployment yet.',
  });
}

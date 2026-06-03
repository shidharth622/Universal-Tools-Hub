import { handleOptions, json, rateLimit } from '../_utils.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'assistant-speak', 20, 60_000)) return;
  if (!process.env.TTS_PROVIDER || !process.env.TTS_API_KEY) {
    return json(res, 200, {
      configured: false,
      text: 'Server-side text-to-speech is not configured yet. Browser speechSynthesis fallback can be used where supported.',
    });
  }
  return json(res, 501, {
    configured: false,
    text: 'Text-to-speech provider wiring is backend-ready but not implemented in this deployment yet.',
  });
}

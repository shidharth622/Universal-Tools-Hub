import { json, rateLimit, readJson } from '../../stripe/_utils.js';
import { resolveUser } from '../_usageLimits.js';
import { generateAiVideo, getAiVideoProviderConfig } from './_geminiVideoService.js';
import { getAiVideoAdminSnapshot, getAiVideoSettings } from './_aiVideoStore.js';
import { safeVideoError } from './_aiVideoSafetyService.js';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'ai-video-admin-test', 10, 60_000)) return;
  const settings = getAiVideoSettings();
  const provider = getAiVideoProviderConfig(settings);

  if (req.method === 'GET') {
    return json(res, 200, {
      status: 'success',
      configured: Boolean(provider.supported && provider.apiKey),
      provider: provider.provider,
      keyPresent: Boolean(provider.apiKey),
      model: provider.model,
      fastModel: provider.fastModel,
      settings,
      stats: getAiVideoAdminSnapshot(),
      warning: provider.apiKey ? '' : 'AI video generation is not configured by the website owner.',
    });
  }

  const body = await readJson(req);
  const user = resolveUser(req, body);
  if (!['admin', 'super_admin'].includes(user.userRole)) return json(res, 403, { error: 'Admin role required.' });
  if (!provider.supported || !provider.apiKey) return json(res, 200, { status: 'missing_key', configured: false, keyPresent: false, text: 'AI video generation is not configured by the website owner.' });

  try {
    const result = await generateAiVideo({
      prompt: body.prompt || 'A safe 5 second vertical product-style AI Video Studio admin diagnostics clip, premium studio lighting, slow camera push.',
      systemInstruction: 'Admin diagnostic video generation test. Return a safe video if the provider supports video media output; otherwise return prompt-only fallback.',
      settings: {
        aspectRatio: body.aspectRatio || '9:16',
        durationSeconds: Number(body.durationSeconds || 5),
        quality: body.quality || 'standard',
        style: body.style || 'cinematic',
        motion: body.motion || 'slow',
      },
      operation: 'video_generation',
      providerConfig: provider,
    });
    return json(res, 200, {
      status: result.media?.url ? 'success' : 'fallback',
      configured: true,
      provider: provider.provider,
      model: provider.model,
      outputVideoUrl: result.media?.url || '',
      text: result.text,
      fallbackMode: result.fallbackMode || '',
    });
  } catch (error) {
    return json(res, 200, {
      status: 'failed',
      configured: true,
      provider: provider.provider,
      model: provider.model,
      text: safeVideoError(error),
    });
  }
}

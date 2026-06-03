import { json, rateLimit, readJson } from '../../stripe/_utils.js';
import { generateImage, getGeminiModels } from '../_geminiService.js';
import { getAIImageProviderConfig } from '../_providers.js';
import { resolveUser } from '../_usageLimits.js';
import { getAiImageAdminSnapshot, getAiImageSettings } from './_aiImageStore.js';

function safeProviderError(error) {
  const message = error instanceof Error ? error.message : String(error || 'Provider failed');
  if (/api[_\s-]?key|AIza|Bearer|token|secret/i.test(message)) return 'Provider key/config failed. Check backend env.';
  if (/quota|billing|rate|limit/i.test(message)) return 'Provider quota, billing, or rate limit issue.';
  if (/model/i.test(message)) return 'Selected image model is unavailable for this account/region.';
  return 'Provider request failed safely.';
}

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'ai-image-admin-test', 12, 60_000)) return;

  const provider = getAIImageProviderConfig();
  if (req.method === 'GET') {
    return json(res, 200, {
      status: 'success',
      configured: Boolean(provider.supported && provider.apiKey),
      provider: provider.provider,
      keyPresent: Boolean(provider.apiKey),
      model: provider.model,
      advancedModel: provider.advancedModel,
      settings: getAiImageSettings(),
      stats: getAiImageAdminSnapshot(),
    });
  }

  const body = await readJson(req);
  const user = resolveUser(req, body);
  if (!['admin', 'super_admin'].includes(user.userRole)) return json(res, 403, { error: 'Admin role required.' });
  if (!provider.supported || !provider.apiKey) return json(res, 200, { status: 'missing_key', configured: false, keyPresent: false });

  try {
    const result = await generateImage({
      prompt: body.prompt || 'A clean product-style test image for an AI Image Studio admin diagnostics panel, 1:1.',
      systemInstruction: 'Admin diagnostic image generation test. Return one safe image if available.',
      model: provider.model || getGeminiModels().image,
      settings: {
        aspectRatio: body.aspectRatio || '1:1',
        quality: body.quality || 'standard',
        advancedModel: provider.advancedModel,
      },
    });
    return json(res, 200, {
      status: result.media?.url ? 'success' : 'fallback',
      configured: true,
      provider: provider.provider,
      model: provider.model,
      media: result.media,
      text: result.text,
      fallbackMode: result.fallbackMode || '',
    });
  } catch (error) {
    return json(res, 200, {
      status: 'failed',
      configured: true,
      provider: provider.provider,
      model: provider.model,
      text: safeProviderError(error),
    });
  }
}

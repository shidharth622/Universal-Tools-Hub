import { json, rateLimit, readJson } from '../../stripe/_utils.js';
import { generateText, getGeminiModels } from '../_geminiService.js';
import { getAIProviderConfig, providerNotConfigured } from '../_providers.js';
import { getUsageLogs } from '../_usageLimits.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'ai-admin-test', 20, 60_000)) return;
  const provider = getAIProviderConfig();
  const models = getGeminiModels();

  if (req.method === 'GET') {
    return json(res, 200, {
      configured: Boolean(provider.supported && provider.apiKey),
      provider: provider.provider,
      model: provider.model,
      models,
      keyPresent: Boolean(provider.apiKey),
      keyEnvName: provider.keyEnvName,
      recentLogs: getUsageLogs(25),
    });
  }

  const body = await readJson(req);
  if (!provider.supported || !provider.apiKey) {
    return json(res, 200, { configured: false, text: providerNotConfigured(provider), provider: provider.provider, keyPresent: false });
  }

  try {
    const text = await generateText({
      prompt: String(body.prompt || 'Return one short sentence confirming Gemini backend test is working.'),
      systemInstruction: 'Return a short safe admin test response. Never mention API keys.',
      model: body.model || models.text,
      maxOutputTokens: 200,
    });
    return json(res, 200, {
      configured: true,
      provider: provider.provider,
      model: body.model || models.text,
      text,
      keyPresent: true,
    });
  } catch (error) {
    return json(res, 200, {
      configured: false,
      provider: provider.provider,
      model: body.model || models.text,
      text: /quota|billing|rate/i.test(String(error?.message || ''))
        ? 'Gemini billing/quota/rate-limit issue detected. Check provider console.'
        : 'Gemini admin test failed. Check backend env/model access.',
      keyPresent: true,
    });
  }
}

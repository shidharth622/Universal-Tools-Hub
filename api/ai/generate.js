import { json, rateLimit, readJson } from '../stripe/_utils.js';
import { callConfiguredAIText, getAIProviderConfig, providerFailureMessage, providerNotConfigured } from './_providers.js';

function clean(value, max = 1200) {
  return String(value || '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function notConfigured(message = 'AI backend/API key is not configured yet. Please add keys in backend .env file.', provider = 'not-configured', model = '') {
  return {
    configured: false,
    text: message,
    provider,
    model,
    warning: 'No fake AI output was generated.',
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'ai-generate', 20, 60_000)) return;

  try {
    const body = await readJson(req);
    const toolName = clean(body.toolName, 140);
    const category = clean(body.category, 80);
    const tags = Array.isArray(body.tags) ? body.tags.map(tag => clean(tag, 40)).filter(Boolean).slice(0, 12) : [];
    const intent = clean(body.intent, 80) || 'smart-result';
    const userInput = clean(body.userInput, 1500);
    const language = clean(body.language, 20) || 'en';
    const context = clean(body.context, 2500);
    const sourceText = clean(body.sourceText, 5000);
    const outputFormat = clean(body.outputFormat, 120);

    if (!userInput) return json(res, 400, { error: 'Input required' });

    const config = getAIProviderConfig();
    if (!config.supported) return json(res, 200, notConfigured(providerNotConfigured(config), config.provider, config.model));
    if (!config.apiKey) return json(res, 200, notConfigured(providerNotConfigured(config), config.provider, config.model));

    const enableWebSearch = process.env.AI_ENABLE_WEB_SEARCH === 'true';
    const instructions =
      'You are a powerful AI assistant embedded in a tools website. Return practical, high-quality, ready-to-use output for the current tool. Be specific, concise, and useful. If the user asks for trends, provide current-style trend ideas and explain that exact real-time trends require web search. Use Hindi/Hinglish if the user input is Hindi/Hinglish, otherwise use the requested language. Format with headings, bullets, examples, and copy-ready sections. For image and video tools, create generation-ready prompts, scripts, storyboards, shot plans, editing instructions, and negative prompts as text. Do not claim that an actual image/video/media file was rendered by this endpoint.';
    const userPayload = JSON.stringify({
      toolName,
      category,
      tags,
      intent,
      userInput,
      language,
      context,
      sourceText,
      outputFormat,
      requiredOutput:
        outputFormat || 'Give powerful result for this tool: best result, 5 variations, trending topic ideas if relevant, SEO/social keywords, hashtags/tags if relevant, mistakes to avoid, and next action.',
      webSearchEnabled: enableWebSearch,
    });

    let text = '';
    try {
      text = await callConfiguredAIText({ config, instructions, prompt: userPayload, maxTokens: 1400 });
    } catch (error) {
      const warning = providerFailureMessage(config, error);
      return json(res, 200, {
        ...notConfigured('Provider rejected the request. No fake AI output was generated.', config.provider, config.model),
        warning,
      });
    }

    return json(res, 200, {
      configured: true,
      text: text || 'AI provider returned an empty response. Please try again.',
      provider: config.provider,
      model: config.model,
    });
  } catch (e) {
    return json(res, 500, { error: 'AI generation failed' });
  }
}

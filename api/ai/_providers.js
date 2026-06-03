const OPENAI_RESPONSES_URL = 'https://api.openai.com/v1/responses';
const XAI_BASE_URL = 'https://api.x.ai/v1';
const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

function cleanProvider(value) {
  const provider = String(value || 'openai').trim().toLowerCase();
  if (provider === 'grok') return 'xai';
  if (['google', 'googleai', 'google-ai', 'google_ai'].includes(provider)) return 'gemini';
  return provider;
}

function trimTrailingSlash(value) {
  return String(value || '').trim().replace(/\/+$/, '');
}

function envValue(...names) {
  for (const name of names) {
    const value = process.env[name];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

export function getAIProviderConfig() {
  const provider = cleanProvider(process.env.AI_PROVIDER);

  if (provider === 'xai') {
    const apiKey = envValue('XAI_API_KEY', 'GROK_API_KEY', 'AI_API_KEY');
    return {
      provider,
      apiKey,
      keyEnvName: envValue('XAI_API_KEY') ? 'XAI_API_KEY' : envValue('GROK_API_KEY') ? 'GROK_API_KEY' : 'XAI_API_KEY, GROK_API_KEY, or AI_API_KEY',
      model: envValue('XAI_MODEL', 'GROK_MODEL', 'AI_MODEL') || 'grok-4',
      baseUrl: trimTrailingSlash(envValue('XAI_BASE_URL', 'XAI_API_BASE_URL', 'GROK_BASE_URL', 'GROK_API_BASE_URL') || XAI_BASE_URL),
      supported: true,
    };
  }

  if (provider === 'openai') {
    const apiKey = envValue('AI_API_KEY', 'OPENAI_API_KEY');
    return {
      provider,
      apiKey,
      keyEnvName: envValue('AI_API_KEY') ? 'AI_API_KEY' : 'AI_API_KEY or OPENAI_API_KEY',
      model: envValue('AI_MODEL', 'OPENAI_MODEL') || 'gpt-4.1-mini',
      baseUrl: '',
      supported: true,
    };
  }

  if (provider === 'gemini') {
    const apiKey = envValue('GEMINI_API_KEY', 'GOOGLE_API_KEY', 'GOOGLE_AI_API_KEY', 'GOOGLE_GEMINI_API_KEY');
    return {
      provider,
      apiKey,
      keyEnvName: envValue('GEMINI_API_KEY')
        ? 'GEMINI_API_KEY'
        : envValue('GOOGLE_API_KEY')
          ? 'GOOGLE_API_KEY'
          : envValue('GOOGLE_AI_API_KEY')
            ? 'GOOGLE_AI_API_KEY'
            : 'GEMINI_API_KEY or GOOGLE_API_KEY',
      model: envValue('GEMINI_MODEL', 'GOOGLE_AI_MODEL') || 'gemini-3.5-flash',
      baseUrl: trimTrailingSlash(envValue('GEMINI_BASE_URL', 'GOOGLE_AI_BASE_URL', 'GOOGLE_API_BASE_URL') || GEMINI_BASE_URL),
      supported: true,
    };
  }

  return {
    provider,
    apiKey: '',
    keyEnvName: 'AI_API_KEY',
    model: '',
    baseUrl: '',
    supported: false,
  };
}

export function getAIImageProviderConfig() {
  const provider = cleanProvider(process.env.AI_IMAGE_PROVIDER || process.env.AI_PROVIDER || 'gemini');

  if (provider === 'gemini') {
    const apiKey = envValue('GEMINI_API_KEY', 'GOOGLE_API_KEY', 'GOOGLE_AI_API_KEY', 'GOOGLE_GEMINI_API_KEY');
    return {
      provider,
      apiKey,
      keyEnvName: envValue('GEMINI_API_KEY')
        ? 'GEMINI_API_KEY'
        : envValue('GOOGLE_API_KEY')
          ? 'GOOGLE_API_KEY'
          : envValue('GOOGLE_AI_API_KEY')
            ? 'GOOGLE_AI_API_KEY'
            : 'GEMINI_API_KEY or GOOGLE_API_KEY',
      model: envValue('GEMINI_IMAGE_MODEL') || 'gemini-2.5-flash-image',
      advancedModel: envValue('GEMINI_IMAGE_ADVANCED_MODEL') || 'imagen-4.0-generate-preview',
      baseUrl: trimTrailingSlash(envValue('GEMINI_BASE_URL', 'GOOGLE_AI_BASE_URL', 'GOOGLE_API_BASE_URL') || GEMINI_BASE_URL),
      supported: true,
    };
  }

  return {
    provider,
    apiKey: '',
    keyEnvName: 'GEMINI_API_KEY',
    model: '',
    advancedModel: '',
    baseUrl: '',
    supported: false,
  };
}

export function providerNotConfigured(config) {
  if (!config.supported) {
    return `AI provider "${config.provider}" is not implemented yet. Supported providers: openai, xai/grok, gemini.`;
  }
  return `AI provider "${config.provider}" is missing a backend API key. Set ${config.keyEnvName} in backend/serverless env. Never put provider secret keys in VITE_ variables.`;
}

export function extractResponsesText(data) {
  if (typeof data.output_text === 'string') return data.output_text;
  const parts = [];
  for (const item of data.output || []) {
    for (const content of item.content || []) {
      if (content.type === 'output_text' && content.text) parts.push(content.text);
      else if (typeof content.text === 'string') parts.push(content.text);
    }
  }
  return parts.join('\n').trim();
}

export function extractChatCompletionText(data) {
  const content = data.choices?.[0]?.message?.content;
  if (typeof content === 'string') return content.trim();
  if (Array.isArray(content)) {
    return content
      .map(part => (typeof part === 'string' ? part : part?.text || ''))
      .filter(Boolean)
      .join('\n')
      .trim();
  }
  return '';
}

export function extractGeminiText(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  return parts
    .map(part => (typeof part?.text === 'string' ? part.text : ''))
    .filter(Boolean)
    .join('\n')
    .trim();
}

function providerErrorMessage(data, fallback) {
  const message =
    (typeof data?.error?.message === 'string' && data.error.message) ||
    (typeof data?.error === 'string' && data.error) ||
    (typeof data?.message === 'string' && data.message) ||
    (typeof data?.code === 'string' && data.code) ||
    fallback;
  return String(message).replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '[team-id]');
}

export function providerFailureMessage(config, error) {
  const detail = error instanceof Error ? error.message : String(error || 'Provider request failed');
  const providerName = config.provider === 'xai' ? 'xAI/Grok' : config.provider === 'gemini' ? 'Gemini' : config.provider;
  return `${providerName} request reached the provider but failed: ${detail}`;
}

export async function callOpenAIResponses({ apiKey, payload }) {
  const response = await fetch(OPENAI_RESPONSES_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(providerErrorMessage(data, 'OpenAI request failed'));
  return extractResponsesText(data);
}

export async function callXAIChatCompletions({ apiKey, baseUrl, model, messages, maxTokens = 1200 }) {
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: maxTokens,
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(providerErrorMessage(data, 'xAI request failed'));
  return extractChatCompletionText(data);
}

export async function callGeminiGenerateContent({ apiKey, baseUrl, model, systemInstruction, prompt, maxTokens = 1200 }) {
  const modelName = String(model || '').trim().replace(/^models\//, '');
  const body = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      maxOutputTokens: maxTokens,
    },
  };

  if (systemInstruction) {
    body.system_instruction = {
      parts: [{ text: systemInstruction }],
    };
  }

  const response = await fetch(`${baseUrl}/models/${encodeURIComponent(modelName)}:generateContent`, {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(providerErrorMessage(data, 'Gemini request failed'));
  return extractGeminiText(data);
}

export async function callConfiguredAIText({ config, instructions, prompt, maxTokens = 1200 }) {
  if (config.provider === 'gemini') {
    return callGeminiGenerateContent({
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
      model: config.model,
      systemInstruction: instructions,
      prompt,
      maxTokens,
    });
  }

  if (config.provider === 'xai') {
    return callXAIChatCompletions({
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
      model: config.model,
      messages: [
        { role: 'system', content: instructions },
        { role: 'user', content: prompt },
      ],
      maxTokens,
    });
  }

  return callOpenAIResponses({
    apiKey: config.apiKey,
    payload: {
      model: config.model,
      instructions,
      input: [
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: prompt,
            },
          ],
        },
      ],
      max_output_tokens: maxTokens,
    },
  });
}

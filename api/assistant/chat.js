import { assistantSystemPrompt, handleOptions, json, rateLimit, readJson, safetyCheck } from './_utils.js';
import { callGeminiGenerateContent, callOpenAIResponses, callXAIChatCompletions, getAIProviderConfig, providerFailureMessage, providerNotConfigured } from '../ai/_providers.js';

function localeInstruction(userPreferences = {}) {
  const language = userPreferences.language || userPreferences.aiAssistantLanguage || 'auto';
  const locale = userPreferences.locale || 'en-US';
  const country = userPreferences.country || 'US';
  const currency = userPreferences.currency || userPreferences.aiAssistantCurrency || 'USD';
  const currencySymbol = userPreferences.currencySymbol || currency;
  const timezone = userPreferences.timezone || 'UTC';
  const numberFormat = userPreferences.numberFormat || locale;
  const dateFormat = userPreferences.dateFormat || 'auto';
  const timeFormat = userPreferences.timeFormat || 'auto';
  const unitSystem = userPreferences.unitSystem || 'metric';
  const assistantLanguageMode = userPreferences.assistantLanguageMode || 'mixed';
  return `User localization context:
User language: ${language}
User locale: ${locale}
User country: ${country}
User currency: ${currency}
User currency symbol: ${currencySymbol}
User timezone: ${timezone}
Number format: ${numberFormat}
Date format: ${dateFormat}
Time format: ${timeFormat}
Unit system: ${unitSystem}
Assistant language mode: ${assistantLanguageMode}

You must reply in the user's selected language/style. If language is Hinglish, reply in simple Hinglish. If language is Hindi, reply in Hindi. If language is Gujarati, reply in Gujarati or Gujarati-English style depending on user input. Use the selected currency for all money amounts. Format numbers and dates according to the user's locale. Do not switch back to English unless the user asks. Never invent exchange rates; if conversion needs live rates, say backend exchange-rate API or a user-provided manual rate is required.`;
}

function assistantSystemContent({ assistant, userPreferences }) {
  return `${process.env.AI_ASSISTANT_SYSTEM_PROMPT || assistantSystemPrompt}\n\nActive assistant profile: ${assistant?.name || 'Assistant'}\nAssistant profile: ${assistant?.name || 'Assistant'}\nAssistant tone: ${assistant?.tone || 'helpful'}\nDefault profile language: ${assistant?.language || 'auto'}\n${localeInstruction(userPreferences)}`;
}

function historyMessages(history) {
  return Array.isArray(history) ? history.slice(-8).map(item => ({
    role: item.role === 'user' ? 'user' : 'assistant',
    content: String(item.text || '').slice(0, 1200),
  })) : [];
}

async function callProvider({ config, message, assistant, history, userPreferences }) {
  const systemInstruction = assistantSystemContent({ assistant, userPreferences });
  const conversation = [...historyMessages(history), { role: 'user', content: message }];
  const messages = [
    { role: 'system', content: systemInstruction },
    ...conversation,
  ];

  if (config.provider === 'gemini') {
    const prompt = conversation
      .map(item => `${item.role === 'user' ? 'User' : 'Assistant'}: ${item.content}`)
      .join('\n\n');
    return callGeminiGenerateContent({
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
      model: config.model,
      systemInstruction,
      prompt,
      maxTokens: 1200,
    });
  }

  if (config.provider === 'xai') {
    return callXAIChatCompletions({
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
      model: config.model,
      messages,
      maxTokens: 1200,
    });
  }

  return callOpenAIResponses({
    apiKey: config.apiKey,
    payload: {
      model: config.model,
      input: messages,
    },
  });
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, 'assistant-chat', 25, 60_000)) return;
  try {
    const body = await readJson(req);
    const message = String(body.message || '').trim();
    const safety = safetyCheck(message);
    if (!safety.safe) return json(res, 400, { configured: false, text: safety.message, reason: safety.reason });
    if (process.env.ASSISTANT_ENABLED === 'false') {
      return json(res, 200, { configured: false, text: 'AI assistant backend is disabled.' });
    }
    const config = getAIProviderConfig();
    if (!config.supported) return json(res, 200, { configured: false, text: providerNotConfigured(config), provider: config.provider });
    if (!config.apiKey) return json(res, 200, { configured: false, text: providerNotConfigured(config), provider: config.provider });
    const pageContext = body.pageContext || {};
    const userPreferences = body.userPreferences || pageContext.userPreferences || body.localeContext || pageContext || {};
    let text = '';
    try {
      text = await callProvider({ config, message, assistant: body.selectedAssistant || body.assistant, history: body.chatHistory || body.history, userPreferences });
    } catch (error) {
      return json(res, 200, {
        configured: false,
        text: providerFailureMessage(config, error),
        provider: config.provider,
        model: config.model,
      });
    }
    return json(res, 200, { configured: true, text, provider: config.provider, model: config.model });
  } catch (error) {
    return json(res, 500, { configured: false, text: 'AI backend error. Please check backend logs and API configuration.', error: error instanceof Error ? error.message : 'Unknown error' });
  }
}

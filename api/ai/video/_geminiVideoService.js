import { generateText, getGeminiClient, getGeminiModels } from '../_geminiService.js';

function envValue(...names) {
  for (const name of names) {
    const value = process.env[name];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

export function getAiVideoProviderConfig(settings = {}) {
  const provider = String(settings.provider || process.env.AI_VIDEO_PROVIDER || 'gemini').trim().toLowerCase();
  const apiKey = envValue('GEMINI_API_KEY', 'GOOGLE_API_KEY', 'GOOGLE_AI_API_KEY', 'GOOGLE_GEMINI_API_KEY');
  return {
    provider,
    supported: provider === 'gemini',
    apiKey,
    model: settings.model || envValue('GEMINI_VIDEO_MODEL') || getGeminiModels().video,
    fastModel: settings.fastModel || envValue('GEMINI_VIDEO_FAST_MODEL') || 'veo-3.1-fast-generate-preview',
    textFallbackModel: envValue('GEMINI_TEXT_MODEL', 'GEMINI_MODEL') || getGeminiModels().text,
  };
}

function extractVideoMedia(response) {
  const candidates = [
    response?.generatedVideos?.[0]?.video,
    response?.videos?.[0],
    response?.response?.generatedVideos?.[0]?.video,
  ].filter(Boolean);

  for (const item of candidates) {
    const uri = item?.uri || item?.url || item?.videoUri || item?.gcsUri;
    if (uri) return { url: uri, mimeType: item?.mimeType || 'video/mp4', provider: 'gemini', source: 'generateVideos' };
    const bytes = item?.videoBytes || item?.bytes || item?.data;
    if (bytes) return { url: `data:${item?.mimeType || 'video/mp4'};base64,${bytes}`, mimeType: item?.mimeType || 'video/mp4', provider: 'gemini', source: 'generateVideos' };
  }

  const parts = response?.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    const fileData = part?.fileData || part?.file_data;
    if (fileData?.fileUri || fileData?.file_uri) return { url: fileData.fileUri || fileData.file_uri, mimeType: fileData.mimeType || fileData.mime_type || 'video/mp4', provider: 'gemini', source: 'generateContent' };
    const inline = part?.inlineData || part?.inline_data;
    if (inline?.data && String(inline?.mimeType || inline?.mime_type || '').startsWith('video/')) {
      const mimeType = inline.mimeType || inline.mime_type || 'video/mp4';
      return { url: `data:${mimeType};base64,${inline.data}`, mimeType, provider: 'gemini', source: 'generateContent' };
    }
  }

  return null;
}

function textFromResponse(response) {
  if (typeof response?.text === 'string') return response.text.trim();
  if (typeof response?.text === 'function') return String(response.text()).trim();
  const parts = response?.candidates?.[0]?.content?.parts || [];
  return parts.map(part => part?.text || '').filter(Boolean).join('\n').trim();
}

function buildVideoPrompt({ prompt, settings, operation }) {
  return JSON.stringify({
    operation,
    prompt,
    aspectRatio: settings.aspectRatio,
    durationSeconds: settings.durationSeconds,
    quality: settings.quality,
    style: settings.style,
    motion: settings.motion,
    negativePrompt: settings.negativePrompt,
    safety: 'Do not generate unsafe, deceptive, sexual, non-consensual, scam, public figure impersonation, or illegal content.',
  });
}

async function createPromptFallback({ prompt, systemInstruction, model, settings, operation, reason = '' }) {
  const text = await generateText({
    prompt: buildVideoPrompt({ prompt, settings, operation }),
    systemInstruction: `${systemInstruction}
The account or SDK may not support direct Veo media rendering in this runtime. Create a professional video generation package as text only:
- final Veo-ready prompt
- scene plan
- camera motion
- duration/aspect ratio/quality
- negative prompt
- safety notes
- production checklist
Clearly label it as prompt-only fallback. ${reason}`,
    model,
    maxOutputTokens: 1800,
  });
  return {
    text,
    media: null,
    providerJobId: '',
    fallbackMode: 'video_prompt_only',
    providerWarning: reason,
  };
}

export async function generateAiVideo({ prompt, systemInstruction = '', settings = {}, operation = 'video_generation', providerConfig }) {
  const config = providerConfig || getAiVideoProviderConfig();
  if (!config.supported || !config.apiKey) {
    throw new Error('Gemini API key is not configured.');
  }

  const model = settings.quality === 'standard' && config.fastModel ? config.fastModel : config.model;
  const textModel = config.textFallbackModel || getGeminiModels().text;

  try {
    const ai = getGeminiClient();
    if (typeof ai?.models?.generateVideos === 'function') {
      const response = await ai.models.generateVideos({
        model,
        prompt,
        config: {
          numberOfVideos: 1,
          durationSeconds: settings.durationSeconds,
          aspectRatio: settings.aspectRatio,
          personGeneration: 'ALLOW_ADULT',
        },
      });
      const media = extractVideoMedia(response);
      if (media?.url) {
        return {
          text: textFromResponse(response) || 'Video generated successfully.',
          media,
          providerJobId: response?.name || response?.operation?.name || '',
          fallbackMode: '',
          providerWarning: '',
        };
      }
      return createPromptFallback({
        prompt,
        systemInstruction,
        model: textModel,
        settings,
        operation,
        reason: 'Provider did not return a video URL in this runtime.',
      });
    }
    return createPromptFallback({
      prompt,
      systemInstruction,
      model: textModel,
      settings,
      operation,
      reason: 'Installed Gemini SDK does not expose direct Veo video generation yet.',
    });
  } catch (error) {
    return createPromptFallback({
      prompt,
      systemInstruction,
      model: textModel,
      settings,
      operation,
      reason: error instanceof Error ? error.message : 'Video provider request failed.',
    });
  }
}

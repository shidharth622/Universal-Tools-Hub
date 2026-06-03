import { GoogleGenAI } from '@google/genai';
import { getAIProviderConfig, callConfiguredAIText } from './_providers.js';

let client;

function envValue(...names) {
  for (const name of names) {
    const value = process.env[name];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

export function getGeminiModels() {
  return {
    text: envValue('GEMINI_TEXT_MODEL', 'GEMINI_MODEL', 'GOOGLE_AI_MODEL') || 'gemini-2.5-flash',
    image: envValue('GEMINI_IMAGE_MODEL') || envValue('GEMINI_TEXT_MODEL', 'GEMINI_MODEL') || 'gemini-2.5-flash',
    imageAdvanced: envValue('GEMINI_IMAGE_ADVANCED_MODEL') || 'imagen-4.0-generate-preview',
    video: envValue('GEMINI_VIDEO_MODEL') || 'veo-3.1-generate-preview',
    structured: envValue('GEMINI_STRUCTURED_MODEL', 'GEMINI_TEXT_MODEL', 'GEMINI_MODEL') || 'gemini-2.5-flash',
  };
}

export function getGeminiClient() {
  const apiKey = envValue('GEMINI_API_KEY', 'GOOGLE_API_KEY', 'GOOGLE_AI_API_KEY', 'GOOGLE_GEMINI_API_KEY');
  if (!apiKey) throw new Error('Gemini API key is not configured.');
  if (!client) client = new GoogleGenAI({ apiKey });
  return client;
}

function textFromResponse(response) {
  if (typeof response?.text === 'string') return response.text.trim();
  if (typeof response?.text === 'function') return String(response.text()).trim();
  const parts = response?.candidates?.[0]?.content?.parts || [];
  return parts.map(part => part?.text || '').filter(Boolean).join('\n').trim();
}

function dataUrlFromImageBytes(imageBytes, mimeType = 'image/png') {
  if (!imageBytes) return null;
  return `data:${mimeType || 'image/png'};base64,${imageBytes}`;
}

function imageBytesFromDataUrl(dataUrl = '') {
  const match = String(dataUrl || '').match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

function extractGeneratedMedia(response) {
  const generated = response?.generatedImages?.[0]?.image;
  if (generated?.imageBytes) {
    const mimeType = generated.mimeType || 'image/png';
    return {
      url: dataUrlFromImageBytes(generated.imageBytes, mimeType),
      mimeType,
      provider: 'gemini',
      source: 'generateImages',
    };
  }

  const parts = response?.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    const inline = part?.inlineData || part?.inline_data;
    const bytes = inline?.data || inline?.imageBytes || inline?.image_bytes;
    if (bytes) {
      const mimeType = inline?.mimeType || inline?.mime_type || 'image/png';
      return {
        url: dataUrlFromImageBytes(bytes, mimeType),
        mimeType,
        provider: 'gemini',
        source: 'generateContent',
      };
    }
  }

  return null;
}

function buildImageConfig(settings = {}) {
  const aspectRatio = String(settings.aspectRatio || '1:1').trim();
  const quality = String(settings.quality || 'standard').toLowerCase();
  return {
    numberOfImages: 1,
    aspectRatio,
    negativePrompt: settings.negativePrompt || undefined,
    includeRaiReason: true,
    includeSafetyAttributes: true,
    safetyFilterLevel: 'BLOCK_MEDIUM_AND_ABOVE',
    personGeneration: settings.personGeneration || 'ALLOW_ADULT',
    outputMimeType: 'image/png',
    imageSize: quality === 'premium' ? '2K' : '1K',
    enhancePrompt: true,
  };
}

function imagePartsFromSettings(settings = {}) {
  return [settings.inputImage, settings.sourceFaceImage, settings.targetFaceImage]
    .map(imageBytesFromDataUrl)
    .filter(Boolean)
    .map(image => ({ inlineData: { mimeType: image.mimeType, data: image.data } }));
}

async function generateImageWithGeminiContent({ prompt, systemInstruction, model, settings }) {
  const ai = getGeminiClient();
  const imageParts = imagePartsFromSettings(settings);
  const response = await ai.models.generateContent({
    model,
    contents: [{ role: 'user', parts: [{ text: prompt }, ...imageParts] }],
    config: {
      systemInstruction: systemInstruction || undefined,
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: {
        aspectRatio: settings?.aspectRatio || '1:1',
        imageSize: String(settings?.quality || '').toLowerCase() === 'premium' ? '2K' : '1K',
        personGeneration: settings?.personGeneration || 'ALLOW_ADULT',
      },
    },
  });
  return {
    text: textFromResponse(response),
    media: extractGeneratedMedia(response),
  };
}

async function generateImageWithImagen({ prompt, model, settings }) {
  const ai = getGeminiClient();
  const response = await ai.models.generateImages({
    model,
    prompt,
    config: buildImageConfig(settings),
  });
  return {
    text: '',
    media: extractGeneratedMedia(response),
  };
}

export async function generateText({ prompt, systemInstruction = '', model, maxOutputTokens = 1400 }) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: model || getGeminiModels().text,
    contents: prompt,
    config: {
      systemInstruction: systemInstruction || undefined,
      maxOutputTokens,
    },
  });
  return textFromResponse(response);
}

export async function generateStructuredJson({ prompt, systemInstruction = '', model }) {
  const text = await generateText({
    prompt: `${prompt}\n\nReturn valid JSON only. No markdown fences.`,
    systemInstruction,
    model: model || getGeminiModels().structured,
    maxOutputTokens: 1800,
  });
  try {
    return { json: JSON.parse(text), rawText: text };
  } catch {
    const repaired = await generateText({
      prompt: `Repair this into valid JSON only:\n${text}`,
      systemInstruction: 'Return valid JSON only. No markdown fences.',
      model: model || getGeminiModels().structured,
      maxOutputTokens: 1800,
    });
    return { json: JSON.parse(repaired), rawText: repaired };
  }
}

export async function generateImage({ prompt, systemInstruction = '', model, settings = {} }) {
  const models = getGeminiModels();
  const primaryModel = model || models.image;
  const attempts = [];

  if (/^gemini/i.test(primaryModel)) {
    attempts.push(() => generateImageWithGeminiContent({ prompt, systemInstruction, model: primaryModel, settings }));
  }

  const imagenModel = settings.advancedModel || models.imageAdvanced;
  attempts.push(() => generateImageWithImagen({ prompt, model: imagenModel, settings }));

  if (!/^gemini/i.test(primaryModel) && primaryModel !== imagenModel) {
    attempts.push(() => generateImageWithImagen({ prompt, model: primaryModel, settings }));
  }

  let lastError;
  for (const attempt of attempts) {
    try {
      const result = await attempt();
      if (result.media?.url) {
        return {
          text: result.text || 'Image generated successfully.',
          media: result.media,
          fallbackMode: '',
        };
      }
    } catch (error) {
      lastError = error;
    }
  }

  const text = await generateText({
    prompt,
    systemInstruction: `${systemInstruction}\nThe image provider did not return a media asset. Create a safe image-generation prompt package and settings as text. Clearly label it as prompt-only fallback.`,
    model: models.text,
    maxOutputTokens: 1600,
  });
  return {
    text,
    media: null,
    fallbackMode: 'prompt_only',
    providerWarning: lastError instanceof Error ? lastError.message : '',
  };
}

export async function editImage({ prompt, systemInstruction = '', model, settings = {} }) {
  try {
    const result = await generateImageWithGeminiContent({
      prompt,
      systemInstruction: `${systemInstruction}\nUse uploaded reference images only for the requested safe edit. Preserve identity-sensitive content only with consent.`,
      model: model || getGeminiModels().image,
      settings,
    });
    if (result.media?.url) return { text: result.text || 'Image edited successfully.', media: result.media, fallbackMode: '' };
  } catch {
    // Fall back to text instructions below if the provider/account does not support image editing.
  }

  const text = await generateText({
    prompt,
    systemInstruction: `${systemInstruction}\nCreate safe image edit instructions, masking notes, and a negative prompt as text. Clearly label this as prompt-only fallback because no media asset was returned.`,
    model: getGeminiModels().text,
    maxOutputTokens: 1600,
  });
  return { text, media: null, fallbackMode: 'prompt_only' };
}

export async function generateVideo({ prompt, systemInstruction = '', model }) {
  const text = await generateText({
    prompt,
    systemInstruction: `${systemInstruction}\nCreate a video generation package as text: prompt, scene plan, camera motion, duration, aspect ratio, negative prompt, and production notes. Do not claim a video file was rendered unless a media URL is returned.`,
    model: model || getGeminiModels().text,
    maxOutputTokens: 1800,
  });
  return { text, media: null, operationId: '', fallbackMode: 'video_prompt_only', requestedModel: model || getGeminiModels().video };
}

export async function analyzeImage({ prompt, systemInstruction = '', model }) {
  return generateText({ prompt, systemInstruction, model: model || getGeminiModels().text, maxOutputTokens: 1400 });
}

export async function analyzeDocument({ prompt, systemInstruction = '', model }) {
  return generateText({ prompt, systemInstruction, model: model || getGeminiModels().text, maxOutputTokens: 1600 });
}

export async function analyzeVideo({ prompt, systemInstruction = '', model }) {
  return generateText({ prompt, systemInstruction, model: model || getGeminiModels().text, maxOutputTokens: 1600 });
}

export async function classifyToolIntent({ prompt, systemInstruction = '', model }) {
  return generateStructuredJson({ prompt, systemInstruction, model: model || getGeminiModels().structured });
}

export async function suggestRelatedTools({ prompt, systemInstruction = '', model }) {
  return generateStructuredJson({ prompt, systemInstruction, model: model || getGeminiModels().structured });
}

export async function generateWithConfiguredProvider({ prompt, systemInstruction = '', model, maxOutputTokens = 1400 }) {
  const config = getAIProviderConfig();
  if (config.provider === 'gemini') return generateText({ prompt, systemInstruction, model: model || config.model, maxOutputTokens });
  return callConfiguredAIText({ config, instructions: systemInstruction, prompt, maxTokens: maxOutputTokens });
}

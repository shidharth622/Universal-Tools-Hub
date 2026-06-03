import { json, rateLimit, readJson } from '../stripe/_utils.js';
import { cleanText, disclaimerFor, safetyCheck } from './_aiSafety.js';
import { generateImage, generateStructuredJson, generateText, generateVideo, getGeminiModels, editImage, analyzeDocument, analyzeImage, analyzeVideo, classifyToolIntent, suggestRelatedTools } from './_geminiService.js';
import { getToolAiConfig } from './_toolAiRegistry.js';
import { checkUsageLimit, logAiUsage, promptHash, resolveUser, rollbackUsage } from './_usageLimits.js';
import { getAIImageProviderConfig, getAIProviderConfig, providerNotConfigured } from './_providers.js';
import { getAiImageSettings, saveAiImageGeneration } from './image/_aiImageStore.js';

function safeErrorMessage(error) {
  const message = error instanceof Error ? error.message : String(error || 'AI provider failed');
  if (/api[_\s-]?key|AIza|Bearer|token|secret/i.test(message)) return 'AI provider configuration failed. Please check backend env settings.';
  if (/quota|rate|billing|limit/i.test(message)) return 'AI provider quota, billing, or rate limit was reached. Please retry later or check provider billing.';
  if (/model/i.test(message)) return 'Selected AI model is unavailable for this key or region. Please check model env settings.';
  return 'AI provider request failed safely. Please try again.';
}

function normalizeBody(body = {}) {
  const toolId = cleanText(body.toolId || body.toolName || body.slug || body.toolSlug || 'unknown-tool', 140);
  const slug = cleanText(body.toolSlug || body.slug || toolId, 140);
  const category = cleanText(body.category || body.categorySlug || '', 120);
  const prompt = cleanText(body.prompt || body.userInput || body.message || body.input || '', Number(body.maxInputLength) || 7000);
  const sourceText = cleanText(body.sourceText || body.context || '', 7000);
  const outputFormat = cleanText(body.outputFormat || body.requiredOutput || '', 1200);
  return { toolId, slug, category, prompt, sourceText, outputFormat };
}

function buildPrompt({ body, normalized, capability }) {
  return JSON.stringify({
    toolId: normalized.toolId,
    slug: normalized.slug,
    category: normalized.category,
    capability,
    prompt: normalized.prompt,
    sourceText: normalized.sourceText,
    outputFormat: normalized.outputFormat,
    language: body.language || body.userPreferences?.language || 'auto',
    tone: body.tone || body.style || '',
    aspectRatio: body.aspectRatio || body.options?.aspectRatio || '',
    style: body.style || body.options?.style || '',
    quality: body.quality || '',
    negativePrompt: body.negativePrompt || '',
    operation: body.operation || capability,
    options: body.options || body.params || body.values || {},
  });
}

function validateImageUploads(body = {}, routeOptions = {}) {
  const dataUrlFields = ['inputImage', 'sourceFaceImage', 'targetFaceImage'];
  const maxBytes = Number(process.env.AI_IMAGE_MAX_UPLOAD_BYTES || 8 * 1024 * 1024);
  const hasUpload = dataUrlFields.some(field => String(body[field] || '').trim());

  if ((routeOptions.requiresUpload || body.requiresUpload) && !hasUpload) {
    return { valid: false, message: 'Image upload is required for this tool.' };
  }

  for (const field of dataUrlFields) {
    const value = String(body[field] || '').trim();
    if (!value) continue;
    const match = value.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([a-z0-9+/=]+)$/i);
    if (!match) return { valid: false, message: 'Uploaded file type is not supported. Use PNG, JPG, or WEBP.' };
    const estimatedBytes = Math.floor(match[2].length * 0.75);
    if (estimatedBytes > maxBytes) return { valid: false, message: 'Uploaded image is too large. Use an image under 8 MB.' };
  }

  return { valid: true };
}

function buildImageSettings(body = {}, provider = {}) {
  return {
    aspectRatio: cleanText(body.aspectRatio || body.options?.aspectRatio || '1:1', 20),
    style: cleanText(body.style || body.options?.style || '', 120),
    quality: cleanText(body.quality || 'standard', 40),
    negativePrompt: cleanText(body.negativePrompt || '', 1200),
    inputImage: body.inputImage || '',
    sourceFaceImage: body.sourceFaceImage || '',
    targetFaceImage: body.targetFaceImage || '',
    advancedModel: provider.advancedModel || process.env.GEMINI_IMAGE_ADVANCED_MODEL || '',
    personGeneration: body.personGeneration || 'ALLOW_ADULT',
  };
}

async function executeCapability({ capability, prompt, systemInstruction, model, body, provider, imageRoute }) {
  const imageSettings = buildImageSettings(body, provider);
  if (capability === 'structured') {
    const structured = await generateStructuredJson({ prompt, systemInstruction, model });
    return { text: structured.rawText, structured: structured.json, media: null };
  }
  if (capability === 'image_generation') {
    if (!imageRoute) {
      const text = await generateText({
        prompt,
        systemInstruction: `${systemInstruction}\nCreate an image-generation prompt package as text only. Do not call or claim real media generation for legacy prompt tools.`,
        model: getGeminiModels().text,
        maxOutputTokens: 1600,
      });
      return { text, media: null, fallbackMode: 'prompt_only' };
    }
    const result = await generateImage({ prompt, systemInstruction, model, settings: imageSettings });
    return { text: result.text, media: result.media, fallbackMode: result.fallbackMode, providerWarning: result.providerWarning };
  }
  if (['image_edit', 'image_to_image', 'face_swap', 'background_remove', 'background_change', 'object_remove', 'upscale', 'enhance'].includes(capability)) {
    if (!imageRoute) {
      const text = await generateText({
        prompt,
        systemInstruction: `${systemInstruction}\nCreate safe image editing instructions as text only. Do not call or claim real media generation for legacy prompt tools.`,
        model: getGeminiModels().text,
        maxOutputTokens: 1600,
      });
      return { text, media: null, fallbackMode: 'prompt_only' };
    }
    const result = await editImage({ prompt, systemInstruction, model, settings: imageSettings });
    return { text: result.text, media: result.media, fallbackMode: result.fallbackMode };
  }
  if (capability === 'video_generation' || capability === 'image_to_video') {
    const result = await generateVideo({ prompt, systemInstruction, model });
    return { text: result.text, media: result.media, operationId: result.operationId, fallbackMode: result.fallbackMode, requestedModel: result.requestedModel };
  }
  if (capability === 'document_analysis') return { text: await analyzeDocument({ prompt, systemInstruction, model }), media: null };
  if (capability === 'image_analysis') return { text: await analyzeImage({ prompt, systemInstruction, model }), media: null };
  if (capability === 'video_analysis') return { text: await analyzeVideo({ prompt, systemInstruction, model }), media: null };
  if (capability === 'tool_suggest') {
    const structured = await suggestRelatedTools({ prompt, systemInstruction, model });
    return { text: structured.rawText, structured: structured.json, media: null };
  }
  if (capability === 'intent_classification') {
    const structured = await classifyToolIntent({ prompt, systemInstruction, model });
    return { text: structured.rawText, structured: structured.json, media: null };
  }
  return { text: await generateText({ prompt, systemInstruction, model }), media: null };
}

export async function handleAiRoute(req, res, routeOptions = {}) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, routeOptions.rateLimitKey || 'ai-route', routeOptions.rateLimit || 25, 60_000)) return;

  const started = Date.now();
  const body = await readJson(req);
  const normalized = normalizeBody(body);
  const capability = routeOptions.capability || body.aiCapability || 'text';
  const config = getToolAiConfig({ ...normalized, capability });
  const user = resolveUser(req, body);
  const imageRoute = routeOptions.providerType === 'image' || normalized.category === 'ai-image-studio';
  const provider = imageRoute ? getAIImageProviderConfig() : getAIProviderConfig();
  const imageSettings = imageRoute ? getAiImageSettings() : null;

  if (!config?.aiEnabled) {
    return json(res, 200, {
      configured: false,
      status: 'blocked',
      text: 'Gemini is not enabled for this tool/category yet. Normal tool logic should continue without AI.',
      provider: provider.provider,
      capability,
    });
  }

  if (imageRoute && imageSettings && !imageSettings.enabled) {
    return json(res, 200, {
      configured: false,
      status: 'blocked',
      text: 'AI image generation is disabled by the website owner.',
      provider: provider.provider,
      capability,
    });
  }

  if (imageRoute && user.userId === 'anonymous' && !imageSettings?.guestGenerationEnabled && !['admin', 'super_admin'].includes(user.userRole)) {
    return json(res, 200, {
      configured: false,
      status: 'auth_required',
      text: 'Sign in required. Guest image generation is disabled by owner settings.',
      provider: provider.provider,
      capability,
    });
  }

  if (imageRoute && capability === 'face_swap' && !imageSettings?.faceSwapEnabled && !['admin', 'super_admin'].includes(user.userRole)) {
    return json(res, 200, {
      configured: false,
      status: 'blocked',
      text: 'Face swap is disabled by admin until safety and consent settings are enabled.',
      provider: provider.provider,
      capability,
    });
  }

  if (imageRoute && capability === 'face_swap' && body.consent !== true) {
    return json(res, 200, {
      configured: false,
      status: 'blocked',
      text: 'Consent confirmation is required for this face-related image tool.',
      provider: provider.provider,
      capability,
    });
  }

  if (imageRoute) {
    const uploadValidation = validateImageUploads(body, routeOptions);
    if (!uploadValidation.valid) {
      return json(res, 200, {
        configured: false,
        status: 'blocked',
        text: uploadValidation.message,
        provider: provider.provider,
        capability,
      });
    }
  }

  if (!provider.supported || !provider.apiKey) {
    return json(res, 200, {
      configured: false,
      status: 'missing_key',
      text: providerNotConfigured(provider),
      provider: provider.provider,
      capability,
    });
  }

  const safety = safetyCheck(`${normalized.prompt}\n${normalized.sourceText}`);
  if (!safety.safe) {
    logAiUsage({
      ...user,
      toolId: config.toolId,
      toolSlug: config.slug,
      category: config.category,
      aiCapability: capability,
      model: provider.model,
      promptHash: promptHash(normalized.prompt),
      promptPreview: normalized.prompt.slice(0, 180),
      status: 'blocked',
      errorCode: safety.reason,
      errorMessageSafe: safety.message,
      latencyMs: Date.now() - started,
    });
    return json(res, 200, { configured: false, status: 'blocked', text: safety.message, provider: provider.provider, capability });
  }

  const limit = checkUsageLimit(config, user);
  if (!limit.allowed) {
    logAiUsage({
      ...user,
      toolId: config.toolId,
      toolSlug: config.slug,
      category: config.category,
      aiCapability: capability,
      model: provider.model,
      promptHash: promptHash(normalized.prompt),
      promptPreview: normalized.prompt.slice(0, 180),
      status: 'rate_limited',
      errorCode: 'daily_limit_reached',
      errorMessageSafe: 'Daily AI limit reached.',
      latencyMs: Date.now() - started,
    });
    return json(res, 200, {
      configured: false,
      status: 'rate_limited',
      text: 'Daily AI limit reached for this role/tool. Upgrade or retry tomorrow.',
      usage: limit,
      provider: provider.provider,
      capability,
    });
  }

  const prompt = buildPrompt({ body, normalized, capability });
  const systemInstruction = routeOptions.systemInstruction || 'You are the secure Gemini AI layer for an online tools website. Produce practical, copy-ready output. Use the requested tool context. Never expose secrets. Never fake live data, exact calculations, bank/domain/currency/live lookup results, or media files. If media generation is unavailable, return a prompt-only fallback clearly.';
  const model = process.env[config.modelEnv] || provider.model || getGeminiModels().text;

  try {
    const result = await executeCapability({ capability, prompt, systemInstruction, model, body, provider, imageRoute });
    const disclaimer = disclaimerFor(config.category, capability);
    const log = logAiUsage({
      ...user,
      toolId: config.toolId,
      toolSlug: config.slug,
      category: config.category,
      aiCapability: capability,
      model,
      promptHash: promptHash(normalized.prompt),
      promptPreview: normalized.prompt.slice(0, 180),
      inputType: body.files?.length ? 'file' : 'text',
      outputType: result.media ? 'media' : result.structured ? 'json' : 'text',
      outputUrl: result.media?.url || '',
      status: 'success',
      latencyMs: Date.now() - started,
      estimatedCost: config.estimatedCostLevel,
    });
    const savedHistory = config.category === 'ai-image-studio'
      ? saveAiImageGeneration({
        userId: user.userId,
        userEmail: user.userEmail,
        userRole: user.userRole,
        toolId: config.toolId,
        toolSlug: config.slug,
        category: 'AI Image Studio',
        promptHash: promptHash(normalized.prompt),
        promptPreview: normalized.prompt.slice(0, 180),
        negativePrompt: cleanText(body.negativePrompt || '', 300),
        outputImageUrl: result.media?.url || '',
        thumbnailUrl: result.media?.url || '',
        media: result.media,
        aspectRatio: cleanText(body.aspectRatio || '', 20),
        style: cleanText(body.style || '', 120),
        quality: cleanText(body.quality || '', 40),
        provider: provider.provider,
        model,
        status: result.media ? 'success' : 'success_prompt_only',
        latencyMs: Date.now() - started,
        estimatedCost: config.estimatedCostLevel,
        adsShownCount: user.userRole === 'free' && imageSettings?.adsEnabled ? Number(imageSettings.freeAdSlots || 0) : 0,
        planAtGeneration: user.userRole,
        text: result.text || '',
        logId: log.id,
      })
      : null;
    return json(res, 200, {
      configured: true,
      status: 'success',
      text: result.text || '',
      structured: result.structured,
      media: result.media,
      operationId: result.operationId,
      fallbackMode: result.fallbackMode || '',
      providerWarning: result.providerWarning ? safeErrorMessage(result.providerWarning) : undefined,
      disclaimer,
      provider: provider.provider,
      model,
      capability,
      usage: limit,
      logId: log.id,
      historyId: savedHistory?.id,
    });
  } catch (error) {
    rollbackUsage(config, user);
    const message = safeErrorMessage(error);
    logAiUsage({
      ...user,
      toolId: config.toolId,
      toolSlug: config.slug,
      category: config.category,
      aiCapability: capability,
      model,
      promptHash: promptHash(normalized.prompt),
      promptPreview: normalized.prompt.slice(0, 180),
      status: /quota|billing|limit/i.test(String(error?.message || '')) ? 'quota_exceeded' : 'failed',
      errorCode: 'provider_error',
      errorMessageSafe: message,
      latencyMs: Date.now() - started,
    });
    return json(res, 200, {
      configured: false,
      status: 'failed',
      text: message,
      warning: 'No fake AI output was generated.',
      provider: provider.provider,
      model,
      capability,
    });
  }
}

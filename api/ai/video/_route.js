import { json, rateLimit, readJson } from '../../stripe/_utils.js';
import { cleanText } from '../_aiSafety.js';
import { getToolAiConfig } from '../_toolAiRegistry.js';
import { checkUsageLimit, getUsageSnapshot, logAiUsage, promptHash, resolveUser, rollbackUsage } from '../_usageLimits.js';
import { generateAiVideo, getAiVideoProviderConfig } from './_geminiVideoService.js';
import { checkAiVideoSafety, safeVideoError } from './_aiVideoSafetyService.js';
import { createAiVideoJob, getAiVideoSettings, updateAiVideoJob } from './_aiVideoStore.js';

const IMAGE_RE = /^data:image\/(?:png|jpeg|jpg|webp);base64,[a-z0-9+/=]+$/i;
const VIDEO_RE = /^data:video\/(?:mp4|webm|quicktime);base64,[a-z0-9+/=]+$/i;
const AUDIO_RE = /^data:audio\/(?:mpeg|mp3|wav|webm|mp4|aac);base64,[a-z0-9+/=]+$/i;
const ASPECTS = new Set(['9:16', '16:9', '1:1', '4:5']);
const QUALITIES = new Set(['standard', 'high']);
const FINAL_STATUSES = new Set(['success', 'failed', 'blocked', 'rate_limited', 'quota_exceeded', 'cancelled']);

function estimatedBytes(dataUrl = '') {
  const base64 = String(dataUrl || '').split(',')[1] || '';
  return Math.floor(base64.length * 0.75);
}

function validateDataUrl(value, regex, maxBytes, message) {
  const raw = String(value || '').trim();
  if (!raw) return { valid: true };
  if (!regex.test(raw)) return { valid: false, message };
  if (estimatedBytes(raw) > maxBytes) return { valid: false, message: 'Uploaded file is too large for AI video processing.' };
  return { valid: true };
}

function validateUploads(body = {}, routeOptions = {}) {
  if ((routeOptions.requiresImageUpload || body.requiresImageUpload) && !String(body.inputImage || body.sourceFaceImage || '').trim()) {
    return { valid: false, message: 'Image upload is required for this video tool.' };
  }
  if ((routeOptions.requiresVideoUpload || body.requiresVideoUpload) && !String(body.inputVideo || body.targetVideoUrl || '').trim()) {
    return { valid: false, message: 'Video upload is required for this video tool.' };
  }
  if ((routeOptions.requiresAudioUpload || body.requiresAudioUpload) && !String(body.inputAudio || '').trim()) {
    return { valid: false, message: 'Audio upload is required for this video tool.' };
  }

  const checks = [
    validateDataUrl(body.inputImage || body.sourceFaceImage, IMAGE_RE, 8 * 1024 * 1024, 'Uploaded image type is not supported. Use PNG, JPG, or WEBP.'),
    validateDataUrl(body.sourceFaceImage, IMAGE_RE, 8 * 1024 * 1024, 'Source face image type is not supported. Use PNG, JPG, or WEBP.'),
    validateDataUrl(body.inputVideo, VIDEO_RE, 80 * 1024 * 1024, 'Uploaded video type is not supported. Use MP4, WEBM, or MOV.'),
    validateDataUrl(body.inputAudio, AUDIO_RE, 20 * 1024 * 1024, 'Uploaded audio type is not supported. Use MP3, WAV, AAC, or WEBM.'),
  ];
  return checks.find(check => !check.valid) || { valid: true };
}

function normalizeBody(body = {}, routeOptions = {}) {
  const capability = cleanText(routeOptions.capability || body.capability || body.aiCapability || 'video_generation', 80);
  const toolId = cleanText(body.toolId || body.slug || body.toolSlug || 'ai-video-studio', 140);
  const toolSlug = cleanText(body.toolSlug || body.slug || toolId, 140);
  const prompt = cleanText(body.prompt || body.userInput || body.message || '', 7000);
  const aspectRatio = ASPECTS.has(String(body.aspectRatio || '')) ? String(body.aspectRatio) : '9:16';
  const durationSeconds = Math.max(1, Math.min(60, Number(body.durationSeconds || 5) || 5));
  const quality = QUALITIES.has(String(body.quality || '')) ? String(body.quality) : 'standard';
  const style = cleanText(body.style || 'cinematic', 120);
  const motion = cleanText(body.motion || 'slow', 120);
  const negativePrompt = cleanText(body.negativePrompt || '', 1200);
  return { capability, toolId, toolSlug, prompt, aspectRatio, durationSeconds, quality, style, motion, negativePrompt };
}

function buildProviderPrompt({ normalized, body }) {
  return [
    normalized.prompt,
    `Aspect ratio: ${normalized.aspectRatio}`,
    `Duration: ${normalized.durationSeconds} seconds`,
    `Quality: ${normalized.quality}`,
    `Style: ${normalized.style}`,
    `Motion: ${normalized.motion}`,
    normalized.negativePrompt ? `Negative prompt: ${normalized.negativePrompt}` : '',
    body.options ? `Tool-specific fields: ${JSON.stringify(body.options).slice(0, 2500)}` : '',
  ].filter(Boolean).join('\n');
}

function roleLimit(settings, userRole) {
  if (['admin', 'super_admin'].includes(userRole)) return settings.adminDailyLimit;
  if (userRole === 'business') return settings.businessDailyLimit;
  if (userRole === 'premium') return settings.premiumDailyLimit;
  return settings.freeDailyLimit;
}

function validatePlanAndSettings({ settings, user, normalized, body, routeOptions }) {
  if (!settings.enabled) return 'AI Video Studio is disabled by admin.';
  if (user.userId === 'anonymous' && !settings.guestGenerationEnabled && !['admin', 'super_admin'].includes(user.userRole)) {
    return 'Sign in required. Guest video generation is disabled by owner settings.';
  }
  if (normalized.prompt.length > 7000) return 'Prompt is too long. Please use a shorter video prompt.';
  if (user.userRole === 'free' && normalized.quality !== 'standard') return 'Free users can use standard quality only. Upgrade to Pro for higher quality.';
  const maxDuration = user.userRole === 'free' ? settings.maxFreeDurationSeconds : settings.maxPremiumDurationSeconds;
  if (normalized.durationSeconds > maxDuration && !['admin', 'super_admin'].includes(user.userRole)) {
    return `Your current plan supports max ${maxDuration} seconds.`;
  }
  if ((routeOptions.premiumRequired || body.premiumRequired) && !['premium', 'business', 'admin', 'super_admin'].includes(user.userRole)) {
    return 'This video tool is premium-gated. Upgrade to Pro to use it.';
  }
  if (normalized.capability === 'video_face_swap' && !settings.faceSwapEnabled && !['admin', 'super_admin'].includes(user.userRole)) {
    return 'This identity-sensitive video tool is disabled by admin until safety settings are enabled.';
  }
  if (['talking_avatar', 'talking_photo'].includes(normalized.capability) && !settings.talkingAvatarEnabled && !['admin', 'super_admin'].includes(user.userRole)) {
    return 'This identity-sensitive video tool is disabled by admin until safety settings are enabled.';
  }
  if (normalized.capability === 'lip_sync' && !settings.lipSyncEnabled && !['admin', 'super_admin'].includes(user.userRole)) {
    return 'This identity-sensitive video tool is disabled by admin until safety settings are enabled.';
  }
  if (roleLimit(settings, user.userRole) === 0) return 'AI video generation is not available for your current plan.';
  return '';
}

export function getAiVideoUsageConfig({ toolId = 'ai-video-studio', toolSlug = 'ai-video-studio', capability = 'video_generation' } = {}) {
  const config = getToolAiConfig({
    toolId,
    slug: toolSlug,
    category: 'ai-video-studio',
    capability,
  });
  return config || {
    toolId,
    slug: toolSlug,
    category: 'ai-video-studio',
    aiCapability: capability,
    dailyLimitGroup: 'ai-video-studio',
    freeLimitDaily: Number(process.env.AI_VIDEO_DAILY_FREE_LIMIT || 2),
    premiumLimitDaily: Number(process.env.AI_VIDEO_DAILY_PREMIUM_LIMIT || 20),
    businessLimitDaily: Number(process.env.AI_VIDEO_DAILY_BUSINESS_LIMIT || 100),
    adminLimitDaily: Number(process.env.AI_VIDEO_DAILY_ADMIN_LIMIT || -1),
  };
}

export function getAiVideoUsageSnapshot(body = {}, req = { headers: {} }) {
  const normalized = normalizeBody(body);
  const config = getAiVideoUsageConfig(normalized);
  return getUsageSnapshot(config, resolveUser(req, body));
}

export async function handleAiVideoRoute(req, res, routeOptions = {}) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!rateLimit(req, res, routeOptions.rateLimitKey || 'ai-video-route', routeOptions.rateLimit || 8, 60_000)) return;

  const started = Date.now();
  const body = await readJson(req);
  const normalized = normalizeBody(body, routeOptions);
  const settings = getAiVideoSettings();
  const user = resolveUser(req, body);
  const provider = getAiVideoProviderConfig(settings);
  const config = getAiVideoUsageConfig(normalized);

  const settingsError = validatePlanAndSettings({ settings, user, normalized, body, routeOptions });
  if (settingsError) {
    return json(res, 200, { configured: false, status: settingsError.includes('Upgrade') ? 'rate_limited' : 'blocked', text: settingsError, usage: getUsageSnapshot(config, user), provider: provider.provider, capability: normalized.capability });
  }

  const uploads = validateUploads(body, routeOptions);
  if (!uploads.valid) return json(res, 200, { configured: false, status: 'blocked', text: uploads.message, usage: getUsageSnapshot(config, user), provider: provider.provider, capability: normalized.capability });

  const safety = checkAiVideoSafety({ prompt: `${normalized.prompt}\n${normalized.negativePrompt}`, capability: normalized.capability, consent: body.consent === true });
  if (!safety.safe) {
    logAiUsage({
      ...user,
      toolId: normalized.toolId,
      toolSlug: normalized.toolSlug,
      category: 'ai-video-studio',
      aiCapability: normalized.capability,
      model: provider.model,
      promptHash: promptHash(normalized.prompt),
      promptPreview: normalized.prompt.slice(0, 180),
      status: 'blocked',
      errorCode: safety.code,
      errorMessageSafe: safety.message,
      latencyMs: Date.now() - started,
    });
    return json(res, 200, { configured: false, status: 'blocked', text: safety.message, provider: provider.provider, capability: normalized.capability });
  }

  if (!provider.supported || !provider.apiKey) {
    return json(res, 200, {
      configured: false,
      status: 'missing_key',
      text: 'AI video generation is not configured by the website owner.',
      provider: provider.provider,
      keyPresent: false,
      capability: normalized.capability,
    });
  }

  const limit = checkUsageLimit(config, user);
  if (!limit.allowed) {
    logAiUsage({
      ...user,
      toolId: normalized.toolId,
      toolSlug: normalized.toolSlug,
      category: 'ai-video-studio',
      aiCapability: normalized.capability,
      model: provider.model,
      promptHash: promptHash(normalized.prompt),
      promptPreview: normalized.prompt.slice(0, 180),
      status: 'rate_limited',
      errorCode: 'daily_limit_reached',
      errorMessageSafe: 'Daily AI video limit reached.',
      latencyMs: Date.now() - started,
    });
    return json(res, 200, {
      configured: false,
      status: 'rate_limited',
      text: 'You used your 2 free videos today. Upgrade to Pro for more AI video generations.',
      usage: limit,
      provider: provider.provider,
      capability: normalized.capability,
    });
  }

  const job = createAiVideoJob({
    ...user,
    userId: user.userId,
    userEmail: user.userEmail,
    userRole: user.userRole,
    toolId: normalized.toolId,
    toolSlug: normalized.toolSlug,
    promptHash: promptHash(normalized.prompt),
    promptPreview: normalized.prompt.slice(0, 180),
    negativePrompt: normalized.negativePrompt,
    aspectRatio: normalized.aspectRatio,
    durationSeconds: normalized.durationSeconds,
    quality: normalized.quality,
    style: normalized.style,
    motion: normalized.motion,
    provider: provider.provider,
    model: provider.model,
    status: 'processing',
    progressPercent: 25,
    adsShownCount: user.userRole === 'free' && settings.adsEnabled ? Number(settings.freeAdSlots || 0) : 0,
    planAtGeneration: user.userRole,
    watermarkApplied: user.userRole === 'free' && settings.watermarkFreeVideos,
  });

  try {
    const result = await generateAiVideo({
      prompt: buildProviderPrompt({ normalized, body }),
      systemInstruction: 'You are the secure AI Video Studio backend. Generate one safe real video when Gemini/Veo media output is supported. Use backend-only credentials, enforce safety, and never expose secrets. If media cannot be rendered, return a prompt-only fallback.',
      settings: normalized,
      operation: normalized.capability,
      providerConfig: provider,
    });
    const status = result.media?.url ? 'success' : 'success';
    const saved = updateAiVideoJob(job.id, {
      status,
      progressPercent: 100,
      providerJobId: result.providerJobId || '',
      outputVideoUrl: result.media?.url || '',
      thumbnailUrl: result.media?.thumbnailUrl || '',
      text: result.text || '',
      fallbackMode: result.fallbackMode || '',
      errorCode: result.fallbackMode ? 'model_unavailable_fallback' : '',
      errorMessageSafe: result.fallbackMode ? 'This video model is not available right now. You can still create a professional video prompt.' : '',
      latencyMs: Date.now() - started,
    }) || job;
    const log = logAiUsage({
      ...user,
      toolId: normalized.toolId,
      toolSlug: normalized.toolSlug,
      category: 'ai-video-studio',
      aiCapability: normalized.capability,
      provider: provider.provider,
      model: provider.model,
      promptHash: promptHash(normalized.prompt),
      promptPreview: normalized.prompt.slice(0, 180),
      inputType: body.inputVideo ? 'video' : body.inputImage ? 'image' : body.inputAudio ? 'audio' : 'text',
      outputType: result.media?.url ? 'video' : 'text',
      outputUrl: result.media?.url || '',
      status: 'success',
      latencyMs: Date.now() - started,
      estimatedCost: 'very_high',
    });
    return json(res, 200, {
      ...saved,
      jobId: saved.id,
      configured: true,
      provider: provider.provider,
      model: provider.model,
      capability: normalized.capability,
      usage: limit,
      logId: log.id,
    });
  } catch (error) {
    rollbackUsage(config, user);
    const message = safeVideoError(error);
    const failedStatus = /quota|billing|limit/i.test(String(error?.message || '')) ? 'quota_exceeded' : 'failed';
    const failed = updateAiVideoJob(job.id, {
      status: failedStatus,
      progressPercent: 100,
      errorCode: 'provider_error',
      errorMessageSafe: message,
      text: message,
      latencyMs: Date.now() - started,
    }) || job;
    logAiUsage({
      ...user,
      toolId: normalized.toolId,
      toolSlug: normalized.toolSlug,
      category: 'ai-video-studio',
      aiCapability: normalized.capability,
      provider: provider.provider,
      model: provider.model,
      promptHash: promptHash(normalized.prompt),
      promptPreview: normalized.prompt.slice(0, 180),
      status: failedStatus,
      errorCode: 'provider_error',
      errorMessageSafe: message,
      latencyMs: Date.now() - started,
    });
    return json(res, 200, {
      ...failed,
      jobId: failed.id,
      configured: false,
      status: failedStatus,
      text: message,
      provider: provider.provider,
      model: provider.model,
      capability: normalized.capability,
    });
  }
}

export function isFinalAiVideoStatus(status) {
  return FINAL_STATUSES.has(String(status || ''));
}

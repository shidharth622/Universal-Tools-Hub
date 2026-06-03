import { getUsageLogs } from '../_usageLimits.js';

const history = [];
let runtimeSettings = {};

function envBool(name, fallback = false) {
  const value = process.env[name];
  if (value === undefined || value === '') return fallback;
  return String(value).toLowerCase() === 'true';
}

function envNumber(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) ? value : fallback;
}

export function getAiImageSettings() {
  return {
    enabled: envBool('AI_IMAGE_STUDIO_ENABLED', true),
    provider: process.env.AI_IMAGE_PROVIDER || 'gemini',
    model: process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image',
    advancedModel: process.env.GEMINI_IMAGE_ADVANCED_MODEL || 'imagen-4.0-generate-preview',
    freeDailyLimit: envNumber('AI_IMAGE_DAILY_FREE_LIMIT', 5),
    premiumDailyLimit: envNumber('AI_IMAGE_DAILY_PREMIUM_LIMIT', 100),
    adminDailyLimit: envNumber('AI_IMAGE_DAILY_ADMIN_LIMIT', -1),
    adsEnabled: envBool('AI_IMAGE_ADS_ENABLED', true),
    freeAdSlots: envNumber('AI_IMAGE_FREE_AD_SLOTS', 3),
    watermarkFreeImages: envBool('AI_IMAGE_WATERMARK_FREE_IMAGES', false),
    guestGenerationEnabled: envBool('AI_IMAGE_GUEST_GENERATION_ENABLED', false),
    faceSwapEnabled: envBool('AI_IMAGE_FACE_SWAP_ENABLED', false),
    adProvider: process.env.AI_IMAGE_AD_PROVIDER || 'placeholder',
    preGenerationAdCode: process.env.AI_IMAGE_PRE_GENERATION_AD_CODE || '',
    progressGenerationAdCode: process.env.AI_IMAGE_PROGRESS_GENERATION_AD_CODE || '',
    resultAreaAdCode: process.env.AI_IMAGE_RESULT_AREA_AD_CODE || '',
    updatedAt: new Date().toISOString(),
    ...runtimeSettings,
  };
}

export function updateAiImageSettings(patch = {}) {
  const allowed = [
    'enabled',
    'provider',
    'model',
    'advancedModel',
    'freeDailyLimit',
    'premiumDailyLimit',
    'adminDailyLimit',
    'adsEnabled',
    'freeAdSlots',
    'watermarkFreeImages',
    'guestGenerationEnabled',
    'faceSwapEnabled',
    'adProvider',
    'preGenerationAdCode',
    'progressGenerationAdCode',
    'resultAreaAdCode',
  ];
  runtimeSettings = Object.fromEntries(Object.entries({ ...runtimeSettings, ...patch }).filter(([key]) => allowed.includes(key)));
  return getAiImageSettings();
}

export function saveAiImageGeneration(entry = {}) {
  const record = {
    id: entry.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    category: 'AI Image Studio',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'success',
    ...entry,
  };
  history.unshift(record);
  history.splice(1500);
  return record;
}

export function getAiImageHistory({ userId = 'anonymous', userRole = 'free', toolId = '', limit = 40 } = {}) {
  const max = Math.max(1, Math.min(200, Number(limit) || 40));
  const role = String(userRole || '').toLowerCase();
  return history
    .filter(item => role === 'admin' || role === 'super_admin' || item.userId === userId)
    .filter(item => !toolId || item.toolId === toolId)
    .slice(0, max);
}

export function deleteAiImageGeneration({ id, userId = 'anonymous', userRole = 'free' } = {}) {
  const index = history.findIndex(item => item.id === id);
  if (index < 0) return false;
  const item = history[index];
  const role = String(userRole || '').toLowerCase();
  if (role !== 'admin' && role !== 'super_admin' && item.userId !== userId) return false;
  history.splice(index, 1);
  return true;
}

export function getAiImageAdminSnapshot() {
  const logs = getUsageLogs(500).filter(log => log.category === 'ai-image-studio');
  const today = new Date().toISOString().slice(0, 10);
  const todayGenerations = logs.filter(log => String(log.createdAt || '').startsWith(today));
  return {
    totalGenerations: history.length,
    todayGenerations: todayGenerations.length,
    freeUserGenerations: logs.filter(log => log.userRole === 'free' && log.status === 'success').length,
    premiumUserGenerations: logs.filter(log => log.userRole === 'premium' && log.status === 'success').length,
    failedGenerations: logs.filter(log => log.status === 'failed' || log.status === 'quota_exceeded').length,
    blockedPrompts: logs.filter(log => log.status === 'blocked').length,
    estimatedCost: logs.filter(log => log.status === 'success').length,
    adImpressionsShown: history.reduce((sum, item) => sum + Number(item.adsShownCount || 0), 0),
    upgradeConversions: 0,
    recentLogs: logs.slice(0, 80),
  };
}

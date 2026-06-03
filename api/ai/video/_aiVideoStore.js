import { getUsageLogs } from '../_usageLimits.js';

const jobs = [];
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

export function getAiVideoSettings() {
  return {
    enabled: envBool('AI_VIDEO_STUDIO_ENABLED', true),
    provider: process.env.AI_VIDEO_PROVIDER || 'gemini',
    model: process.env.GEMINI_VIDEO_MODEL || 'veo-3.1-generate-preview',
    fastModel: process.env.GEMINI_VIDEO_FAST_MODEL || 'veo-3.1-fast-generate-preview',
    freeDailyLimit: envNumber('AI_VIDEO_DAILY_FREE_LIMIT', 2),
    premiumDailyLimit: envNumber('AI_VIDEO_DAILY_PREMIUM_LIMIT', 20),
    businessDailyLimit: envNumber('AI_VIDEO_DAILY_BUSINESS_LIMIT', 100),
    adminDailyLimit: envNumber('AI_VIDEO_DAILY_ADMIN_LIMIT', -1),
    adsEnabled: envBool('AI_VIDEO_ADS_ENABLED', true),
    freeAdSlots: envNumber('AI_VIDEO_FREE_AD_SLOTS', 7),
    maxFreeDurationSeconds: envNumber('AI_VIDEO_MAX_FREE_DURATION_SECONDS', 5),
    maxPremiumDurationSeconds: envNumber('AI_VIDEO_MAX_PREMIUM_DURATION_SECONDS', 30),
    defaultAspectRatio: process.env.AI_VIDEO_DEFAULT_ASPECT_RATIO || '9:16',
    watermarkFreeVideos: envBool('AI_VIDEO_WATERMARK_FREE_VIDEOS', true),
    guestGenerationEnabled: envBool('AI_VIDEO_GUEST_GENERATION_ENABLED', false),
    faceSwapEnabled: envBool('AI_VIDEO_FACE_SWAP_ENABLED', false),
    talkingAvatarEnabled: envBool('AI_VIDEO_TALKING_AVATAR_ENABLED', false),
    lipSyncEnabled: envBool('AI_VIDEO_LIP_SYNC_ENABLED', false),
    adProvider: process.env.AI_VIDEO_AD_PROVIDER || 'placeholder',
    videoToolTopAdCode: process.env.AI_VIDEO_TOOL_TOP_AD_CODE || '',
    videoPreGenerationAdCode: process.env.AI_VIDEO_PRE_GENERATION_AD_CODE || '',
    videoProgressAdCode: process.env.AI_VIDEO_PROGRESS_AD_CODE || '',
    videoDesktopSideAdCode: process.env.AI_VIDEO_DESKTOP_SIDE_AD_CODE || '',
    videoResultAreaAdCode: process.env.AI_VIDEO_RESULT_AREA_AD_CODE || '',
    videoRelatedToolsAdCode: process.env.AI_VIDEO_RELATED_TOOLS_AD_CODE || '',
    videoFooterAdCode: process.env.AI_VIDEO_FOOTER_AD_CODE || '',
    safeAdMode: envBool('AI_VIDEO_SAFE_AD_MODE', true),
    rewardedAdsEnabled: envBool('AI_VIDEO_REWARDED_ADS_ENABLED', false),
    updatedAt: new Date().toISOString(),
    ...runtimeSettings,
  };
}

export function updateAiVideoSettings(patch = {}) {
  const allowed = [
    'enabled',
    'provider',
    'model',
    'fastModel',
    'freeDailyLimit',
    'premiumDailyLimit',
    'businessDailyLimit',
    'adminDailyLimit',
    'adsEnabled',
    'freeAdSlots',
    'watermarkFreeVideos',
    'guestGenerationEnabled',
    'maxFreeDurationSeconds',
    'maxPremiumDurationSeconds',
    'faceSwapEnabled',
    'talkingAvatarEnabled',
    'lipSyncEnabled',
    'adProvider',
    'videoToolTopAdCode',
    'videoPreGenerationAdCode',
    'videoProgressAdCode',
    'videoDesktopSideAdCode',
    'videoResultAreaAdCode',
    'videoRelatedToolsAdCode',
    'videoFooterAdCode',
    'safeAdMode',
    'rewardedAdsEnabled',
  ];
  runtimeSettings = Object.fromEntries(Object.entries({ ...runtimeSettings, ...patch }).filter(([key]) => allowed.includes(key)));
  return getAiVideoSettings();
}

export function createAiVideoJob(entry = {}) {
  const now = new Date().toISOString();
  const job = {
    id: entry.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    category: 'AI Video Studio',
    status: 'queued',
    progressPercent: 5,
    createdAt: now,
    updatedAt: now,
    ...entry,
  };
  jobs.unshift(job);
  jobs.splice(2000);
  return job;
}

export function updateAiVideoJob(id, patch = {}) {
  const index = jobs.findIndex(job => job.id === id || job.providerJobId === id);
  if (index < 0) return null;
  jobs[index] = {
    ...jobs[index],
    ...patch,
    updatedAt: new Date().toISOString(),
    completedAt: ['success', 'failed', 'blocked', 'rate_limited', 'quota_exceeded', 'cancelled'].includes(String(patch.status || '')) ? new Date().toISOString() : jobs[index].completedAt,
  };
  if (jobs[index].status === 'success') saveAiVideoHistory(jobs[index]);
  return jobs[index];
}

export function getAiVideoJob({ id, userId = 'anonymous', userRole = 'free' } = {}) {
  const job = jobs.find(item => item.id === id || item.providerJobId === id);
  if (!job) return null;
  const role = String(userRole || '').toLowerCase();
  if (!['admin', 'super_admin'].includes(role) && job.userId !== userId) return null;
  return advanceSyntheticProgress(job);
}

function advanceSyntheticProgress(job) {
  if (!['queued', 'processing', 'rendering', 'finalizing'].includes(String(job.status || ''))) return job;
  const ageMs = Date.now() - new Date(job.createdAt || Date.now()).getTime();
  if (ageMs > 12000 && job.outputVideoUrl) return updateAiVideoJob(job.id, { status: 'success', progressPercent: 100 }) || job;
  if (ageMs > 9000) return updateAiVideoJob(job.id, { status: 'finalizing', progressPercent: Math.max(job.progressPercent || 0, 82) }) || job;
  if (ageMs > 5000) return updateAiVideoJob(job.id, { status: 'rendering', progressPercent: Math.max(job.progressPercent || 0, 58) }) || job;
  if (ageMs > 1500) return updateAiVideoJob(job.id, { status: 'processing', progressPercent: Math.max(job.progressPercent || 0, 26) }) || job;
  return job;
}

export function cancelAiVideoJob({ id, userId = 'anonymous', userRole = 'free' } = {}) {
  const job = getAiVideoJob({ id, userId, userRole });
  if (!job) return null;
  if (['success', 'failed', 'blocked', 'rate_limited', 'quota_exceeded'].includes(String(job.status || ''))) return job;
  return updateAiVideoJob(job.id, { status: 'cancelled', progressPercent: 0, errorCode: 'cancelled', errorMessageSafe: 'Video generation was cancelled.' });
}

export function saveAiVideoHistory(entry = {}) {
  const id = entry.historyId || entry.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  if (history.some(item => item.id === id)) return history.find(item => item.id === id);
  const record = {
    id,
    jobId: entry.id || entry.jobId || id,
    category: 'AI Video Studio',
    createdAt: entry.createdAt || new Date().toISOString(),
    ...entry,
  };
  history.unshift(record);
  history.splice(5000);
  return record;
}

export function getAiVideoHistory({ userId = 'anonymous', userRole = 'free', toolId = '', limit = 60 } = {}) {
  const max = Math.max(1, Math.min(500, Number(limit) || 60));
  const role = String(userRole || '').toLowerCase();
  return history
    .filter(item => ['admin', 'super_admin'].includes(role) || item.userId === userId)
    .filter(item => !toolId || item.toolId === toolId)
    .filter(item => !item.deletedAt)
    .slice(0, max);
}

export function deleteAiVideoHistory({ id, userId = 'anonymous', userRole = 'free' } = {}) {
  const index = history.findIndex(item => item.id === id || item.jobId === id);
  if (index < 0) return false;
  const item = history[index];
  const role = String(userRole || '').toLowerCase();
  if (!['admin', 'super_admin'].includes(role) && item.userId !== userId) return false;
  history[index] = { ...item, deletedAt: new Date().toISOString() };
  return true;
}

export function getAiVideoAdminSnapshot() {
  const logs = getUsageLogs(500).filter(log => log.category === 'ai-video-studio');
  const today = new Date().toISOString().slice(0, 10);
  const todayGenerations = logs.filter(log => String(log.createdAt || '').startsWith(today));
  return {
    totalVideoGenerations: history.length,
    todayVideoGenerations: todayGenerations.length,
    freeUserGenerations: logs.filter(log => log.userRole === 'free' && log.status === 'success').length,
    premiumUserGenerations: logs.filter(log => log.userRole === 'premium' && log.status === 'success').length,
    businessUserGenerations: logs.filter(log => log.userRole === 'business' && log.status === 'success').length,
    failedGenerations: logs.filter(log => ['failed', 'quota_exceeded'].includes(String(log.status))).length,
    blockedPrompts: logs.filter(log => log.status === 'blocked').length,
    estimatedCost: logs.filter(log => log.status === 'success').length * 1,
    adImpressionsShown: history.reduce((sum, item) => sum + Number(item.adsShownCount || 0), 0),
    upgradeConversions: 0,
    averageGenerationTime: Math.round(logs.reduce((sum, log) => sum + Number(log.latencyMs || 0), 0) / Math.max(1, logs.length)),
    mostUsedVideoTools: Object.entries(logs.reduce((acc, log) => {
      const key = log.toolId || 'unknown';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {})).sort((a, b) => b[1] - a[1]).slice(0, 10),
    recentLogs: logs.slice(0, 100),
  };
}

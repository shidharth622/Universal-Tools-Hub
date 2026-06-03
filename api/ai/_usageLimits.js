import { createHash } from 'node:crypto';

const usageBuckets = new Map();
const usageLogs = [];

function dayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function promptHash(text = '') {
  return createHash('sha256').update(String(text || '')).digest('hex');
}

export function resolveUser(req, body = {}) {
  const roleFromBody = String(body.userRole || body.role || '').toLowerCase();
  const roleFromHeader = String(req.headers?.['x-user-role'] || '').toLowerCase();
  const role = ['premium', 'business', 'admin', 'super_admin'].includes(roleFromHeader)
    ? roleFromHeader
    : ['premium', 'business', 'admin', 'super_admin'].includes(roleFromBody)
      ? roleFromBody
      : 'free';
  return {
    userId: String(body.userId || req.headers?.['x-user-id'] || 'anonymous').slice(0, 160),
    userEmail: String(body.userEmail || req.headers?.['x-user-email'] || '').slice(0, 220),
    userRole: role,
  };
}

export function getDailyLimit(config, user) {
  return user.userRole === 'super_admin' || user.userRole === 'admin'
    ? config.adminLimitDaily
    : user.userRole === 'business'
      ? (config.businessLimitDaily ?? config.premiumLimitDaily)
      : user.userRole === 'premium'
      ? config.premiumLimitDaily
      : config.freeLimitDaily;
}

function usageKey(config, user) {
  const group = config.dailyLimitGroup || config.toolId;
  return `${dayKey()}:${user.userId}:${group}:${config.aiCapability}`;
}

export function getUsageSnapshot(config, user) {
  const limit = getDailyLimit(config, user);
  if (limit < 0) return { allowed: true, remaining: -1, used: 0, limit, role: user.userRole };
  const used = usageBuckets.get(usageKey(config, user)) || 0;
  return { allowed: used < limit, remaining: Math.max(0, limit - used), used, limit, role: user.userRole };
}

export function checkUsageLimit(config, user) {
  const limit = getDailyLimit(config, user);
  if (limit < 0) return { allowed: true, remaining: -1, used: 0, limit };
  const key = usageKey(config, user);
  const used = usageBuckets.get(key) || 0;
  if (used >= limit) return { allowed: false, remaining: 0, used, limit };
  usageBuckets.set(key, used + 1);
  return { allowed: true, remaining: Math.max(0, limit - used - 1), used: used + 1, limit };
}

export function rollbackUsage(config, user) {
  const key = usageKey(config, user);
  const used = usageBuckets.get(key) || 0;
  if (used > 0) usageBuckets.set(key, used - 1);
}

export function logAiUsage(entry) {
  const safeEntry = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    provider: 'gemini',
    createdAt: new Date().toISOString(),
    ...entry,
  };
  usageLogs.unshift(safeEntry);
  usageLogs.splice(2000);
  return safeEntry;
}

export function getUsageLogs(limit = 100) {
  return usageLogs.slice(0, Math.max(1, Math.min(500, Number(limit) || 100)));
}

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore';
import { db } from './firebase';
import type { UserPlan, UserProfile, UserRole, UserStatus } from './firebaseAuth';
import { isActiveAdminProfile, isActiveSuperAdminProfile } from './adminPermissions';
import { categories, tools } from '../data/tools';

export type AdminDocument<T extends Record<string, unknown> = Record<string, unknown>> = T & {
  id: string;
};

export type AdminCollectionKey =
  | 'users'
  | 'tools'
  | 'aiTools'
  | 'aiVideoSettings'
  | 'aiVideoJobs'
  | 'aiVideoUsageDaily'
  | 'aiVideoHistory'
  | 'aiUsageLogs'
  | 'aiVideoToolRegistry'
  | 'categories'
  | 'plans'
  | 'subscriptions'
  | 'payments'
  | 'coupons'
  | 'ads'
  | 'blogPosts'
  | 'legalPages'
  | 'supportTickets'
  | 'contactMessages'
  | 'notifications'
  | 'emailCampaigns'
  | 'reports'
  | 'securityLogs'
  | 'analyticsEvents'
  | 'dailyMetrics'
  | 'toolMetrics'
  | 'userMetrics'
  | 'revenueMetrics'
  | 'apiHealthLogs'
  | 'errorLogs'
  | 'webhookLogs'
  | 'auditLogs'
  | 'adminActivityLogs'
  | 'systemHealth'
  | 'siteSettings'
  | 'globalSettings'
  | 'featureFlags'
  | 'seoSettings'
  | 'aiAssistantSettings'
  | 'adminNotes'
  | 'backupExports'
  | 'storageFiles'
  | 'adminLogs';

export type DashboardStats = {
  totalUsers: number;
  adminUsers: number;
  premiumUsers: number;
  freeUsers: number;
  blockedUsers: number;
  activeUsers: number;
  deletedUsers: number;
  verifiedEmailUsers: number;
  googleLoginUsers: number;
  emailPasswordUsers: number;
  totalTools: number;
  activeTools: number;
  aiTools: number;
  categories: number;
  payments: number;
  totalRevenue: number;
  revenueToday: number;
  revenueThisMonth: number;
  failedPayments: number;
  refunds: number;
  subscriptions: number;
  activeSubscriptions: number;
  openSupportTickets: number;
  notifications: number;
  reports: number;
  analyticsEvents: number;
  aiUsageLogs: number;
  errorLogs: number;
  webhookLogs: number;
  localFallback: boolean;
};

export const adminCollections: Record<string, AdminCollectionKey> = {
  users: 'users',
  admins: 'users',
  tools: 'tools',
  aiTools: 'aiTools',
  aiVideoSettings: 'aiVideoSettings',
  aiVideoJobs: 'aiVideoJobs',
  aiVideoUsageDaily: 'aiVideoUsageDaily',
  aiVideoHistory: 'aiVideoHistory',
  aiUsageLogs: 'aiUsageLogs',
  aiVideoToolRegistry: 'aiVideoToolRegistry',
  categories: 'categories',
  plans: 'plans',
  subscriptions: 'subscriptions',
  payments: 'payments',
  coupons: 'coupons',
  ads: 'ads',
  blog: 'blogPosts',
  legal: 'legalPages',
  support: 'supportTickets',
  contactMessages: 'contactMessages',
  notifications: 'notifications',
  emailCampaigns: 'emailCampaigns',
  reports: 'reports',
  security: 'securityLogs',
  analytics: 'analyticsEvents',
  dailyMetrics: 'dailyMetrics',
  toolMetrics: 'toolMetrics',
  userMetrics: 'userMetrics',
  revenueMetrics: 'revenueMetrics',
  apiHealth: 'apiHealthLogs',
  errorLogs: 'errorLogs',
  webhookLogs: 'webhookLogs',
  auditLogs: 'auditLogs',
  adminActivity: 'adminActivityLogs',
  systemHealth: 'systemHealth',
  globalSettings: 'globalSettings',
  featureFlags: 'featureFlags',
  adminNotes: 'adminNotes',
  backupExports: 'backupExports',
  storageFiles: 'storageFiles',
  logs: 'adminLogs',
};

export function isAdminProfile(profile: UserProfile | null | undefined) {
  return isActiveAdminProfile(profile);
}

export function isSuperAdminProfile(profile: UserProfile | null | undefined) {
  return isActiveSuperAdminProfile(profile);
}

export function requireAdmin(profile: UserProfile | null | undefined) {
  if (!isAdminProfile(profile)) throw new Error('Admin permission required.');
}

export function requireSuperAdmin(profile: UserProfile | null | undefined) {
  if (!isSuperAdminProfile(profile)) throw new Error('Super admin permission required.');
}

function requireDb() {
  if (!db) throw new Error('Firestore is not configured. Add Firebase env values first.');
  return db;
}

function cleanPayload<T extends Record<string, unknown>>(payload: T) {
  return Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined)) as T;
}

function normalizeDoc<T extends Record<string, unknown>>(id: string, data: DocumentData): AdminDocument<T> {
  return { id, ...(data as T) };
}

export async function writeSecurityLog(
  actor: UserProfile | null | undefined,
  action: string,
  metadata: Record<string, unknown> = {},
  severity: 'info' | 'warning' | 'error' | 'critical' = 'info',
) {
  const firestore = requireDb();
  if (!actor?.uid) return;
  const logPayload = {
    action,
    actorUid: actor.uid,
    actorEmail: actor.email || null,
    targetType: metadata.targetType || null,
    targetId: metadata.targetId || null,
    severity,
    metadata,
    createdAt: serverTimestamp(),
  };
  await addDoc(collection(firestore, 'securityLogs'), logPayload);
  await addDoc(collection(firestore, 'adminActivityLogs'), logPayload).catch(() => undefined);
}

export async function getAdminCollection<T extends Record<string, unknown>>(
  key: AdminCollectionKey,
  maxDocs = 100,
): Promise<AdminDocument<T>[]> {
  const firestore = requireDb();
  const ref = collection(firestore, key);
  const snapshot = await getDocs(query(ref, limit(maxDocs)));
  return snapshot.docs.map(item => normalizeDoc<T>(item.id, item.data()));
}

export async function getRecentAdminLogs(maxDocs = 40) {
  const firestore = requireDb();
  try {
    const snapshot = await getDocs(query(collection(firestore, 'securityLogs'), orderBy('createdAt', 'desc'), limit(maxDocs)));
    return snapshot.docs.map(item => normalizeDoc(item.id, item.data()));
  } catch {
    const snapshot = await getDocs(query(collection(firestore, 'securityLogs'), limit(maxDocs)));
    return snapshot.docs.map(item => normalizeDoc(item.id, item.data()));
  }
}

export async function getCurrentUserProfile(uid: string) {
  const firestore = requireDb();
  const snapshot = await getDoc(doc(firestore, 'users', uid));
  return snapshot.exists() ? normalizeDoc<UserProfile & Record<string, unknown>>(snapshot.id, snapshot.data()) : null;
}

export async function updateUserRole(actor: UserProfile, userId: string, role: UserRole) {
  requireSuperAdmin(actor);
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'users', userId), {
    role,
    updatedAt: serverTimestamp(),
  });
  await writeSecurityLog(actor, 'user.role.update', { targetType: 'user', targetId: userId, role }, 'warning');
}

export async function updateUserStatus(actor: UserProfile, userId: string, status: UserStatus) {
  requireAdmin(actor);
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'users', userId), {
    status,
    updatedAt: serverTimestamp(),
  });
  await writeSecurityLog(actor, 'user.status.update', { targetType: 'user', targetId: userId, status }, status === 'active' ? 'info' : 'warning');
}

export async function updateUserPlan(actor: UserProfile, userId: string, plan: UserPlan) {
  requireSuperAdmin(actor);
  const firestore = requireDb();
  await updateDoc(doc(firestore, 'users', userId), {
    plan,
    updatedAt: serverTimestamp(),
  });
  await writeSecurityLog(actor, 'user.plan.update', { targetType: 'user', targetId: userId, plan }, 'warning');
}

export async function saveAdminDocument(
  actor: UserProfile,
  collectionKey: AdminCollectionKey,
  documentId: string,
  payload: Record<string, unknown>,
  options: { merge?: boolean; superAdminOnly?: boolean } = {},
) {
  if (options.superAdminOnly) requireSuperAdmin(actor);
  else requireAdmin(actor);

  const firestore = requireDb();
  const cleaned = cleanPayload({
    ...payload,
    updatedAt: serverTimestamp(),
  });
  await setDoc(doc(firestore, collectionKey, documentId), cleaned, { merge: options.merge ?? true });
  await writeSecurityLog(actor, `${collectionKey}.save`, { targetType: collectionKey, targetId: documentId });
}

export async function updateAdminDocument(
  actor: UserProfile,
  collectionKey: AdminCollectionKey,
  documentId: string,
  payload: Record<string, unknown>,
  options: { superAdminOnly?: boolean } = {},
) {
  if (options.superAdminOnly) requireSuperAdmin(actor);
  else requireAdmin(actor);

  const firestore = requireDb();
  await updateDoc(doc(firestore, collectionKey, documentId), cleanPayload({
    ...payload,
    updatedAt: serverTimestamp(),
  }));
  await writeSecurityLog(actor, `${collectionKey}.update`, { targetType: collectionKey, targetId: documentId });
}

export async function disableAdminDocument(actor: UserProfile, collectionKey: AdminCollectionKey, documentId: string) {
  requireAdmin(actor);
  const firestore = requireDb();
  await updateDoc(doc(firestore, collectionKey, documentId), {
    status: 'disabled',
    updatedAt: serverTimestamp(),
  });
  await writeSecurityLog(actor, `${collectionKey}.disable`, { targetType: collectionKey, targetId: documentId }, 'warning');
}

export async function deleteAdminDocument(actor: UserProfile, collectionKey: AdminCollectionKey, documentId: string) {
  requireSuperAdmin(actor);
  const firestore = requireDb();
  await deleteDoc(doc(firestore, collectionKey, documentId));
  await writeSecurityLog(actor, `${collectionKey}.delete`, { targetType: collectionKey, targetId: documentId }, 'critical');
}

async function safeCount(collectionKey: AdminCollectionKey, maxDocs = 500) {
  try {
    return (await getAdminCollection(collectionKey, maxDocs)).length;
  } catch {
    return 0;
  }
}

function toMillis(value: unknown) {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (typeof value === 'object' && value && 'toDate' in value && typeof (value as { toDate?: unknown }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().getTime();
  }
  return 0;
}

function paymentAmount(row: Record<string, unknown>) {
  const raw = Number(row.amount ?? row.amountPaid ?? row.total ?? 0);
  if (!Number.isFinite(raw)) return 0;
  return raw > 1000 && Number.isInteger(raw) ? raw / 100 : raw;
}

function isPaidStatus(status: unknown) {
  return ['paid', 'succeeded', 'success', 'completed', 'active'].includes(String(status || '').toLowerCase());
}

export async function getDashboardStats(): Promise<DashboardStats> {
  if (!db) {
    return {
      totalUsers: 0,
      adminUsers: 0,
      premiumUsers: 0,
      freeUsers: 0,
      blockedUsers: 0,
      activeUsers: 0,
      deletedUsers: 0,
      verifiedEmailUsers: 0,
      googleLoginUsers: 0,
      emailPasswordUsers: 0,
      totalTools: tools.length,
      activeTools: tools.filter(tool => tool.isFree !== false).length,
      aiTools: tools.filter(tool => tool.category === 'ai' || tool.requiresApi).length,
      categories: categories.length,
      payments: 0,
      totalRevenue: 0,
      revenueToday: 0,
      revenueThisMonth: 0,
      failedPayments: 0,
      refunds: 0,
      subscriptions: 0,
      activeSubscriptions: 0,
      openSupportTickets: 0,
      notifications: 0,
      reports: 0,
      analyticsEvents: 0,
      aiUsageLogs: 0,
      errorLogs: 0,
      webhookLogs: 0,
      localFallback: true,
    };
  }

  const users = await getAdminCollection<UserProfile & Record<string, unknown>>('users', 500).catch(() => []);
  const tickets = await getAdminCollection('supportTickets', 200).catch(() => []);
  const payments = await getAdminCollection('payments', 500).catch(() => []);
  const subscriptions = await getAdminCollection('subscriptions', 500).catch(() => []);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);
  const paidRows = payments.filter(payment => isPaidStatus(payment.status));
  const refundRows = payments.filter(payment => ['refund', 'refunded', 'chargeback'].some(status => String(payment.status || '').toLowerCase().includes(status)));
  return {
    totalUsers: users.length,
    adminUsers: users.filter(user => user.role === 'admin' || user.role === 'super_admin').length,
    premiumUsers: users.filter(user => ['pro', 'premium', 'lifetime'].includes(String(user.plan))).length,
    freeUsers: users.filter(user => !user.plan || user.plan === 'free').length,
    blockedUsers: users.filter(user => ['blocked', 'suspended', 'banned', 'deleted'].includes(String(user.status))).length,
    activeUsers: users.filter(user => user.status === 'active').length,
    deletedUsers: users.filter(user => user.status === 'deleted').length,
    verifiedEmailUsers: users.filter(user => user.emailVerified === true).length,
    googleLoginUsers: users.filter(user => String(user.provider || '').includes('google')).length,
    emailPasswordUsers: users.filter(user => String(user.provider || 'password').includes('password')).length,
    totalTools: tools.length,
    activeTools: tools.filter(tool => tool.isFree !== false).length,
    aiTools: tools.filter(tool => tool.category === 'ai' || tool.requiresApi).length,
    categories: categories.length,
    payments: payments.length,
    totalRevenue: Math.round(paidRows.reduce((sum, row) => sum + paymentAmount(row), 0) * 100) / 100,
    revenueToday: Math.round(paidRows.filter(row => toMillis(row.createdAt) >= startOfToday.getTime()).reduce((sum, row) => sum + paymentAmount(row), 0) * 100) / 100,
    revenueThisMonth: Math.round(paidRows.filter(row => toMillis(row.createdAt) >= startOfMonth.getTime()).reduce((sum, row) => sum + paymentAmount(row), 0) * 100) / 100,
    failedPayments: payments.filter(row => ['failed', 'declined', 'expired'].includes(String(row.status || '').toLowerCase())).length,
    refunds: refundRows.length,
    subscriptions: subscriptions.length,
    activeSubscriptions: subscriptions.filter(row => ['active', 'trialing'].includes(String(row.status || '').toLowerCase())).length,
    openSupportTickets: tickets.filter(ticket => ['open', 'pending'].includes(String(ticket.status || 'open'))).length,
    notifications: await safeCount('notifications'),
    reports: await safeCount('reports'),
    analyticsEvents: await safeCount('analyticsEvents'),
    aiUsageLogs: await safeCount('aiUsageLogs'),
    errorLogs: await safeCount('errorLogs'),
    webhookLogs: await safeCount('webhookLogs'),
    localFallback: false,
  };
}

export function exportRowsAsCsv(rows: Array<Record<string, unknown>>, fileName: string) {
  const headers = Array.from(rows.reduce((set, row) => {
    Object.keys(row).forEach(key => set.add(key));
    return set;
  }, new Set<string>()));
  const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.join(','), ...rows.map(row => headers.map(header => escape(row[header])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

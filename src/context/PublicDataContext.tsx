import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
  type DocumentData,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  blogPosts as fallbackBlogPosts,
  categories as fallbackCategories,
  tools as fallbackTools,
  type Category,
  type Tool,
} from '../data/tools';
import { toolMatchesCategory } from '../utils/categoryMatching';

export type PublicTool = Tool & {
  status?: string;
  type?: string;
  usageCount?: number;
  order?: number;
  planRequired?: string;
  premiumRequired?: boolean;
  adminManaged?: boolean;
};

export type PublicCategory = Category & {
  status?: string;
  order?: number;
  seoTitle?: string;
  seoDescription?: string;
  adminManaged?: boolean;
};

export type PublicBlogPost = (typeof fallbackBlogPosts)[number] & {
  slug?: string;
  status?: string;
  content?: string;
  coverImage?: string;
  tags?: string[];
};

export type PublicPlan = {
  id: string;
  name: string;
  status?: string;
  interval?: 'monthly' | 'yearly' | 'lifetime' | string;
  priceUsd?: number;
  monthlyUsd?: number;
  yearlyUsd?: number;
  currency?: string;
  badge?: string;
  description?: string;
  features?: string[];
  sortOrder?: number;
  checkoutPlan?: 'monthly' | 'yearly';
};

export type PublicAdConfig = {
  id: string;
  name?: string;
  status?: string;
  position?: string;
  provider?: string;
  slot?: string;
  client?: string;
  device?: string;
};

export type PublicSiteSettings = {
  siteName?: string;
  maintenanceMode?: boolean;
  enableAds?: boolean;
  enableSubscriptions?: boolean;
  enableAIAssistant?: boolean;
  supportEmail?: string;
  [key: string]: unknown;
};

export type PublicSeoSettings = {
  defaultTitle?: string;
  defaultDescription?: string;
  defaultKeywords?: string[];
  ogImage?: string;
  robotsEnabled?: boolean;
  sitemapEnabled?: boolean;
  schemaEnabled?: boolean;
  [key: string]: unknown;
};

export type PublicAssistantSettings = {
  enabled?: boolean;
  autoSuggestions?: boolean;
  welcomeMessage?: string;
  promotionFrequencyMinutes?: number;
  [key: string]: unknown;
};

type PublicDataContextType = {
  publicTools: PublicTool[];
  publicCategories: PublicCategory[];
  publicBlogPosts: PublicBlogPost[];
  plans: PublicPlan[];
  ads: PublicAdConfig[];
  siteSettings: PublicSiteSettings;
  seoSettings: PublicSeoSettings;
  aiAssistantSettings: PublicAssistantSettings;
  legalPages: Record<string, Record<string, unknown>>;
  notifications: Array<Record<string, unknown> & { id: string }>;
  loading: boolean;
  error: string | null;
  lastSyncedAt: number | null;
  refreshPublicData: () => Promise<void>;
};

const PublicDataContext = createContext<PublicDataContextType | null>(null);

const DEFAULT_STATE = {
  publicTools: fallbackTools as PublicTool[],
  publicCategories: fallbackCategories as PublicCategory[],
  publicBlogPosts: fallbackBlogPosts as PublicBlogPost[],
  plans: [] as PublicPlan[],
  ads: [] as PublicAdConfig[],
  siteSettings: {} as PublicSiteSettings,
  seoSettings: {} as PublicSeoSettings,
  aiAssistantSettings: { enabled: true, autoSuggestions: true } as PublicAssistantSettings,
  legalPages: {} as Record<string, Record<string, unknown>>,
  notifications: [] as Array<Record<string, unknown> & { id: string }>,
};

function asString(value: unknown, fallback = '') {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function asNumber(value: unknown, fallback = 0) {
  const next = Number(value);
  return Number.isFinite(next) ? next : fallback;
}

function asBoolean(value: unknown, fallback = false) {
  return typeof value === 'boolean' ? value : fallback;
}

function asStringArray(value: unknown, fallback: string[] = []) {
  if (Array.isArray(value)) return value.map(item => String(item)).filter(Boolean);
  if (typeof value === 'string') return value.split(',').map(item => item.trim()).filter(Boolean);
  return fallback;
}

function byOrderThenName<T extends { order?: number; sortOrder?: number; name?: string; title?: string }>(a: T, b: T) {
  const orderA = Number.isFinite(a.order) ? Number(a.order) : Number.isFinite(a.sortOrder) ? Number(a.sortOrder) : 9999;
  const orderB = Number.isFinite(b.order) ? Number(b.order) : Number.isFinite(b.sortOrder) ? Number(b.sortOrder) : 9999;
  if (orderA !== orderB) return orderA - orderB;
  return String(a.name || a.title || '').localeCompare(String(b.name || b.title || ''));
}

function normalizeTool(id: string, data: DocumentData): PublicTool {
  const base = fallbackTools.find(tool => tool.id === id || tool.slug === data.slug) as PublicTool | undefined;
  const category = asString(data.categoryId, asString(data.category, base?.category || 'ai'));
  const slug = asString(data.slug, base?.slug || id);
  const tags = asStringArray(data.tags, base?.tags || []);
  const keywords = asStringArray(data.keywords || data.seoKeywords, base?.keywords || tags);
  return {
    ...(base || {}),
    id,
    slug,
    name: asString(data.name, base?.name || id),
    description: asString(data.description, base?.description || 'Admin-managed tool.'),
    shortDescription: asString(data.shortDescription, base?.shortDescription || asString(data.description, base?.description || '')),
    category,
    categorySlug: asString(data.categorySlug, base?.categorySlug || category),
    icon: asString(data.icon, base?.icon || 'AI'),
    tags,
    keywords,
    component: asString(data.component, base?.component || 'ComingSoonTool'),
    route: asString(data.route, base?.route || `/tools/${slug}`),
    isNew: asBoolean(data.isNew, Boolean(base?.isNew)),
    isTrending: asBoolean(data.isTrending, Boolean(base?.isTrending)),
    isFeatured: asBoolean(data.isFeatured, Boolean(base?.isFeatured || base?.featured)),
    featured: asBoolean(data.featured, Boolean(base?.featured || base?.isFeatured)),
    isFree: typeof data.isFree === 'boolean' ? data.isFree : base?.isFree ?? data.type !== 'premium',
    requiresApi: asBoolean(data.requiresApi, Boolean(base?.requiresApi || data.type === 'ai')),
    localExecutable: asBoolean(data.localExecutable, Boolean(base?.localExecutable)),
    estimatedTime: asString(data.estimatedTime, base?.estimatedTime || 'Instant'),
    difficulty: asString(data.difficulty, base?.difficulty || 'Easy'),
    seoTitle: asString(data.seoTitle, base?.seoTitle || `${asString(data.name, base?.name || id)} - Free Online Tool`),
    seoDescription: asString(data.seoDescription, base?.seoDescription || asString(data.description, base?.description || '')),
    status: asString(data.status, 'active'),
    type: asString(data.type, base?.requiresApi ? 'ai' : base?.isFree === false ? 'premium' : 'utility'),
    usageCount: asNumber(data.usageCount, 0),
    order: asNumber(data.order, 9999),
    planRequired: asString(data.planRequired, ''),
    premiumRequired: asBoolean(data.premiumRequired, data.type === 'premium'),
    adminManaged: true,
  };
}

function normalizeCategory(id: string, data: DocumentData): PublicCategory {
  const base = fallbackCategories.find(category => category.id === id || category.slug === data.slug) as PublicCategory | undefined;
  return {
    ...(base || {}),
    id,
    slug: asString(data.slug, base?.slug || id),
    name: asString(data.name, base?.name || id),
    description: asString(data.description, base?.description || 'Admin-managed category.'),
    icon: asString(data.icon, base?.icon || 'T'),
    color: asString(data.color, base?.color || 'from-cyan-500 to-blue-600'),
    featured: asBoolean(data.featured, Boolean(base?.featured)),
    toolsCount: asNumber(data.toolsCount, base?.toolsCount || 0),
    status: asString(data.status, 'active'),
    order: asNumber(data.order, 9999),
    seoTitle: asString(data.seoTitle, ''),
    seoDescription: asString(data.seoDescription, ''),
    adminManaged: true,
  };
}

function normalizeBlogPost(id: string, data: DocumentData): PublicBlogPost {
  return {
    id,
    title: asString(data.title, id),
    slug: asString(data.slug, id),
    category: asString(data.category, 'Online tools'),
    readTime: asString(data.readTime, '5 min'),
    date: asString(data.date || data.publishedAt, new Date().toISOString().slice(0, 10)),
    excerpt: asString(data.excerpt || data.description || data.seoDescription, 'Read practical tool workflow tips.'),
    content: asString(data.content, ''),
    coverImage: asString(data.coverImage, ''),
    tags: asStringArray(data.tags),
    status: asString(data.status, 'published'),
  };
}

function normalizePlan(id: string, data: DocumentData): PublicPlan {
  return {
    id,
    name: asString(data.name, id),
    status: asString(data.status, 'active'),
    interval: asString(data.interval, 'monthly'),
    priceUsd: asNumber(data.priceUsd, asNumber(data.price, 0)),
    monthlyUsd: asNumber(data.monthlyUsd, 0),
    yearlyUsd: asNumber(data.yearlyUsd, 0),
    currency: asString(data.currency, 'USD'),
    badge: asString(data.badge, ''),
    description: asString(data.description, ''),
    features: asStringArray(data.features),
    sortOrder: asNumber(data.sortOrder || data.order, 9999),
    checkoutPlan: asString(data.checkoutPlan, '') as PublicPlan['checkoutPlan'],
  };
}

function mergeById<T extends { id: string }>(fallback: T[], remote: T[]) {
  const map = new Map(fallback.map(item => [item.id, item]));
  remote.forEach(item => map.set(item.id, { ...(map.get(item.id) || {}), ...item }));
  return Array.from(map.values());
}

async function fetchActiveDocs(collectionName: string, status = 'active', maxDocs = 500) {
  if (!db) return [];
  const snapshot = await getDocs(query(collection(db, collectionName), where('status', '==', status), limit(maxDocs)));
  return snapshot.docs.map(item => ({ id: item.id, data: item.data() }));
}

async function fetchMainDoc(collectionName: string, docId = 'main') {
  if (!db) return null;
  const snapshot = await getDoc(doc(db, collectionName, docId));
  return snapshot.exists() ? snapshot.data() : null;
}

export function getFeaturedPublicTools(tools: PublicTool[], max = 8) {
  return tools.filter(tool => tool.isFeatured || tool.featured).sort(byOrderThenName).slice(0, max);
}

export function getTrendingPublicTools(tools: PublicTool[], max = 8) {
  return tools
    .filter(tool => tool.isTrending || Number(tool.usageCount || 0) > 0)
    .sort((a, b) => Number(b.usageCount || 0) - Number(a.usageCount || 0) || byOrderThenName(a, b))
    .slice(0, max);
}

export function getNewPublicTools(tools: PublicTool[], max = 8) {
  return tools.filter(tool => tool.isNew).sort(byOrderThenName).slice(0, max);
}

export function getRelatedPublicTools(tool: Tool, tools: PublicTool[], categories: PublicCategory[], max = 6) {
  const sameCategory = tools.filter(candidate => candidate.id !== tool.id && toolMatchesCategory(candidate, tool.categorySlug || tool.category, categories));
  const sharedTags = tools.filter(candidate =>
    candidate.id !== tool.id &&
    !sameCategory.some(match => match.id === candidate.id) &&
    (candidate.tags || []).some(tag => (tool.tags || []).includes(tag)),
  );
  return [...sameCategory, ...sharedTags].slice(0, max);
}

export function getPublicPlatformStats(tools: PublicTool[], categories: PublicCategory[]) {
  const apiReady = tools.filter(tool => tool.requiresApi).length;
  return {
    totalTools: tools.length,
    totalCategories: categories.length,
    apiReady,
    localFirst: Math.max(0, tools.length - apiReady),
    featured: tools.filter(tool => tool.isFeatured || tool.featured).length,
  };
}

export function PublicDataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(DEFAULT_STATE);
  const [loading, setLoading] = useState(Boolean(db));
  const [error, setError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);

  const refreshPublicData = useCallback(async () => {
    if (!db) {
      setLoading(false);
      setState(DEFAULT_STATE);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [
        toolDocs,
        aiToolDocs,
        categoryDocs,
        blogDocs,
        planDocs,
        adDocs,
        notificationDocs,
        siteSettings,
        adsenseSettings,
        seoSettings,
        aiAssistantSettings,
        legalPageDocs,
      ] = await Promise.all([
        fetchActiveDocs('tools', 'active', 800),
        fetchActiveDocs('aiTools', 'active', 200),
        fetchActiveDocs('categories', 'active', 200),
        fetchActiveDocs('blogPosts', 'published', 120),
        fetchActiveDocs('plans', 'active', 20),
        fetchActiveDocs('ads', 'active', 80),
        fetchActiveDocs('notifications', 'active', 80),
        fetchMainDoc('siteSettings'),
        fetchMainDoc('siteSettings', 'adsense'),
        fetchMainDoc('seoSettings'),
        fetchMainDoc('aiAssistantSettings'),
        fetchActiveDocs('legalPages', 'published', 20),
      ]);

      const remoteTools = [...toolDocs, ...aiToolDocs].map(item => normalizeTool(item.id, item.data));
      const remoteCategories = categoryDocs.map(item => normalizeCategory(item.id, item.data));
      const remoteBlogPosts = blogDocs.map(item => normalizeBlogPost(item.id, item.data));
      const remotePlans = planDocs.map(item => normalizePlan(item.id, item.data)).sort(byOrderThenName);
      const remoteAds = adDocs.map(item => ({ id: item.id, ...(item.data as Record<string, unknown>) })) as PublicAdConfig[];
      const remoteNotifications = notificationDocs.map(item => ({ id: item.id, ...(item.data as Record<string, unknown>) }));
      const legalPages = Object.fromEntries(legalPageDocs.map(item => [item.id, { id: item.id, ...item.data }]));

      setState({
        publicTools: mergeById(fallbackTools as PublicTool[], remoteTools).sort(byOrderThenName),
        publicCategories: mergeById(fallbackCategories as PublicCategory[], remoteCategories).sort(byOrderThenName),
        publicBlogPosts: remoteBlogPosts.length ? remoteBlogPosts : (fallbackBlogPosts as PublicBlogPost[]),
        plans: remotePlans,
        ads: remoteAds,
        notifications: remoteNotifications,
        siteSettings: {
          ...((siteSettings || {}) as PublicSiteSettings),
          adsense: adsenseSettings || {},
        } as PublicSiteSettings,
        seoSettings: (seoSettings || {}) as PublicSeoSettings,
        aiAssistantSettings: {
          enabled: true,
          autoSuggestions: true,
          ...((aiAssistantSettings || {}) as PublicAssistantSettings),
        },
        legalPages,
      });
      setLastSyncedAt(Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Public Firestore data could not be loaded.');
      setState(DEFAULT_STATE);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const value = useMemo<PublicDataContextType>(() => ({
    ...state,
    loading,
    error,
    lastSyncedAt,
    refreshPublicData,
  }), [error, lastSyncedAt, loading, refreshPublicData, state]);

  return <PublicDataContext.Provider value={value}>{children}</PublicDataContext.Provider>;
}

export function usePublicData() {
  const context = useContext(PublicDataContext);
  if (!context) throw new Error('usePublicData must be used inside PublicDataProvider.');
  return context;
}

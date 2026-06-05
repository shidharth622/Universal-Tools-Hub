import React, { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import type { AdGatedDownloadRequest } from '../utils/download';
import { categories, tools } from '../data/tools';
import { getProgrammaticPage } from '../seo/programmaticSeo';
import { categoryUrl, pageUrl, toolUrl } from '../seo/seoUtils';
import type { UnitSystem } from '../data/countries';
import { getCountryByCode } from '../data/countries';
import { getCurrencyByCode, getCurrencyForCountry } from '../data/currencies';
import { getLanguageByCode } from '../data/languages';
import type { DateFormatMode } from '../utils/format/formatDate';
import { formatLocalizedDate } from '../utils/format/formatDate';
import type { TimeFormatMode } from '../utils/format/formatTime';
import { formatLocalizedTime } from '../utils/format/formatTime';
import type { NumberFormatMode } from '../utils/format/formatNumber';
import { formatCompactNumber, formatLocalizedNumber, parseLocalizedNumber } from '../utils/format/formatNumber';
import { formatLocalizedPercent } from '../utils/format/formatPercent';
import { formatGlobalCurrency } from '../utils/currency/formatCurrency';
import { getCurrencyRates, hasCurrencyBackend } from '../utils/currency/currencyApiClient';
import { getPaymentStatus } from '../utils/payments';
import { detectBrowserLocale } from '../utils/i18n/detectLocale';
import { applyDocumentDirection } from '../utils/i18n/rtl';
import { translateKey } from '../utils/i18n/translate';

interface AppContextType {
  darkMode: boolean;
  toggleDarkMode: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  locale: string;
  setLocale: (locale: string) => void;
  country: string;
  setCountry: (country: string) => void;
  currency: string;
  setCurrency: (c: string) => void;
  currencySymbol: string;
  timezone: string;
  setTimezone: (timezone: string) => void;
  unitSystem: UnitSystem;
  setUnitSystem: (unitSystem: UnitSystem) => void;
  numberFormat: NumberFormatMode;
  setNumberFormat: (format: NumberFormatMode) => void;
  dateFormat: DateFormatMode;
  setDateFormat: (format: DateFormatMode) => void;
  timeFormat: TimeFormatMode;
  setTimeFormat: (format: TimeFormatMode) => void;
  aiAssistantLanguage: string;
  setAiAssistantLanguage: (language: string) => void;
  aiAssistantCurrency: string;
  setAiAssistantCurrency: (currency: string) => void;
  localeSetupComplete: boolean;
  setLocaleSetupComplete: (done: boolean) => void;
  formatCurrency: (value: number, currencyOverride?: string, showCode?: boolean) => string;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  formatCompactNumber: (value: number) => string;
  formatDate: (value: Date | string | number) => string;
  formatTime: (value: Date | string | number) => string;
  formatPercent: (value: number, maximumFractionDigits?: number) => string;
  parseNumber: (value: string | number) => number;
  convertAmount: (amount: number, from: string, to: string, manualRate?: number) => { amount: number; rate: number; source: 'backend' | 'manual' } | null;
  exchangeApiStatus: 'missing' | 'loading' | 'ready' | 'error';
  exchangeApiMessage: string;
  manualExchangeRates: Record<string, number>;
  setManualExchangeRate: (from: string, to: string, rate: number) => void;
  t: (key: string) => string;
  favorites: string[];
  toggleFavorite: (toolId: string) => void;
  recentTools: string[];
  addRecentTool: (toolId: string) => void;
  toolUsage: Record<string, number>;
  incrementToolUsage: (toolId: string) => void;
  resetAnalytics: () => void;
  robotAssistantEnabled: boolean;
  setRobotAssistantEnabled: (enabled: boolean) => void;
  toggleRobotAssistant: () => void;
  adSenseId: string;
  exchangeRates: Record<string, number>;
  loadingRates: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedJob: string;
  setSelectedJob: (job: string) => void;
  activePage: string;
  setActivePage: (page: string) => void;
  activeToolId: string | null;
  setActiveToolId: (id: string | null) => void;
  activeCategoryId: string | null;
  setActiveCategoryId: (id: string | null) => void;
  activeSeoSlug: string | null;
  setActiveSeoSlug: (slug: string | null) => void;
  navigateToPage: (page: string) => void;
  navigateToTool: (toolId: string) => void;
  navigateToCategory: (categoryId: string) => void;
  navigateToSeoPage: (slug: string) => void;
  goBack: () => void;
  premiumLoading: boolean;
  premiumActive: boolean;
  superAdminTestBypassActive: boolean;
  premiumCustomerId: string | null;
  setPremiumCustomerId: (id: string | null) => void;
  refreshPremiumStatus: () => Promise<void>;
  downloadGateOpen: boolean;
  downloadGateTitle?: string;
  closeDownloadGate: () => void;
  confirmDownloadGate: () => void;
}

const AppContext = createContext<AppContextType | null>(null);
const ADSENSE_ID = ((import.meta as any).env?.VITE_ADSENSE_ID as string | undefined) || 'ca-pub-XXXXXXXXXXXXXXXX';
const PREMIUM_CUSTOMER_ID_KEY = 'uthub_premium_customer_id';
const LOCALE_PREF_KEY = 'uthub_global_locale_preferences';
const ROBOT_ASSISTANT_ENABLED_KEY = 'uthub_global_robot_assistant_enabled';
const ADMIN_ROUTE_PATHS: Record<string, string> = {
  admin: '/admin',
  'admin-dashboard': '/admin/dashboard',
  'admin-users': '/admin/users',
  'admin-admins': '/admin/admins',
  'admin-tools': '/admin/tools',
  'admin-categories': '/admin/categories',
  'admin-ai-tools': '/admin/ai-tools',
  'admin-ai-image-studio': '/admin/ai-image-studio',
  'admin-ai-video-studio': '/admin/ai-video-studio',
  'admin-ai-assistant': '/admin/ai-assistant',
  'admin-ai-usage-cost': '/admin/ai-usage-cost',
  'admin-ads': '/admin/ads',
  'admin-plans': '/admin/plans',
  'admin-subscriptions': '/admin/subscriptions',
  'admin-payments': '/admin/payments',
  'admin-coupons': '/admin/coupons',
  'admin-blog': '/admin/blog',
  'admin-seo': '/admin/seo',
  'admin-traffic-seo': '/admin/traffic-seo',
  'admin-analytics': '/admin/analytics',
  'admin-notifications': '/admin/notifications',
  'admin-email-campaigns': '/admin/email-campaigns',
  'admin-support': '/admin/support',
  'admin-contact-messages': '/admin/contact-messages',
  'admin-api-health': '/admin/api-health',
  'admin-webhook-logs': '/admin/webhook-logs',
  'admin-error-logs': '/admin/error-logs',
  'admin-audit-logs': '/admin/audit-logs',
  'admin-reports': '/admin/reports',
  'admin-security': '/admin/security',
  'admin-firestore-monitor': '/admin/firestore-monitor',
  'admin-storage-monitor': '/admin/storage-monitor',
  'admin-feature-flags': '/admin/feature-flags',
  'admin-settings': '/admin/settings',
  'admin-legal': '/admin/legal',
  'admin-logs': '/admin/logs',
  'admin-backup-export': '/admin/backup-export',
  'admin-system-health': '/admin/system-health',
  'admin-system-status': '/admin/system-status',
  'admin-owner-checklist': '/admin/owner-checklist',
  'admin-manual-tasks': '/admin/manual-tasks',
  'admin-brand-assets': '/admin/brand-assets',
  'admin-global-settings': '/admin/global-settings',
  'admin-localization': '/admin/localization',
  'admin-currency-settings': '/admin/currency-settings',
};
const ADMIN_PATH_TO_PAGE = Object.fromEntries(Object.entries(ADMIN_ROUTE_PATHS).map(([page, path]) => [path.replace(/^\/admin\/?/, '') || 'dashboard', page]));

const getPremiumCustomerKey = (uid: string) => `uthub_premium_customer_id_${uid}`;

type StoredLocalePreferences = {
  language?: string;
  locale?: string;
  country?: string;
  currency?: string;
  timezone?: string;
  unitSystem?: UnitSystem;
  numberFormat?: NumberFormatMode;
  dateFormat?: DateFormatMode;
  timeFormat?: TimeFormatMode;
  aiAssistantLanguage?: string;
  aiAssistantCurrency?: string;
  localeSetupComplete?: boolean;
  manualExchangeRates?: Record<string, number>;
};

function readJson<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || '') as T;
  } catch {
    return fallback;
  }
}

function readLocalePreferences(): StoredLocalePreferences {
  return readJson<StoredLocalePreferences>(LOCALE_PREF_KEY, {});
}

function readRobotAssistantEnabled() {
  try {
    const stored = localStorage.getItem(ROBOT_ASSISTANT_ENABLED_KEY);
    return stored === null ? true : stored === 'true';
  } catch {
    return true;
  }
}

function getCurrencyDisplaySymbol(currencyCode: string, locale = 'en-US') {
  const code = getCurrencyByCode(currencyCode).code;
  try {
    return new Intl.NumberFormat(locale || 'en-US', { style: 'currency', currency: code })
      .formatToParts(0)
      .find(part => part.type === 'currency')?.value || code;
  } catch {
    return code;
  }
}

function detectInitialLocalePreferences() {
  const envLanguage = ((import.meta as any).env?.VITE_DEFAULT_LANGUAGE as string | undefined) || 'en';
  const envLocale = ((import.meta as any).env?.VITE_DEFAULT_LOCALE as string | undefined) || 'en-US';
  const envCountry = ((import.meta as any).env?.VITE_DEFAULT_COUNTRY as string | undefined) || 'US';
  const envCurrency = ((import.meta as any).env?.VITE_DEFAULT_CURRENCY as string | undefined) || 'USD';
  const stored = readLocalePreferences();
  const autoDetect = (((import.meta as any).env?.VITE_ENABLE_LOCALE_AUTO_DETECT as string | undefined) || 'true') !== 'false';
  const detected = autoDetect
    ? detectBrowserLocale()
    : {
      language: envLanguage,
      locale: envLocale,
      country: envCountry,
      currency: envCurrency,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      unitSystem: getCountryByCode(envCountry).unitSystem,
    };
  const language = stored.language || localStorage.getItem('language') || detected.language || envLanguage;
  const country = stored.country || detected.country || envCountry;
  const countryProfile = getCountryByCode(country);
  const locale = stored.locale || getLanguageByCode(language).locale || detected.locale || countryProfile.defaultLocale || envLocale;
  const currency = stored.currency || localStorage.getItem('currency') || detected.currency || getCurrencyForCountry(country).code || envCurrency;
  return {
    language: getLanguageByCode(language).code,
    locale,
    country: countryProfile.countryCode,
    currency: getCurrencyByCode(currency).code,
    timezone: stored.timezone || detected.timezone || countryProfile.timezones[0] || 'UTC',
    unitSystem: stored.unitSystem || detected.unitSystem || countryProfile.unitSystem,
    numberFormat: stored.numberFormat || 'auto',
    dateFormat: stored.dateFormat || 'auto',
    timeFormat: stored.timeFormat || 'auto',
    aiAssistantLanguage: stored.aiAssistantLanguage || language,
    aiAssistantCurrency: getCurrencyByCode(stored.aiAssistantCurrency || currency).code,
    localeSetupComplete: Boolean(stored.localeSetupComplete),
    manualExchangeRates: stored.manualExchangeRates || {},
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [initialLocale] = useState(() => detectInitialLocalePreferences());
  const [language, setLanguageState] = useState(initialLocale.language);
  const [locale, setLocaleState] = useState(initialLocale.locale);
  const [country, setCountryState] = useState(initialLocale.country);
  const [currency, setCurrencyState] = useState(initialLocale.currency);
  const [currencySymbol, setCurrencySymbol] = useState(() => getCurrencyDisplaySymbol(initialLocale.currency, initialLocale.locale));
  const [timezone, setTimezoneState] = useState(initialLocale.timezone);
  const [unitSystem, setUnitSystemState] = useState<UnitSystem>(initialLocale.unitSystem);
  const [numberFormat, setNumberFormatState] = useState<NumberFormatMode>(initialLocale.numberFormat);
  const [dateFormat, setDateFormatState] = useState<DateFormatMode>(initialLocale.dateFormat);
  const [timeFormat, setTimeFormatState] = useState<TimeFormatMode>(initialLocale.timeFormat);
  const [aiAssistantLanguage, setAiAssistantLanguageState] = useState(initialLocale.aiAssistantLanguage);
  const [aiAssistantCurrency, setAiAssistantCurrencyState] = useState(initialLocale.aiAssistantCurrency);
  const [localeSetupComplete, setLocaleSetupCompleteState] = useState(initialLocale.localeSetupComplete);
  const [manualExchangeRates, setManualExchangeRates] = useState<Record<string, number>>(initialLocale.manualExchangeRates);
  const { user, isSuperAdmin } = useAuth();
  const [favorites, setFavorites] = useState<string[]>(() => readJson('favorites', [] as string[]));
  const [recentTools, setRecentTools] = useState<string[]>(() => readJson('recentTools', [] as string[]));
  const [toolUsage, setToolUsage] = useState<Record<string, number>>(() => readJson('toolUsage', {} as Record<string, number>));
  const [robotAssistantEnabled, setRobotAssistantEnabledState] = useState(readRobotAssistantEnabled);
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({ USD: 1 });
  const [loadingRates, setLoadingRates] = useState(false);
  const [exchangeApiStatus, setExchangeApiStatus] = useState<'missing' | 'loading' | 'ready' | 'error'>('missing');
  const [exchangeApiMessage, setExchangeApiMessage] = useState('Live exchange rate API is not configured. Please enter manual rate or add API key in backend .env.');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJob, setSelectedJob] = useState('');
  const [activePage, setActivePage] = useState('home');
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [activeSeoSlug, setActiveSeoSlug] = useState<string | null>(null);
  const ignoreNextLocationChange = useRef(false);
  const [premiumCustomerId, setPremiumCustomerIdState] = useState<string | null>(() => localStorage.getItem(PREMIUM_CUSTOMER_ID_KEY));
  const [premiumActive, setPremiumActive] = useState(false);
  const [premiumLoading, setPremiumLoading] = useState(!!localStorage.getItem(PREMIUM_CUSTOMER_ID_KEY));
  const [downloadGate, setDownloadGate] = useState<{ open: boolean; title?: string; action: (() => void | Promise<void>) | null }>({
    open: false,
    title: undefined,
    action: null,
  });
  const superAdminTestBypassActive = Boolean(user?.uid && isSuperAdmin);
  const effectivePremiumActive = premiumActive || superAdminTestBypassActive;
  const effectivePremiumLoading = superAdminTestBypassActive ? false : premiumLoading;

  useEffect(() => {
    const uid = user?.uid;
    if (uid) {
      const userKey = getPremiumCustomerKey(uid);
      const stored = localStorage.getItem(userKey);
      const fallback = localStorage.getItem(PREMIUM_CUSTOMER_ID_KEY);
      setPremiumCustomerIdState(stored || fallback);
      return;
    }
    setPremiumCustomerIdState(localStorage.getItem(PREMIUM_CUSTOMER_ID_KEY));
  }, [user?.uid]);

  useEffect(() => {
    const loadRates = async () => {
      if (!hasCurrencyBackend()) {
        setExchangeRates({ USD: 1 });
        setExchangeApiStatus('missing');
        setExchangeApiMessage('Live exchange rate API is not configured. Please enter manual rate or add API key in backend .env.');
        return;
      }
      setLoadingRates(true);
      setExchangeApiStatus('loading');
      try {
        const data = await getCurrencyRates('USD');
        if (!data.configured) {
          setExchangeRates({ USD: 1 });
          setExchangeApiStatus('missing');
          setExchangeApiMessage(data.message || 'Live exchange rates are not configured yet.');
          return;
        }
        setExchangeRates({ USD: 1, ...(data.rates || {}) });
        setExchangeApiStatus('ready');
        setExchangeApiMessage(data.lastUpdatedAt ? `Rates loaded from backend. Last updated ${data.lastUpdatedAt}.` : 'Rates loaded from backend.');
      } catch (error) {
        setExchangeRates({ USD: 1 });
        setExchangeApiStatus('error');
        setExchangeApiMessage(error instanceof Error ? error.message : 'Exchange rate API error.');
      } finally {
        setLoadingRates(false);
      }
    };
    loadRates();
  }, []);

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('language', language);
    applyDocumentDirection(language, locale);
  }, [language, locale]);

  useEffect(() => {
    localStorage.setItem('currency', currency);
    setCurrencySymbol(getCurrencyDisplaySymbol(currency, locale));
  }, [currency, locale]);

  useEffect(() => {
    const payload: StoredLocalePreferences = {
      language,
      locale,
      country,
      currency,
      timezone,
      unitSystem,
      numberFormat,
      dateFormat,
      timeFormat,
      aiAssistantLanguage,
      aiAssistantCurrency,
      localeSetupComplete,
      manualExchangeRates,
    };
    localStorage.setItem(LOCALE_PREF_KEY, JSON.stringify(payload));
    localStorage.setItem('user-global-preferences', JSON.stringify({
      ...payload,
      voiceLanguage: getLanguageByCode(aiAssistantLanguage || language).voiceLocale || locale,
      replyMode: 'mixed',
    }));
  }, [aiAssistantCurrency, aiAssistantLanguage, country, currency, dateFormat, language, locale, localeSetupComplete, manualExchangeRates, numberFormat, timeFormat, timezone, unitSystem]);

  useEffect(() => { localStorage.setItem('favorites', JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem('recentTools', JSON.stringify(recentTools)); }, [recentTools]);
  useEffect(() => { localStorage.setItem('toolUsage', JSON.stringify(toolUsage)); }, [toolUsage]);

  const toggleDarkMode = () => setDarkMode((d: boolean) => !d);

  const setLanguage = (lang: string) => {
    const profile = getLanguageByCode(lang);
    setLanguageState(profile.code);
    setLocaleState(profile.locale);
    setAiAssistantLanguageState(profile.code);
  };
  const setLocale = (nextLocale: string) => setLocaleState(nextLocale || getLanguageByCode(language).locale);
  const setCountry = (nextCountry: string) => {
    const profile = getCountryByCode(nextCountry);
    const nextCurrency = getCurrencyForCountry(profile.countryCode);
    setCountryState(profile.countryCode);
    setLocaleState(profile.defaultLocale);
    setTimezoneState(profile.timezones[0] || 'UTC');
    setUnitSystemState(profile.unitSystem);
    setCurrencyState(nextCurrency.code);
    setAiAssistantCurrencyState(nextCurrency.code);
  };
  const setCurrency = (c: string) => {
    const next = getCurrencyByCode(c).code;
    setCurrencyState(next);
    setAiAssistantCurrencyState(next);
  };
  const setTimezone = (nextTimezone: string) => setTimezoneState(nextTimezone || 'UTC');
  const setUnitSystem = (nextUnitSystem: UnitSystem) => setUnitSystemState(nextUnitSystem);
  const setNumberFormat = (format: NumberFormatMode) => setNumberFormatState(format);
  const setDateFormat = (format: DateFormatMode) => setDateFormatState(format);
  const setTimeFormat = (format: TimeFormatMode) => setTimeFormatState(format);
  const setAiAssistantLanguage = (nextLanguage: string) => setAiAssistantLanguageState(getLanguageByCode(nextLanguage).code);
  const setAiAssistantCurrency = (nextCurrency: string) => setAiAssistantCurrencyState(getCurrencyByCode(nextCurrency).code);
  const setLocaleSetupComplete = (done: boolean) => setLocaleSetupCompleteState(done);

  const t = (key: string) => translateKey(language, key);
  const formatCurrency = (value: number, currencyOverride?: string, showCode = false) => formatGlobalCurrency(value, currencyOverride || currency, locale, numberFormat, showCode);
  const formatNumber = (value: number, options?: Intl.NumberFormatOptions) => formatLocalizedNumber(value, locale, options, numberFormat);
  const formatCompactNumberValue = (value: number) => formatCompactNumber(value, locale);
  const formatDate = (value: Date | string | number) => formatLocalizedDate(value, locale, timezone, dateFormat);
  const formatTime = (value: Date | string | number) => formatLocalizedTime(value, locale, timezone, timeFormat);
  const formatPercent = (value: number, maximumFractionDigits = 2) => formatLocalizedPercent(value, locale, maximumFractionDigits);
  const parseNumber = (value: string | number) => parseLocalizedNumber(value, locale);
  const setManualExchangeRate = (from: string, to: string, rate: number) => {
    if (!Number.isFinite(rate) || rate <= 0) return;
    setManualExchangeRates(prev => ({ ...prev, [`${getCurrencyByCode(from).code}_${getCurrencyByCode(to).code}`]: rate }));
  };
  const convertAmount = (amount: number, from: string, to: string, manualRate?: number) => {
    const fromCode = getCurrencyByCode(from).code;
    const toCode = getCurrencyByCode(to).code;
    if (!Number.isFinite(amount)) return null;
    if (fromCode === toCode) return { amount, rate: 1, source: 'manual' as const };
    if (manualRate && manualRate > 0) return { amount: amount * manualRate, rate: manualRate, source: 'manual' as const };
    const manual = manualExchangeRates[`${fromCode}_${toCode}`];
    if (manual && manual > 0) return { amount: amount * manual, rate: manual, source: 'manual' as const };
    const fromRate = exchangeRates[fromCode];
    const toRate = exchangeRates[toCode];
    if (exchangeApiStatus === 'ready' && fromRate && toRate) {
      const rate = toRate / fromRate;
      return { amount: amount * rate, rate, source: 'backend' as const };
    }
    return null;
  };

  const toggleFavorite = (toolId: string) => {
    setFavorites(prev => prev.includes(toolId) ? prev.filter(id => id !== toolId) : [...prev, toolId]);
  };

  const addRecentTool = (toolId: string) => {
    setRecentTools(prev => {
      const filtered = prev.filter(id => id !== toolId);
      return [toolId, ...filtered].slice(0, 12);
    });
  };

  const incrementToolUsage = (toolId: string) => {
    setToolUsage(prev => ({ ...prev, [toolId]: (prev[toolId] || 0) + 1 }));
  };

  const resetAnalytics = () => {
    setToolUsage({});
    setRecentTools([]);
    localStorage.removeItem('toolUsage');
    localStorage.removeItem('recentTools');
  };

  const setRobotAssistantEnabled = (enabled: boolean) => {
    setRobotAssistantEnabledState(enabled);
    try {
      localStorage.setItem(ROBOT_ASSISTANT_ENABLED_KEY, String(enabled));
    } catch {
      // Local preference only; the assistant can still render with default settings.
    }
  };

  const toggleRobotAssistant = () => {
    setRobotAssistantEnabled(!robotAssistantEnabled);
  };

  const buildPath = (page: string, toolId: string | null, categoryId: string | null, seoSlug: string | null) => {
    if (page === 'tool' && toolId) return toolUrl(toolId);
    if (page === 'category' && categoryId) return categoryUrl(categoryId);
    if (page === 'seo' && seoSlug) return `/${seoSlug}`;
    if (ADMIN_ROUTE_PATHS[page]) return ADMIN_ROUTE_PATHS[page];
    return pageUrl(page);
  };

  const setRouteState = (page: string, toolId: string | null = null, categoryId: string | null = null, seoSlug: string | null = null) => {
    setActivePage(page);
    setActiveToolId(toolId);
    setActiveCategoryId(categoryId);
    setActiveSeoSlug(seoSlug);
  };

  const applyPathState = (pathname: string, hash: string) => {
    const hashPath = hash.startsWith('#/') ? hash.slice(1) : '';
    const rawPath = pathname && pathname !== '/' ? pathname : hashPath || '/';
    const path = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
    const parts = path.split('/').filter(Boolean);
    if (parts.length === 0) {
      setRouteState('home');
      return;
    }
    if (parts[0] === 'admin') {
      const adminPath = parts[1] || 'dashboard';
      setRouteState(ADMIN_PATH_TO_PAGE[adminPath] || 'admin');
      return;
    }
    if ((parts[0] === 'tool' || parts[0] === 'tools') && parts[1]) {
      setRouteState('tool', decodeURIComponent(parts[1]));
      return;
    }
    if ((parts[0] === 'category' || parts[0] === 'categories') && parts[1]) {
      setRouteState('category', null, decodeURIComponent(parts[1]));
      return;
    }
    const page = decodeURIComponent(parts[0]);
    const searchParam = new URLSearchParams(window.location.search).get('q');
    if (parts[0] === 'search') {
      setSearchQuery(searchParam || '');
      setRouteState('search');
      return;
    }
    const allowed = new Set([
      'home', 'tools', 'trending', 'new', 'search', 'blog', 'about', 'contact', 'privacy', 'terms', 'adpolicy',
      'refund', 'cookies', 'disclaimer', 'admin', 'premium', 'dashboard', 'profile', 'settings', 'help',
      'ai-assistant', ...Object.keys(ADMIN_ROUTE_PATHS),
      'login', 'signup', 'forgot-password', 'verify-email', 'maintenance', 'error', 'notfound',
    ]);
    if (allowed.has(page)) {
      setRouteState(page);
      return;
    }
    if (tools.some(tool => tool.id === page)) {
      setRouteState('tool', page);
      return;
    }
    if (categories.some(category => category.id === page)) {
      setRouteState('category', null, page);
      return;
    }
    if (getProgrammaticPage(page)) {
      setRouteState('seo', null, null, page);
      return;
    }
    setRouteState('notfound');
  };

  useEffect(() => {
    if (window.location.hash.startsWith('#/')) {
      applyPathState('/', window.location.hash);
      return;
    }
    applyPathState(window.location.pathname, window.location.hash);
  }, []);

  useEffect(() => {
    const onLocationChange = () => {
      if (ignoreNextLocationChange.current) {
        ignoreNextLocationChange.current = false;
        return;
      }
      applyPathState(window.location.pathname, window.location.hash);
    };
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
    };
  }, []);

  const setPath = (next: string) => {
    if (window.location.pathname === next && !window.location.hash) return;
    window.history.pushState(null, '', next);
  };

  const navigateToPage = (page: string) => {
    setRouteState(page);
    setPath(buildPath(page, null, null, null));
  };

  const navigateToTool = (toolId: string) => {
    setRouteState('tool', toolId);
    setPath(buildPath('tool', toolId, null, null));
  };

  const navigateToCategory = (categoryId: string) => {
    setRouteState('category', null, categoryId);
    setPath(buildPath('category', null, categoryId, null));
  };

  const navigateToSeoPage = (slug: string) => {
    setRouteState('seo', null, null, slug);
    setPath(buildPath('seo', null, null, slug));
  };

  const goBack = () => {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
    navigateToPage('tools');
  };

  const setPremiumCustomerId = (id: string | null) => {
    setPremiumCustomerIdState(id);
    if (user?.uid) {
      const userKey = getPremiumCustomerKey(user.uid);
      if (id) localStorage.setItem(userKey, id);
      else localStorage.removeItem(userKey);
      return;
    }
    if (id) localStorage.setItem(PREMIUM_CUSTOMER_ID_KEY, id);
    else localStorage.removeItem(PREMIUM_CUSTOMER_ID_KEY);
  };

  const refreshPremiumStatus = async () => {
    if (superAdminTestBypassActive) {
      setPremiumLoading(false);
      return;
    }
    if (!user?.uid || !premiumCustomerId) {
      setPremiumActive(false);
      setPremiumLoading(false);
      return;
    }
    setPremiumLoading(true);
    try {
      const data = await getPaymentStatus(premiumCustomerId);
      setPremiumActive(!!data.active);
    } catch {
      setPremiumActive(false);
    } finally {
      setPremiumLoading(false);
    }
  };

  useEffect(() => {
    refreshPremiumStatus().catch(() => {});
  }, [premiumCustomerId, user?.uid]);

  const closeDownloadGate = () => {
    setDownloadGate({ open: false, title: undefined, action: null });
  };

  const confirmDownloadGate = () => {
    const action = downloadGate.action;
    closeDownloadGate();
    if (!action) return;
    Promise.resolve(action()).catch(() => {});
  };

  useEffect(() => {
    const handler = (e: Event) => {
      const ce = e as CustomEvent<AdGatedDownloadRequest>;
      if (!ce.detail?.action) return;
      if (effectivePremiumActive) {
        Promise.resolve(ce.detail.action()).catch(() => {});
        return;
      }
      setDownloadGate({ open: true, title: ce.detail.title, action: ce.detail.action });
    };
    window.addEventListener('uthub:ad-gated-download', handler);
    return () => window.removeEventListener('uthub:ad-gated-download', handler);
  }, [effectivePremiumActive]);

  return (
    <AppContext.Provider value={{
      darkMode, toggleDarkMode,
      language, setLanguage,
      locale, setLocale,
      country, setCountry,
      currency, setCurrency, currencySymbol,
      timezone, setTimezone,
      unitSystem, setUnitSystem,
      numberFormat, setNumberFormat,
      dateFormat, setDateFormat,
      timeFormat, setTimeFormat,
      aiAssistantLanguage, setAiAssistantLanguage,
      aiAssistantCurrency, setAiAssistantCurrency,
      localeSetupComplete, setLocaleSetupComplete,
      formatCurrency,
      formatNumber,
      formatCompactNumber: formatCompactNumberValue,
      formatDate,
      formatTime,
      formatPercent,
      parseNumber,
      convertAmount,
      exchangeApiStatus,
      exchangeApiMessage,
      manualExchangeRates,
      setManualExchangeRate,
      t,
      favorites, toggleFavorite,
      recentTools, addRecentTool,
      toolUsage, incrementToolUsage, resetAnalytics,
      robotAssistantEnabled,
      setRobotAssistantEnabled,
      toggleRobotAssistant,
      adSenseId: ADSENSE_ID,
      exchangeRates,
      loadingRates,
      searchQuery, setSearchQuery,
      selectedJob, setSelectedJob,
      activePage, setActivePage,
      activeToolId, setActiveToolId,
      activeCategoryId, setActiveCategoryId,
      activeSeoSlug, setActiveSeoSlug,
      navigateToPage,
      navigateToTool,
      navigateToCategory,
      navigateToSeoPage,
      goBack,
      premiumLoading: effectivePremiumLoading,
      premiumActive: effectivePremiumActive,
      superAdminTestBypassActive,
      premiumCustomerId,
      setPremiumCustomerId,
      refreshPremiumStatus,
      downloadGateOpen: downloadGate.open,
      downloadGateTitle: downloadGate.title,
      closeDownloadGate,
      confirmDownloadGate,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};

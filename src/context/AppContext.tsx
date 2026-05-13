import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getTranslation } from '../data/translations';

interface AppContextType {
  darkMode: boolean;
  toggleDarkMode: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  currency: string;
  setCurrency: (c: string) => void;
  currencySymbol: string;
  country: string;
  t: (key: string) => string;
  favorites: string[];
  toggleFavorite: (toolId: string) => void;
  recentTools: string[];
  addRecentTool: (toolId: string) => void;
  toolUsage: Record<string, number>;
  incrementToolUsage: (toolId: string) => void;
  resetAnalytics: () => void;
  adSenseId: string;
  exchangeRateApiKey: string;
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
}

const AppContext = createContext<AppContextType | null>(null);

// Country → currency/language mapping
const countryDefaults: Record<string, { currency: string; symbol: string; lang: string }> = {
  IN: { currency: 'INR', symbol: '₹', lang: 'hi' },
  US: { currency: 'USD', symbol: '$', lang: 'en' },
  GB: { currency: 'GBP', symbol: '£', lang: 'en' },
  JP: { currency: 'JPY', symbol: '¥', lang: 'ja' },
  CN: { currency: 'CNY', symbol: '¥', lang: 'zh' },
  DE: { currency: 'EUR', symbol: '€', lang: 'de' },
  FR: { currency: 'EUR', symbol: '€', lang: 'fr' },
  SA: { currency: 'SAR', symbol: 'ر.س', lang: 'ar' },
  AE: { currency: 'AED', symbol: 'د.إ', lang: 'ar' },
  RU: { currency: 'RUB', symbol: '₽', lang: 'ru' },
  BR: { currency: 'BRL', symbol: 'R$', lang: 'pt' },
  MX: { currency: 'MXN', symbol: '$', lang: 'es' },
  ES: { currency: 'EUR', symbol: '€', lang: 'es' },
  KR: { currency: 'KRW', symbol: '₩', lang: 'ko' },
  AU: { currency: 'AUD', symbol: 'A$', lang: 'en' },
  CA: { currency: 'CAD', symbol: 'C$', lang: 'en' },
};

const currencySymbols: Record<string, string> = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥', CNY: '¥',
  KRW: '₩', RUB: '₽', BRL: 'R$', CAD: 'C$', AUD: 'A$', CHF: 'Fr',
  SEK: 'kr', NOK: 'kr', DKK: 'kr', MXN: '$', SAR: 'ر.س', AED: 'د.إ',
  HKD: 'HK$', SGD: 'S$', NZD: 'NZ$', ZAR: 'R', TRY: '₺', THB: '฿',
  PLN: 'zł', CZK: 'Kč', HUF: 'Ft', MYR: 'RM', PHP: '₱', IDR: 'Rp',
  VND: '₫', EGP: '£', NGN: '₦', PKR: '₨', BDT: '৳', ARS: '$',
};

// REPLACE WITH YOUR ADSENSE PUBLISHER ID
const ADSENSE_ID = 'ca-pub-9666030347549043';
// REPLACE WITH YOUR EXCHANGERATE-API KEY
const EXCHANGE_RATE_API_KEY = 'dbb569ef78d869b314b01383';

export function AppProvider({ children }: { children: ReactNode }) {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [language, setLanguageState] = useState(() => localStorage.getItem('language') || 'en');
  const [currency, setCurrencyState] = useState(() => localStorage.getItem('currency') || 'USD');
  const [currencySymbol, setCurrencySymbol] = useState('$');
  const [country, setCountry] = useState('US');
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('favorites') || '[]'); } catch { return []; }
  });
  const [recentTools, setRecentTools] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('recentTools') || '[]'); } catch { return []; }
  });
  const [toolUsage, setToolUsage] = useState<Record<string, number>>(() => {
    try { return JSON.parse(localStorage.getItem('toolUsage') || '{}'); } catch { return {}; }
  });
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({});
  const [loadingRates, setLoadingRates] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJob, setSelectedJob] = useState('');
  const [activePage, setActivePage] = useState('home');
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);

  // Auto detect country/currency/language
  useEffect(() => {
    const detectLocation = async () => {
      try {
        const res = await fetch('https://ipapi.co/json/');
        const data = await res.json();
        const countryCode = data.country_code || 'US';
        setCountry(countryCode);
        if (!localStorage.getItem('language')) {
          const defaults = countryDefaults[countryCode];
          if (defaults) {
            setLanguageState(defaults.lang);
            setCurrencyState(defaults.currency);
            setCurrencySymbol(defaults.symbol);
          }
        }
      } catch {
        // fallback to defaults
      }
    };
    detectLocation();
  }, []);

  // Load exchange rates
  useEffect(() => {
    const loadRates = async () => {
      const cached = localStorage.getItem('exchangeRates');
      const cachedTime = localStorage.getItem('exchangeRatesTime');
      const now = Date.now();
      if (cached && cachedTime && now - parseInt(cachedTime) < 3600000) {
        setExchangeRates(JSON.parse(cached));
        return;
      }
      setLoadingRates(true);
      try {
        let url = `https://open.er-api.com/v6/latest/USD`;
        if (EXCHANGE_RATE_API_KEY !== 'dbb569ef78d869b314b01383') {
          url = `https://v6.exchangerate-api.com/v6/${EXCHANGE_RATE_API_KEY}/latest/USD`;
        }
        const res = await fetch(url);
        const data = await res.json();
        const rates = data.rates || data.conversion_rates || {};
        setExchangeRates(rates);
        localStorage.setItem('exchangeRates', JSON.stringify(rates));
        localStorage.setItem('exchangeRatesTime', now.toString());
      } catch {
        // Use fallback rates
        const fallback = { USD:1, EUR:0.92, GBP:0.79, INR:83.12, JPY:149.5, CNY:7.24, KRW:1325, CAD:1.36, AUD:1.53, CHF:0.89, BRL:4.97, MXN:17.15, SAR:3.75, AED:3.67, HKD:7.82, SGD:1.34 };
        setExchangeRates(fallback);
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
    document.documentElement.lang = language;
    const langDir = ['ar'].includes(language) ? 'rtl' : 'ltr';
    document.documentElement.dir = langDir;
  }, [language]);

  useEffect(() => {
    localStorage.setItem('currency', currency);
    setCurrencySymbol(currencySymbols[currency] || currency);
  }, [currency]);

  useEffect(() => { localStorage.setItem('favorites', JSON.stringify(favorites)); }, [favorites]);
  useEffect(() => { localStorage.setItem('recentTools', JSON.stringify(recentTools)); }, [recentTools]);
  useEffect(() => { localStorage.setItem('toolUsage', JSON.stringify(toolUsage)); }, [toolUsage]);

  const toggleDarkMode = () => setDarkMode((d: boolean) => !d);

  const setLanguage = (lang: string) => setLanguageState(lang);
  const setCurrency = (c: string) => setCurrencyState(c);

  const t = (key: string) => getTranslation(language, key);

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

  return (
    <AppContext.Provider value={{
      darkMode, toggleDarkMode,
      language, setLanguage,
      currency, setCurrency, currencySymbol,
      country,
      t,
      favorites, toggleFavorite,
      recentTools, addRecentTool,
      toolUsage, incrementToolUsage, resetAnalytics,
      adSenseId: ADSENSE_ID,
      exchangeRateApiKey: EXCHANGE_RATE_API_KEY,
      exchangeRates,
      loadingRates,
      searchQuery, setSearchQuery,
      selectedJob, setSelectedJob,
      activePage, setActivePage,
      activeToolId, setActiveToolId,
      activeCategoryId, setActiveCategoryId,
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

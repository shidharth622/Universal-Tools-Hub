import { useState, useRef, useEffect } from 'react';
import { Search, Moon, Sun, Menu, X, ChevronDown, Star, Clock, Zap, Shield, UserCircle, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { usePublicData } from '../context/PublicDataContext';
import { languages } from '../data/translations';
import GlobalLocaleSwitcher from './global/GlobalLocaleSwitcher';
import BrandLogo from './brand/BrandLogo';

const currencies = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'KRW', symbol: '₩', name: 'Korean Won' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SAR', symbol: 'ر.س', name: 'Saudi Riyal' },
  { code: 'RUB', symbol: '₽', name: 'Russian Ruble' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
  { code: 'MXN', symbol: '$', name: 'Mexican Peso' },
];

const ADMIN_PANEL_ENABLED = ((import.meta as any).env?.VITE_ENABLE_ADMIN_PANEL as string | undefined) === 'true';

export default function Navbar() {
  const { darkMode, toggleDarkMode, language, setLanguage, currency, setCurrency, t, setSearchQuery, searchQuery, navigateToPage, navigateToTool, navigateToCategory } = useApp();
  const { user, logout, isAdmin, isEmailVerified } = useAuth();
  const { publicTools, publicCategories } = usePublicData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [currOpen, setCurrOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [searchFocus, setSearchFocus] = useState(false);
  const [localSearch, setLocalSearch] = useState('');
  const searchRef = useRef<HTMLDivElement>(null);

  const searchResults = localSearch.length > 1
    ? publicTools.filter(t => t.name.toLowerCase().includes(localSearch.toLowerCase()) || t.tags.some(tag => tag.includes(localSearch.toLowerCase()))).slice(0, 6)
    : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocus(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (q: string) => {
    setLocalSearch(q);
    setSearchQuery(q);
  };

  const handleSearchSubmit = () => {
    if (localSearch.trim().length < 2) {
      navigateToPage('tools');
      return;
    }
    navigateToPage('search');
    setSearchFocus(false);
    setMobileOpen(false);
  };

  const handleToolClick = (toolId: string) => {
    navigateToTool(toolId);
    setSearchFocus(false);
    setLocalSearch('');
    setMobileOpen(false);
  };

  const handleNavClick = (page: string) => {
    navigateToPage(page);
    setMobileOpen(false);
  };

  const currentLang = languages.find(l => l.code === language);

  const adminAllowed = isAdmin;

  return (
    <nav className={`luxe-nav nav-3d fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${darkMode ? 'bg-[#05070d]/90 border-white/10' : 'bg-white/90 border-slate-900/10'} border-b backdrop-blur-xl`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button onClick={() => handleNavClick('home')} className="nav-3d-brand tilt-touch flex items-center gap-2 flex-shrink-0">
            <BrandLogo variant="header" theme="auto" size="md" textClassName="hidden sm:block" />
          </button>

          {/* Search Bar */}
          <div ref={searchRef} className="flex-1 max-w-2xl mx-3 sm:mx-5 relative">
            <div className={`search-3d flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${darkMode ? 'bg-white/[0.06] border-white/10 text-white' : 'bg-slate-50 border-slate-200 text-slate-950'} ${searchFocus ? 'ring-2 ring-cyan-400 border-transparent' : ''}`}>
              <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                value={localSearch}
                onChange={e => handleSearch(e.target.value)}
                onFocus={() => setSearchFocus(true)}
                onKeyDown={event => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleSearchSubmit();
                  }
                }}
                placeholder={t('searchPlaceholder')}
                className="min-w-0 flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
              />
              {localSearch && <button onClick={() => handleSearch('')} className="text-gray-400 hover:text-gray-600"><X className="w-3 h-3" /></button>}
            </div>
            {searchFocus && (
              <div className={`dropdown-3d absolute top-full left-0 right-0 mt-2 rounded-lg shadow-2xl border z-50 overflow-hidden ${darkMode ? 'bg-[#071018] border-white/10' : 'bg-white border-slate-200'}`}>
                {searchResults.length > 0 ? (
                  <>
                    <div className={`px-3 py-2 text-xs font-semibold uppercase tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Tools</div>
                    {searchResults.map(tool => (
                      <button key={tool.id} onClick={() => handleToolClick(tool.id)}
                        className={`nav-3d-item w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${darkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-50 text-gray-900'}`}>
                        <span className="text-xl">{tool.icon}</span>
                        <div>
                          <div className="text-sm font-medium">{tool.name}</div>
                          <div className="text-xs text-gray-400">{tool.description.slice(0, 50)}...</div>
                        </div>
                      </button>
                    ))}
                  </>
                ) : localSearch.length > 1 ? (
                  <div className={`px-4 py-6 text-center text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p>{t('noResults')}</p>
                  </div>
                ) : (
                  <div className="p-3">
                    <div className={`text-xs font-semibold uppercase tracking-wide mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      <Zap className="w-3 h-3 inline mr-1" />Trending
                    </div>
                    {publicTools.filter(t => t.isTrending).slice(0, 4).map(tool => (
                      <button key={tool.id} onClick={() => handleToolClick(tool.id)}
                        className={`nav-3d-item w-full flex items-center gap-2 px-2 py-1.5 text-left rounded-lg transition-colors text-sm ${darkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-50 text-gray-700'}`}>
                        <span>{tool.icon}</span>{tool.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Desktop Nav */}
          <div className="hidden xl:flex items-center gap-1">
            {/* Categories Dropdown */}
            <div className="relative">
              <button onClick={() => setCatOpen(!catOpen)}
                className={`nav-3d-item tilt-touch flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${darkMode ? 'text-gray-300 hover:bg-white/8' : 'text-slate-600 hover:bg-slate-100'}`}>
                {t('categories')} <ChevronDown className="w-3 h-3" />
              </button>
              {catOpen && (
                <div className={`category-menu-3d dropdown-3d absolute top-full right-0 mt-2 w-64 rounded-lg shadow-2xl border z-50 p-2 ${darkMode ? 'bg-[#071018] border-white/10' : 'bg-white border-slate-200'}`}>
                  {publicCategories.map(cat => (
                    <button key={cat.id} onClick={() => { navigateToCategory(cat.id); setCatOpen(false); }}
                      className={`nav-3d-item category-3d-item w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm transition-colors ${darkMode ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-50 text-gray-700'}`}>
                      <span className="text-lg">{cat.icon}</span>
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {[
              { label: t('trending'), page: 'trending', icon: <Zap className="w-3 h-3" /> },
              { label: t('newTools'), page: 'new', icon: <Star className="w-3 h-3" /> },
              { label: t('blog'), page: 'blog', icon: null },
              { label: 'Help', page: 'help', icon: <Shield className="w-3 h-3" /> },
              { label: 'Premium', page: 'premium', icon: <Star className="w-3 h-3" /> },
              ...(user
                ? [{ label: 'Dashboard', page: 'dashboard', icon: <Clock className="w-3 h-3" /> }]
                : [
                    { label: 'Login', page: 'login', icon: <Shield className="w-3 h-3" /> },
                    { label: 'Signup', page: 'signup', icon: <UserCircle className="w-3 h-3" /> },
                  ]),
              ...(ADMIN_PANEL_ENABLED && adminAllowed ? [{ label: 'Admin', page: 'admin', icon: <Shield className="w-3 h-3" /> }] : []),
            ].map(item => (
              <button key={item.page} onClick={() => handleNavClick(item.page)}
                className={`nav-3d-item tilt-touch flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${darkMode ? 'text-gray-300 hover:bg-white/8' : 'text-slate-600 hover:bg-slate-100'}`}>
                {item.icon}{item.label}
              </button>
            ))}

            <GlobalLocaleSwitcher compact />

            {/* Language */}
            <div className="relative">
              <button onClick={() => { setLangOpen(!langOpen); setCurrOpen(false); }}
                className={`nav-3d-item tilt-touch flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors ${darkMode ? 'text-gray-300 hover:bg-white/8' : 'text-slate-600 hover:bg-slate-100'}`}>
                <span>{currentLang?.flag}</span>
                <ChevronDown className="w-3 h-3" />
              </button>
              {langOpen && (
                <div className={`dropdown-3d absolute top-full right-0 mt-2 w-48 rounded-lg shadow-2xl border z-50 py-1 max-h-64 overflow-y-auto ${darkMode ? 'bg-[#071018] border-white/10' : 'bg-white border-slate-200'}`}>
                  {languages.map(lang => (
                    <button key={lang.code} onClick={() => { setLanguage(lang.code); setLangOpen(false); }}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm transition-colors ${language === lang.code ? 'bg-purple-500 text-white' : darkMode ? 'text-gray-200 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-50'}`}>
                      <span>{lang.flag}</span><span>{lang.nativeName}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Currency */}
            <div className="relative">
              <button onClick={() => { setCurrOpen(!currOpen); setLangOpen(false); }}
                className={`nav-3d-item tilt-touch flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${darkMode ? 'text-gray-300 hover:bg-white/8' : 'text-slate-600 hover:bg-slate-100'}`}>
                {currency} <ChevronDown className="w-3 h-3" />
              </button>
              {currOpen && (
                <div className={`dropdown-3d absolute top-full right-0 mt-2 w-48 rounded-lg shadow-2xl border z-50 py-1 max-h-64 overflow-y-auto ${darkMode ? 'bg-[#071018] border-white/10' : 'bg-white border-slate-200'}`}>
                  {currencies.map(c => (
                    <button key={c.code} onClick={() => { setCurrency(c.code); setCurrOpen(false); }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-left text-sm transition-colors ${currency === c.code ? 'bg-purple-500 text-white' : darkMode ? 'text-gray-200 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-50'}`}>
                      <span>{c.name}</span><span className="font-mono">{c.symbol}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dark mode toggle */}
            <button onClick={toggleDarkMode}
              className={`nav-3d-item tilt-touch p-2 rounded-lg transition-colors ${darkMode ? 'text-yellow-300 hover:bg-white/8' : 'text-slate-600 hover:bg-slate-100'}`}>
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user && (
              <div className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 ${darkMode ? 'border-white/10 bg-white/[0.05] text-slate-200' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || user.email || 'User'} className="h-7 w-7 rounded-full object-cover" />
                ) : (
                  <UserCircle className="h-7 w-7 text-cyan-500" />
                )}
                <button type="button" onClick={() => handleNavClick('profile')} className="max-w-[12rem] truncate text-xs font-bold">
                  {user.email || user.displayName || 'Account'}
                </button>
                {!isEmailVerified && (
                  <button type="button" onClick={() => handleNavClick('verify-email')} className="rounded-md bg-amber-500/15 px-1.5 py-1 text-[10px] font-black text-amber-400">
                    VERIFY
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    handleNavClick('home');
                  }}
                  className={`rounded-lg p-1.5 ${darkMode ? 'hover:bg-white/10 text-slate-300' : 'hover:bg-slate-200 text-slate-600'}`}
                  aria-label="Logout"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className={`nav-3d-item tilt-touch xl:hidden p-2 rounded-lg ${darkMode ? 'text-gray-300' : 'text-slate-600'}`}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className={`panel-3d xl:hidden border-t py-4 space-y-2 ${darkMode ? 'border-white/10' : 'border-slate-100'}`}>
            {[
              { label: t('home'), page: 'home' },
              { label: t('allTools'), page: 'tools' },
              { label: t('trending'), page: 'trending' },
              { label: t('newTools'), page: 'new' },
              { label: t('blog'), page: 'blog' },
              { label: 'Help', page: 'help' },
              { label: 'Premium', page: 'premium' },
              ...(user ? [{ label: 'Dashboard', page: 'dashboard' }, { label: 'Profile', page: 'profile' }, ...(!isEmailVerified ? [{ label: 'Verify Email', page: 'verify-email' }] : [])] : [{ label: 'Login', page: 'login' }, { label: 'Signup', page: 'signup' }]),
              ...(ADMIN_PANEL_ENABLED && adminAllowed ? [{ label: 'Admin', page: 'admin' }] : []),
            ].map(item => (
              <button key={item.page} onClick={() => handleNavClick(item.page)}
                className={`nav-3d-item w-full text-left px-3 py-2 rounded-lg text-sm font-medium ${darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-700 hover:bg-gray-50'}`}>
                {item.label}
              </button>
            ))}
            <div className="flex gap-2 pt-2">
              <GlobalLocaleSwitcher />
            </div>
            {user && (
              <div className={`rounded-xl border p-3 text-sm ${darkMode ? 'border-white/10 bg-white/[0.05] text-slate-200' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                <div className="mb-2 flex items-center gap-2">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || user.email || 'User'} className="h-8 w-8 rounded-full object-cover" />
                  ) : (
                    <UserCircle className="h-8 w-8 text-cyan-500" />
                  )}
                  <span className="min-w-0 truncate font-bold">{user.email || user.displayName || 'Account'}</span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    handleNavClick('home');
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white"
                >
                  <LogOut className="h-3.5 w-3.5" /> Logout
                </button>
              </div>
            )}
            <div className="flex gap-2 pt-2">
              <select value={language} onChange={e => setLanguage(e.target.value)}
                className={`flex-1 px-3 py-2 rounded-lg text-sm border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-700'}`}>
                {languages.map(l => <option key={l.code} value={l.code}>{l.flag} {l.nativeName}</option>)}
              </select>
              <select value={currency} onChange={e => setCurrency(e.target.value)}
                className={`flex-1 px-3 py-2 rounded-lg text-sm border ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-700'}`}>
                {currencies.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}
              </select>
              <button onClick={toggleDarkMode}
                className={`px-3 py-2 rounded-lg border ${darkMode ? 'border-gray-700 text-yellow-400' : 'border-gray-200 text-gray-600'}`}>
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Overlay to close dropdowns */}
      {(langOpen || currOpen || catOpen) && (
        <div className="fixed inset-0 z-40" onClick={() => { setLangOpen(false); setCurrOpen(false); setCatOpen(false); }} />
      )}
    </nav>
  );
}

import { useState, useRef, useEffect } from 'react';
import { Search, Moon, Sun, Menu, X, ChevronDown, Star, Clock, Zap, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { languages } from '../data/translations';
import { categories, tools } from '../data/tools';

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

export default function Navbar() {
  const { darkMode, toggleDarkMode, language, setLanguage, currency, setCurrency, t, setSearchQuery, searchQuery, setActivePage, setActiveToolId, setActiveCategoryId } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [currOpen, setCurrOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [searchFocus, setSearchFocus] = useState(false);
  const [localSearch, setLocalSearch] = useState('');
  const searchRef = useRef<HTMLDivElement>(null);

  const searchResults = localSearch.length > 1
    ? tools.filter(t => t.name.toLowerCase().includes(localSearch.toLowerCase()) || t.tags.some(tag => tag.includes(localSearch.toLowerCase()))).slice(0, 6)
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

  const handleToolClick = (toolId: string) => {
    setActiveToolId(toolId);
    setActivePage('tool');
    setSearchFocus(false);
    setLocalSearch('');
    setMobileOpen(false);
  };

  const handleNavClick = (page: string) => {
    setActivePage(page);
    setActiveToolId(null);
    setActiveCategoryId(null);
    setMobileOpen(false);
  };

  const currentLang = languages.find(l => l.code === language);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${darkMode ? 'bg-gray-900/95 border-gray-800' : 'bg-white/95 border-gray-200'} border-b backdrop-blur-md shadow-lg`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button onClick={() => handleNavClick('home')} className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg">
              <span className="text-white text-lg font-bold">🛠</span>
            </div>
            <span className={`font-bold text-lg hidden sm:block bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent`}>
              UTHub
            </span>
          </button>

          {/* Search Bar */}
          <div ref={searchRef} className="flex-1 max-w-xl mx-4 relative">
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-all ${darkMode ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'} ${searchFocus ? 'ring-2 ring-purple-500 border-transparent' : ''}`}>
              <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                value={localSearch}
                onChange={e => handleSearch(e.target.value)}
                onFocus={() => setSearchFocus(true)}
                placeholder={t('searchPlaceholder')}
                className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
              />
              {localSearch && <button onClick={() => handleSearch('')} className="text-gray-400 hover:text-gray-600"><X className="w-3 h-3" /></button>}
            </div>
            {searchFocus && (
              <div className={`absolute top-full left-0 right-0 mt-2 rounded-xl shadow-2xl border z-50 overflow-hidden ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                {searchResults.length > 0 ? (
                  <>
                    <div className={`px-3 py-2 text-xs font-semibold uppercase tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Tools</div>
                    {searchResults.map(tool => (
                      <button key={tool.id} onClick={() => handleToolClick(tool.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${darkMode ? 'hover:bg-gray-700 text-white' : 'hover:bg-gray-50 text-gray-900'}`}>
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
                    {tools.filter(t => t.isTrending).slice(0, 4).map(tool => (
                      <button key={tool.id} onClick={() => handleToolClick(tool.id)}
                        className={`w-full flex items-center gap-2 px-2 py-1.5 text-left rounded-lg transition-colors text-sm ${darkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-50 text-gray-700'}`}>
                        <span>{tool.icon}</span>{tool.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {/* Categories Dropdown */}
            <div className="relative">
              <button onClick={() => setCatOpen(!catOpen)}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-600 hover:bg-gray-100'}`}>
                {t('categories')} <ChevronDown className="w-3 h-3" />
              </button>
              {catOpen && (
                <div className={`absolute top-full right-0 mt-2 w-64 rounded-xl shadow-2xl border z-50 p-2 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                  {categories.map(cat => (
                    <button key={cat.id} onClick={() => { setActiveCategoryId(cat.id); setActivePage('category'); setCatOpen(false); }}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm transition-colors ${darkMode ? 'hover:bg-gray-700 text-gray-200' : 'hover:bg-gray-50 text-gray-700'}`}>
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
              { label: 'Admin', page: 'admin', icon: <Shield className="w-3 h-3" /> },
            ].map(item => (
              <button key={item.page} onClick={() => handleNavClick(item.page)}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-600 hover:bg-gray-100'}`}>
                {item.icon}{item.label}
              </button>
            ))}

            {/* Language */}
            <div className="relative">
              <button onClick={() => { setLangOpen(!langOpen); setCurrOpen(false); }}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors ${darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-600 hover:bg-gray-100'}`}>
                <span>{currentLang?.flag}</span>
                <ChevronDown className="w-3 h-3" />
              </button>
              {langOpen && (
                <div className={`absolute top-full right-0 mt-2 w-48 rounded-xl shadow-2xl border z-50 py-1 max-h-64 overflow-y-auto ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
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
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-600 hover:bg-gray-100'}`}>
                {currency} <ChevronDown className="w-3 h-3" />
              </button>
              {currOpen && (
                <div className={`absolute top-full right-0 mt-2 w-48 rounded-xl shadow-2xl border z-50 py-1 max-h-64 overflow-y-auto ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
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
              className={`p-2 rounded-lg transition-colors ${darkMode ? 'text-yellow-400 hover:bg-gray-800' : 'text-gray-600 hover:bg-gray-100'}`}>
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className={`md:hidden p-2 rounded-lg ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className={`md:hidden border-t py-4 space-y-2 ${darkMode ? 'border-gray-800' : 'border-gray-100'}`}>
            {[
              { label: t('home'), page: 'home' },
              { label: t('allTools'), page: 'tools' },
              { label: t('trending'), page: 'trending' },
              { label: t('newTools'), page: 'new' },
              { label: t('blog'), page: 'blog' },
              { label: 'Admin', page: 'admin' },
            ].map(item => (
              <button key={item.page} onClick={() => handleNavClick(item.page)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium ${darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-700 hover:bg-gray-50'}`}>
                {item.label}
              </button>
            ))}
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

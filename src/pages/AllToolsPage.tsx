import { useState, useMemo } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { tools, categories } from '../data/tools';
import ToolCard from '../components/ToolCard';
import AdBanner from '../components/AdBanner';

interface AllToolsPageProps {
  filterTrending?: boolean;
  filterNew?: boolean;
  categoryFilter?: string | null;
}

export default function AllToolsPage({ filterTrending, filterNew, categoryFilter }: AllToolsPageProps) {
  const { darkMode, t, searchQuery, toolUsage } = useApp();
  const [localSearch, setLocalSearch] = useState(searchQuery || '');
  const [selectedCategory, setSelectedCategory] = useState(categoryFilter || 'all');
  const [sortBy, setSortBy] = useState('default');

  const title = filterTrending ? t('trendingTools') : filterNew ? t('newArrivals') : t('allTools');
  const emoji = filterTrending ? '🔥' : filterNew ? '🆕' : '🛠';

  const filteredTools = useMemo(() => {
    let result = tools;
    if (filterTrending) result = result.filter(t => t.isTrending);
    if (filterNew) result = result.filter(t => t.isNew);
    if (categoryFilter && categoryFilter !== 'all') result = result.filter(t => t.category === categoryFilter);
    if (selectedCategory !== 'all') result = result.filter(t => t.category === selectedCategory);
    if (localSearch) {
      const q = localSearch.toLowerCase();
      result = result.filter(t => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.tags.some(tag => tag.includes(q)));
    }
    if (sortBy === 'mostUsed') result = [...result].sort((a, b) => (toolUsage[b.id] || 0) - (toolUsage[a.id] || 0));
    if (sortBy === 'aToZ') result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'newest') result = [...result].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    return result;
  }, [localSearch, selectedCategory, sortBy, filterTrending, filterNew, categoryFilter, toolUsage]);

  const selectedCat = categories.find(c => c.id === (categoryFilter || selectedCategory));

  return (
    <div className="min-h-screen pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          {categoryFilter && selectedCat && (
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl mb-4 bg-gradient-to-r ${selectedCat.color} text-white`}>
              <span className="text-xl">{selectedCat.icon}</span>
              <span className="font-semibold">{selectedCat.name}</span>
            </div>
          )}
          <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            {emoji} {title}
          </h1>
          {categoryFilter && selectedCat && (
            <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{selectedCat.description}</p>
          )}
          <div className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {filteredTools.length} tools available
          </div>
        </div>

        <AdBanner slot="5555555555" format="horizontal" className="mb-6" />

        {/* Search & Filters */}
        <div className={`flex flex-col sm:flex-row gap-3 mb-6 p-4 rounded-2xl ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
          <div className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}>
            <Search className="w-4 h-4 text-gray-400" />
            <input type="text" value={localSearch} onChange={e => setLocalSearch(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className={`flex-1 bg-transparent outline-none text-sm ${darkMode ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`} />
          </div>
          <div className="flex gap-2">
            <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-sm outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}>
              <option value="all">{t('allCategories')}</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-sm outline-none ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'}`}>
              <option value="default">Default</option>
              <option value="mostUsed">{t('mostUsed')}</option>
              <option value="newest">{t('newest')}</option>
              <option value="aToZ">{t('aToZ')}</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        {!categoryFilter && (
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
            <button onClick={() => setSelectedCategory('all')}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${selectedCategory === 'all' ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white' : darkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
              All
            </button>
            {categories.map(cat => (
              <button key={cat.id} onClick={() => setSelectedCategory(cat.id)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${selectedCategory === cat.id ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white' : darkMode ? 'bg-gray-800 text-gray-400 hover:bg-gray-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {cat.icon} {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Tools Grid */}
        {filteredTools.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {filteredTools.map((tool, i) => (
              <>
                <ToolCard key={tool.id} tool={tool} />
                {(i + 1) % 20 === 0 && (
                  <div className="col-span-full">
                    <AdBanner slot="6666666666" format="horizontal" className="my-2" />
                  </div>
                )}
              </>
            ))}
          </div>
        ) : (
          <div className={`text-center py-20 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            <div className="text-6xl mb-4">🔍</div>
            <div className="text-lg font-semibold mb-1">{t('noResults')}</div>
            <div className="text-sm">{t('trySearching')}</div>
          </div>
        )}
      </div>
    </div>
  );
}

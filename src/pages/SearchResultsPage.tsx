import { Search, X } from 'lucide-react';
import { useMemo } from 'react';
import ToolCard from '../components/ToolCard';
import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';

export default function SearchResultsPage() {
  const { darkMode, searchQuery, setSearchQuery, navigateToPage } = useApp();
  const { publicTools } = usePublicData();
  const query = searchQuery.trim().toLowerCase();

  const results = useMemo(() => {
    if (!query) return [];
    return publicTools.filter(tool =>
      tool.name.toLowerCase().includes(query) ||
      tool.description.toLowerCase().includes(query) ||
      tool.tags.some(tag => tag.toLowerCase().includes(query)) ||
      (tool.keywords || []).some(keyword => keyword.toLowerCase().includes(query)),
    );
  }, [publicTools, query]);

  return (
    <div className="min-h-screen pt-20 pb-8">
      <div className="mx-auto max-w-7xl px-4">
        <div className={`rounded-3xl border p-5 sm:p-6 ${darkMode ? 'border-gray-700 bg-gray-800 text-white' : 'border-gray-200 bg-white text-gray-900'} shadow-sm`}>
          <div className="mb-3 inline-flex items-center gap-2 text-xs font-black uppercase tracking-wide text-cyan-500">
            <Search className="h-4 w-4" />
            Search results
          </div>
          <h1 className="text-3xl font-extrabold">Tool Search</h1>
          <p className={`mt-2 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Search by tool name, category keywords, tags, or description.
          </p>
          <div className={`mt-5 flex items-center gap-2 rounded-2xl border px-4 py-3 ${darkMode ? 'border-gray-600 bg-gray-900' : 'border-gray-300 bg-gray-50'}`}>
            <Search className="h-4 w-4 text-gray-400" />
            <input
              value={searchQuery}
              onChange={event => setSearchQuery(event.target.value)}
              placeholder="Search tools, categories, or keywords"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              aria-label="Search tools"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className={`rounded-lg p-1 ${darkMode ? 'text-gray-400 hover:bg-gray-800 hover:text-white' : 'text-gray-500 hover:bg-white hover:text-gray-900'}`}
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className={`mt-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {query ? `${results.length} tools matched "${searchQuery}".` : 'Enter a search query to see matching tools.'}
          </div>
        </div>

        {results.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {results.map(tool => <ToolCard key={tool.id} tool={tool} />)}
          </div>
        ) : (
          <div className={`mt-6 rounded-3xl border border-dashed p-10 text-center ${darkMode ? 'border-gray-700 bg-gray-800/50 text-gray-400' : 'border-gray-300 bg-white text-gray-500'}`}>
            <div className="text-lg font-semibold">{query ? 'No matching tools found yet.' : 'Enter a query to search the catalog.'}</div>
            <p className="mt-2 text-sm">Try broader phrases like `calculator`, `banking`, `SEO`, `YouTube`, or `invoice`.</p>
            <button
              type="button"
              onClick={() => navigateToPage('tools')}
              className="mt-4 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Browse all tools
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

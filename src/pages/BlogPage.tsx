import { useApp } from '../context/AppContext';
import { blogPosts } from '../data/tools';
import { Clock, ChevronRight } from 'lucide-react';
import AdBanner from '../components/AdBanner';

const categoryColors: Record<string, string> = {
  Tech: 'from-blue-500 to-cyan-500',
  AI: 'from-purple-500 to-violet-600',
  Finance: 'from-green-500 to-emerald-600',
  SEO: 'from-orange-500 to-amber-500',
  'Online tools': 'from-indigo-500 to-blue-600',
  'Social media growth': 'from-pink-500 to-rose-500',
};

const categoryBg: Record<string, string> = {
  Tech: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  AI: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
  Finance: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  SEO: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300',
  'Online tools': 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300',
  'Social media growth': 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300',
};

export default function BlogPage() {
  const { darkMode } = useApp();

  const allPosts = [...blogPosts, ...blogPosts].slice(0, 12).map((p, i) => ({
    ...p,
    id: String(i + 1),
    title: i >= blogPosts.length ? p.title + ' — Updated Guide' : p.title,
  }));

  return (
    <div className="min-h-screen pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>📰 Blog</h1>
          <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Tips, guides, and insights about online tools, AI, and digital productivity</p>
        </div>

        <AdBanner slot="7777777777" format="horizontal" className="mb-6" />

        {/* Featured Post */}
        <div className={`rounded-3xl overflow-hidden mb-8 ${darkMode ? 'bg-gray-800' : 'bg-white'} border ${darkMode ? 'border-gray-700' : 'border-gray-200'} shadow-sm`}>
          <div className={`h-40 bg-gradient-to-r ${categoryColors[allPosts[0].category] || 'from-purple-500 to-blue-500'} flex items-center justify-center`}>
            <span className="text-6xl">📰</span>
          </div>
          <div className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${categoryBg[allPosts[0].category] || 'bg-gray-100 text-gray-600'}`}>{allPosts[0].category}</span>
              <span className={`text-xs flex items-center gap-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}><Clock className="w-3 h-3" />{allPosts[0].readTime} read</span>
              <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{allPosts[0].date}</span>
            </div>
            <h2 className={`text-xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{allPosts[0].title}</h2>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{allPosts[0].excerpt}</p>
            <button className="mt-4 flex items-center gap-1 text-sm font-medium text-purple-500 hover:text-purple-600">
              Read More <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Blog Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {allPosts.slice(1).map(post => (
            <div key={post.id} className={`rounded-2xl border transition-all hover:shadow-md cursor-pointer ${darkMode ? 'bg-gray-800 border-gray-700 hover:border-gray-600' : 'bg-white border-gray-200 hover:border-purple-300'}`}>
              <div className={`h-24 bg-gradient-to-r ${categoryColors[post.category] || 'from-purple-500 to-blue-500'} rounded-t-2xl flex items-center justify-center`}>
                <span className="text-4xl">📝</span>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${categoryBg[post.category] || 'bg-gray-100 text-gray-600'}`}>{post.category}</span>
                  <span className={`text-xs flex items-center gap-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}><Clock className="w-3 h-3" />{post.readTime}</span>
                </div>
                <h3 className={`font-bold text-sm mb-2 line-clamp-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{post.title}</h3>
                <p className={`text-xs line-clamp-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{post.excerpt}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{post.date}</span>
                  <button className="text-xs text-purple-500 hover:text-purple-600 font-medium flex items-center gap-0.5">
                    Read <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <AdBanner slot="8888888888" format="horizontal" className="mt-8" />
      </div>
    </div>
  );
}

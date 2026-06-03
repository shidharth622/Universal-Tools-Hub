import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';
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
  const { darkMode, navigateToTool, navigateToCategory } = useApp();
  const { publicBlogPosts, publicTools } = usePublicData();

  const posts = publicBlogPosts.slice(0, 12).map((post, index) => ({ ...post, id: String(post.id || index + 1) }));

  return (
    <div className="min-h-screen pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="mb-8">
          <h1 className={`text-3xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Blog</h1>
          <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Practical guides about online tools, growth workflows, and tool-assisted productivity.</p>
        </div>

        <AdBanner slot="7777777777" format="horizontal" className="mb-6" />

        <section className="mb-8 grid grid-cols-1 gap-3 md:grid-cols-4">
          {[
            { title: 'Instagram SEO', category: 'instagram', tool: 'instagram-bio', text: 'Bios, captions, hashtags, usernames, and Reels growth.' },
            { title: 'YouTube Growth', category: 'youtube', tool: 'youtube-title-generator', text: 'Titles, descriptions, tags, thumbnails, and Shorts ideas.' },
            { title: 'TikTok Growth', category: 'tiktok', tool: 'tiktok-viral-caption-generator', text: 'Trend ideas, viral captions, hashtags, and earnings.' },
            { title: 'AI Content', category: 'ai', tool: 'ai-caption', text: 'Captions, hooks, scripts, posts, and content repurposing.' },
          ].map(cluster => (
            <div key={cluster.title} className={`rounded-2xl border p-4 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <h2 className={`text-base font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{cluster.title}</h2>
              <p className={`mt-1 text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{cluster.text}</p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => navigateToCategory(cluster.category)} className="text-xs font-semibold text-purple-500 hover:underline">Cluster</button>
                {publicTools.some(tool => tool.id === cluster.tool) && (
                  <button type="button" onClick={() => navigateToTool(cluster.tool)} className="text-xs font-semibold text-purple-500 hover:underline">Tool</button>
                )}
              </div>
            </div>
          ))}
        </section>

        {posts.length > 0 && (
          <div className={`mb-8 overflow-hidden rounded-3xl border shadow-sm ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className={`flex h-40 items-center justify-center bg-gradient-to-r ${categoryColors[posts[0].category] || 'from-purple-500 to-blue-500'}`}>
              <span className="text-6xl">📰</span>
            </div>
            <div className="p-6">
              <div className="mb-3 flex items-center gap-2">
                <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${categoryBg[posts[0].category] || 'bg-gray-100 text-gray-600'}`}>{posts[0].category}</span>
                <span className={`flex items-center gap-1 text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}><Clock className="h-3 w-3" />{posts[0].readTime} read</span>
                <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{posts[0].date}</span>
              </div>
              <h2 className={`mb-2 text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{posts[0].title}</h2>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{posts[0].excerpt}</p>
              <button type="button" onClick={() => navigateToCategory('seo')} className="mt-4 flex items-center gap-1 text-sm font-medium text-purple-500 hover:text-purple-600">
                Explore Guides <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.slice(1).map(post => (
            <div key={post.id} className={`rounded-2xl border transition-all hover:shadow-md ${darkMode ? 'bg-gray-800 border-gray-700 hover:border-gray-600' : 'bg-white border-gray-200 hover:border-purple-300'}`}>
              <div className={`flex h-24 items-center justify-center rounded-t-2xl bg-gradient-to-r ${categoryColors[post.category] || 'from-purple-500 to-blue-500'}`}>
                <span className="text-4xl">📝</span>
              </div>
              <div className="p-5">
                <div className="mb-2 flex items-center gap-2">
                  <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${categoryBg[post.category] || 'bg-gray-100 text-gray-600'}`}>{post.category}</span>
                  <span className={`flex items-center gap-1 text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}><Clock className="h-3 w-3" />{post.readTime}</span>
                </div>
                <h3 className={`mb-2 line-clamp-2 text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{post.title}</h3>
                <p className={`line-clamp-2 text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{post.excerpt}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{post.date}</span>
                  <button type="button" onClick={() => navigateToCategory('seo')} className="flex items-center gap-0.5 text-xs font-medium text-purple-500 hover:text-purple-600">
                    Read <ChevronRight className="h-3 w-3" />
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

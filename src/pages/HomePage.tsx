import { useState } from 'react';
import { Zap, Star, ArrowRight, Search, Shield, Globe, Clock, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getFeaturedPublicTools,
  getNewPublicTools,
  getPublicPlatformStats,
  getTrendingPublicTools,
  usePublicData,
} from '../context/PublicDataContext';
import ToolCard from '../components/ToolCard';
import AdBanner from '../components/AdBanner';
import HeroExperience from '../components/HeroExperience';
import HomeIntroVideo from '../components/HomeIntroVideo';
import { appConfig } from '../config/appConfig';

const jobProfiles = [
  { id: 'student', label: 'Student', icon: '🎓', tools: ['bmi-calculator', 'unit-converter', 'percentage-calculator', 'gpa-calculator', 'word-counter', 'roman-numerals'] },
  { id: 'developer', label: 'Developer', icon: '💻', tools: ['json-formatter', 'base64-encoder', 'regex-tester', 'url-encoder', 'color-picker-dev', 'md5-generator'] },
  { id: 'designer', label: 'Designer', icon: '🎨', tools: ['color-picker-dev', 'image-resizer', 'qr-generator', 'fancy-text', 'image-compressor', 'meme-generator'] },
  { id: 'youtuber', label: 'YouTuber', icon: '▶️', tools: ['youtube-tags', 'thumbnail-downloader', 'ai-caption', 'ai-hashtag', 'word-counter', 'meta-tag-generator'] },
  { id: 'trader', label: 'Trader', icon: '📈', tools: ['currency-converter', 'crypto-converter', 'forex-calculator', 'profit-loss', 'crypto-tracker', 'compound-interest'] },
  { id: 'business', label: 'Business', icon: '💼', tools: ['gst-calculator', 'emi-calculator', 'salary-calculator', 'sip-calculator', 'loan-calculator', 'tax-calculator'] },
  { id: 'teacher', label: 'Teacher', icon: '📚', tools: ['unit-converter', 'percentage-calculator', 'word-counter', 'roman-numerals', 'number-converter', 'math-solver'] },
  { id: 'freelancer', label: 'Freelancer', icon: '🏠', tools: ['salary-calculator', 'tax-calculator', 'invoice-gen', 'word-counter', 'ai-email-writer', 'discount-calculator'] },
];

export default function HomePage() {
  const { darkMode, t, selectedJob, setSelectedJob, navigateToPage, navigateToCategory } = useApp();
  const { publicTools, publicCategories, publicBlogPosts } = usePublicData();
  const [showAllCategories, setShowAllCategories] = useState(false);

  const platformStats = getPublicPlatformStats(publicTools, publicCategories);
  const featuredTools = getFeaturedPublicTools(publicTools, 8);
  const trendingTools = getTrendingPublicTools(publicTools, 8);
  const newTools = getNewPublicTools(publicTools, 6);

  const selectedProfile = jobProfiles.find(j => j.id === selectedJob);
  const recommendedTools = selectedProfile
    ? publicTools.filter(t => selectedProfile.tools.includes(t.id))
    : [];

  const homepageCategories = [
    ...publicCategories.filter(category => category.id === 'ai-image-studio'),
    ...publicCategories.filter(category => category.id === 'video-generation-editing-tools'),
    ...publicCategories.filter(category => category.id === 'image-generation-tools'),
    ...publicCategories.filter(category => !['ai-image-studio', 'video-generation-editing-tools', 'image-generation-tools'].includes(category.id)),
  ];
  const displayedCategories = showAllCategories ? homepageCategories : homepageCategories.slice(0, 8);

  const stats = [
    { label: 'Tools', value: `${platformStats.totalTools}+`, icon: 'T' },
    { label: 'Categories', value: `${platformStats.totalCategories}+`, icon: 'C' },
    { label: 'Local-first', value: `${platformStats.localFirst}+`, icon: 'L' },
    { label: 'API-ready', value: `${platformStats.apiReady}+`, icon: 'A' },
  ];

  return (
    <div className="premium-home min-h-screen pt-16">
      <HomeIntroVideo darkMode={darkMode} />
      <HeroExperience stats={stats} />

      <section className={`relative overflow-hidden py-10 ${darkMode ? 'bg-transparent' : 'bg-white'}`}>
        <div className="mx-auto max-w-7xl px-4">
          <div className={`grid gap-4 rounded-3xl border p-5 shadow-2xl lg:grid-cols-[1.2fr_0.8fr] ${
            darkMode ? 'border-white/10 bg-slate-950/70 text-white shadow-cyan-950/20' : 'border-slate-200 bg-white/90 text-slate-950 shadow-slate-200/80'
          }`}>
            <div>
              <div className="mb-3 inline-flex rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-cyan-500">
                Dynamic platform layer
              </div>
              <h2 className="text-2xl font-black sm:text-3xl">{appConfig.heroTitle}</h2>
              <p className={`mt-3 max-w-3xl text-sm leading-6 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                {appConfig.heroSubtitle}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ['Registry driven', 'Search, categories, related tools'],
                ['Brand ready', 'One config controls logos'],
                ['Honest APIs', 'No fake live data'],
                ['Assistant aware', 'Tool discovery + local mode'],
              ].map(([title, text]) => (
                <div key={title} className={`rounded-2xl border p-3 ${darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-slate-50'}`}>
                  <div className="text-sm font-black">{title}</div>
                  <div className={`mt-1 text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{text}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className={`hidden relative overflow-hidden ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-slate-50 via-purple-50 to-blue-50'}`}>
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-6 bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
            <Zap className="w-3.5 h-3.5" />
            {t('toolsCount')} — 100% Free Forever
          </div>
          <h1 className={`text-4xl sm:text-5xl lg:text-7xl font-extrabold mb-4 tracking-tight ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Universal{' '}
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Tools Hub
            </span>
          </h1>
          <p className={`text-lg sm:text-xl max-w-3xl mx-auto mb-8 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            {t('description')}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => navigateToPage('tools')}
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl font-bold text-lg hover:from-purple-700 hover:to-blue-700 transition-all hover:scale-105 shadow-xl shadow-purple-500/20">
              {t('exploreAll')} <ArrowRight className="w-5 h-5" />
            </button>
            <button onClick={() => navigateToPage('trending')}
              className={`inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-bold text-lg transition-all hover:scale-105 ${darkMode ? 'bg-gray-800 text-white border border-gray-700' : 'bg-white text-gray-900 border border-gray-200 shadow-lg'}`}>
              <Zap className="w-5 h-5 text-orange-500" /> {t('trending')}
            </button>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {stats.map(({ label, value, icon }) => (
              <div key={label} className={`rounded-2xl p-4 ${darkMode ? 'bg-gray-800/60 border border-gray-700' : 'bg-white/70 border border-gray-200'} backdrop-blur-sm`}>
                <div className="text-2xl mb-1">{icon}</div>
                <div className={`text-2xl font-extrabold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{value}</div>
                <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AdBanner slot="3333333333" format="horizontal" className="max-w-7xl mx-auto px-4 py-4" />

      {/* Categories */}
      <section className={`py-12 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Browse by Category</h2>
            <button onClick={() => navigateToPage('tools')} className="text-sm text-purple-500 hover:text-purple-600 font-medium flex items-center gap-1">
              {t('viewAll')} <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {displayedCategories.map(cat => (
              <button key={cat.id}
                onClick={() => navigateToCategory(cat.id)}
                className={`category-3d-item tilt-touch group flex items-center gap-3 p-4 rounded-2xl border transition-all hover:scale-[1.02] hover:shadow-lg ${darkMode ? 'bg-gray-800 border-gray-700 hover:border-purple-500/50' : 'bg-gray-50 border-gray-200 hover:border-purple-300 hover:bg-purple-50/50'}`}>
                <div className={`text-3xl w-12 h-12 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center flex-shrink-0`}>
                  <span className="text-xl">{cat.icon}</span>
                </div>
                <div className="text-left">
                  <div className={`font-semibold text-sm ${darkMode ? 'text-white' : 'text-gray-800'}`}>{cat.name}</div>
                  <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{publicTools.filter(t => t.category === cat.id || t.categorySlug === cat.id).length} tools</div>
                </div>
              </button>
            ))}
          </div>
          {!showAllCategories && homepageCategories.length > 8 && (
            <div className="text-center mt-4">
              <button onClick={() => setShowAllCategories(true)} className="text-sm text-purple-500 hover:text-purple-600 font-medium">
                Show all {homepageCategories.length} categories
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Job Selector */}
      <section className={`py-12 ${darkMode ? 'bg-gray-800' : 'bg-gradient-to-br from-purple-50 to-blue-50'}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{t('jobSelector')}</h2>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t('jobDesc')}</p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center mb-8">
            {jobProfiles.map(job => (
              <button key={job.id}
                onClick={() => setSelectedJob(selectedJob === job.id ? '' : job.id)}
                className={`btn-3d tilt-touch flex items-center gap-2 px-5 py-3 rounded-2xl font-medium text-sm transition-all hover:scale-105 ${selectedJob === job.id ? 'is-selected bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20' : darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-white text-gray-600 hover:bg-purple-50 border border-gray-200'}`}>
                <span className="text-lg">{job.icon}</span>
                {t(job.id) || job.label}
              </button>
            ))}
          </div>
          {recommendedTools.length > 0 && (
            <div>
              <h3 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                {t('recommendedTools')} {selectedProfile?.icon}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {recommendedTools.map(tool => <ToolCard key={tool.id} tool={tool} compact />)}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Featured Tools */}
      <section className={`py-12 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500" />
              <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{t('featuredTools')}</h2>
            </div>
            <button onClick={() => navigateToPage('tools')} className="text-sm text-purple-500 hover:text-purple-600 font-medium flex items-center gap-1">
              {t('viewAll')} <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {featuredTools.map(tool => <ToolCard key={tool.id} tool={tool} />)}
          </div>
        </div>
      </section>

      <AdBanner slot="4444444444" format="rectangle" className="max-w-7xl mx-auto px-4 py-4" />

      {/* Trending Tools */}
      <section className={`py-12 ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-orange-500" />
              <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{t('trendingTools')}</h2>
            </div>
            <button onClick={() => navigateToPage('trending')} className="text-sm text-purple-500 hover:text-purple-600 font-medium flex items-center gap-1">
              {t('viewAll')} <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {trendingTools.map(tool => <ToolCard key={tool.id} tool={tool} />)}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className={`py-16 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
        <div className="max-w-7xl mx-auto px-4">
          <h2 className={`text-2xl font-bold text-center mb-12 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{t('howItWorks')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              { step: '1', title: t('step1'), desc: 'Browse 100+ tools or search for exactly what you need.', icon: <Search className="w-8 h-8" /> },
              { step: '2', title: t('step2'), desc: 'Simply enter your data — no account or login required.', icon: <Globe className="w-8 h-8" /> },
              { step: '3', title: t('step3'), desc: 'Get accurate results instantly. Copy, download or share!', icon: <Zap className="w-8 h-8" /> },
            ].map(({ step, title, desc, icon }) => (
              <div key={step} className="text-center">
                <div className="icon-3d w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white mx-auto mb-4 shadow-lg shadow-purple-500/20">
                  {icon}
                </div>
                <div className={`text-xs font-bold tracking-widest uppercase mb-2 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>Step {step}</div>
                <h3 className={`text-lg font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h3>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Us */}
      <section className={`py-16 ${darkMode ? 'bg-gray-800' : 'bg-gradient-to-br from-purple-50 to-blue-50'}`}>
        <div className="max-w-7xl mx-auto px-4">
          <h2 className={`text-2xl font-bold text-center mb-12 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{t('whyUs')}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { title: t('fast'), desc: 'Lightning fast tools with instant results', icon: '⚡', color: 'from-yellow-400 to-orange-500' },
              { title: t('secure'), desc: 'All processing done locally in your browser', icon: '🔒', color: 'from-green-400 to-emerald-500' },
              { title: t('free'), desc: 'All tools are completely free forever', icon: '🎁', color: 'from-blue-400 to-cyan-500' },
              { title: t('nInstall'), desc: 'Works directly in any browser, any device', icon: '🌐', color: 'from-purple-400 to-violet-500' },
            ].map(({ title, desc, icon, color }) => (
              <div key={title} className={`panel-3d tilt-touch rounded-2xl p-6 text-center ${darkMode ? 'bg-gray-700' : 'bg-white'} shadow-sm`}>
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-2xl mx-auto mb-3`}>
                  {icon}
                </div>
                <h3 className={`font-bold mb-1 text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</h3>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* New Tools */}
      {newTools.length > 0 && (
        <section className={`py-12 ${darkMode ? 'bg-gray-900' : 'bg-white'}`}>
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <span className="text-xl">🆕</span>
                <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{t('newArrivals')}</h2>
              </div>
              <button onClick={() => navigateToPage('new')} className="text-sm text-purple-500 hover:text-purple-600 font-medium flex items-center gap-1">
                {t('viewAll')} <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {newTools.map(tool => <ToolCard key={tool.id} tool={tool} compact />)}
            </div>
          </div>
        </section>
      )}

      {/* Blog Preview */}
      <section className={`py-12 ${darkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>📰 Latest Articles</h2>
            <button onClick={() => navigateToPage('blog')} className="text-sm text-purple-500 hover:text-purple-600 font-medium flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {publicBlogPosts.slice(0, 3).map(post => (
              <div key={post.id} className={`panel-3d tilt-touch rounded-2xl p-5 border transition-all hover:shadow-md ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-3">
                  <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${darkMode ? 'bg-purple-900/50 text-purple-300' : 'bg-purple-100 text-purple-700'}`}>{post.category}</span>
                  <span className={`text-xs flex items-center gap-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}><Clock className="w-3 h-3" />{post.readTime}</span>
                </div>
                <h3 className={`font-bold mb-2 text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>{post.title}</h3>
                <p className={`text-xs leading-relaxed ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{post.excerpt}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

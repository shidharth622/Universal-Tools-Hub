import { useMemo, useState } from 'react';
import { ArrowRight, Clock, Search, Sparkles, Wand2, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';
import AdBanner from '../components/AdBanner';
import type { Tool } from '../data/tools';
import {
  imageGenerationCategoryFaqs,
  imageGenerationFeaturedToolIds,
  imageGenerationRelatedCategoryIds,
} from '../data/imageGenerationData';
import { toolUrl } from '../seo/seoUtils';

function ToolBadge({ children, tone = 'cyan' }: { children: React.ReactNode; tone?: 'cyan' | 'green' | 'amber' }) {
  const { darkMode } = useApp();
  const styles = {
    cyan: darkMode ? 'border-cyan-300/20 bg-cyan-300/10 text-cyan-100' : 'border-cyan-200 bg-cyan-50 text-cyan-700',
    green: darkMode ? 'border-emerald-300/20 bg-emerald-300/10 text-emerald-100' : 'border-emerald-200 bg-emerald-50 text-emerald-700',
    amber: darkMode ? 'border-amber-300/25 bg-amber-300/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-800',
  };
  return <span className={`rounded-md border px-2 py-1 text-xs font-bold ${styles[tone]}`}>{children}</span>;
}

function ImageToolCard({ tool }: { tool: Tool }) {
  const { darkMode, navigateToTool } = useApp();
  return (
    <a
      href={toolUrl(tool)}
      onClick={event => {
        event.preventDefault();
        navigateToTool(tool.id);
      }}
      className={`group flex h-full flex-col rounded-lg border p-4 transition hover:-translate-y-1 ${
        darkMode ? 'border-white/10 bg-white/[0.055] text-white hover:border-cyan-300/35' : 'border-slate-200 bg-white text-slate-950 hover:border-cyan-300'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className={`flex h-12 w-12 items-center justify-center rounded-lg border text-sm font-black ${
          darkMode ? 'border-white/10 bg-gray-950 text-cyan-100' : 'border-slate-200 bg-slate-50 text-cyan-700'
        }`}>
          {tool.icon}
        </div>
        <div className="flex flex-wrap justify-end gap-1">
          {tool.isFree && <ToolBadge tone="green">Free</ToolBadge>}
          {tool.requiresApi && <ToolBadge tone="amber">API required</ToolBadge>}
        </div>
      </div>
      <div className="mt-4 flex-1">
        <h3 className="text-sm font-bold">{tool.name}</h3>
        <p className={`mt-2 line-clamp-3 text-xs leading-5 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{tool.shortDescription || tool.description}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-1">
        {tool.tags.slice(0, 3).map(tag => <span key={tag} className={`rounded-md px-2 py-1 text-[11px] ${darkMode ? 'bg-gray-950 text-slate-400' : 'bg-slate-100 text-slate-600'}`}>{tag}</span>)}
      </div>
      <div className={`mt-4 flex items-center justify-between text-xs font-bold ${darkMode ? 'text-cyan-200' : 'text-cyan-700'}`}>
        <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{tool.estimatedTime || 'Instant'}</span>
        <span className="inline-flex items-center gap-1">Open <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" /></span>
      </div>
    </a>
  );
}

export default function ImageGenerationCategoryPage() {
  const { darkMode, navigateToTool, navigateToCategory } = useApp();
  const { publicTools, publicCategories } = usePublicData();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const categoryTools = publicTools.filter(tool => tool.category === 'image-generation-tools');
  const featuredTools = imageGenerationFeaturedToolIds.map(id => categoryTools.find(tool => tool.id === id)).filter(Boolean) as typeof categoryTools;
  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categoryTools.filter(tool => {
      const matchesQuery = !q || tool.name.toLowerCase().includes(q) || tool.description.toLowerCase().includes(q) || tool.tags.some(tag => tag.toLowerCase().includes(q)) || (tool.keywords || []).some(keyword => keyword.toLowerCase().includes(q));
      const matchesFilter = filter === 'all' || (filter === 'api' ? tool.requiresApi : filter === 'featured' ? imageGenerationFeaturedToolIds.includes(tool.id) : tool.tags.some(tag => tag.toLowerCase().includes(filter)));
      return matchesQuery && matchesFilter;
    });
  }, [categoryTools, filter, query]);

  const relatedCategories = imageGenerationRelatedCategoryIds
    .map(id => publicCategories.find(category => category.id === id))
    .filter(Boolean) as typeof publicCategories;

  return (
    <div className="three-d-page min-h-screen pt-20 pb-10">
      <div className="mx-auto max-w-7xl px-4">
        <section className={`relative overflow-hidden rounded-lg border p-5 sm:p-8 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_20%_20%,rgba(0,214,255,0.18),transparent_32%),radial-gradient(circle_at_84%_14%,rgba(255,122,89,0.14),transparent_26%)]" />
          <div className="relative grid gap-7 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-lg border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 text-xs font-black uppercase text-cyan-500">
                <Sparkles className="h-4 w-4" /> Premium creative tools
              </div>
              <h1 className={`max-w-3xl text-4xl font-extrabold sm:text-5xl ${darkMode ? 'text-white' : 'text-slate-950'}`}>Image Generation Tools</h1>
              <p className={`mt-4 max-w-3xl text-base leading-7 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Create professional AI image prompts, product photo prompts, logo prompts, thumbnail prompts, ad creatives, wedding designs, social media visuals, and image editing prompts.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a href="#image-tools-grid" className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 px-5 py-3 text-sm font-bold text-white hover:from-cyan-500 hover:to-blue-500">
                  Explore Image Tools <ArrowRight className="h-4 w-4" />
                </a>
                <button type="button" onClick={() => navigateToTool('ai-image-prompt-generator')} className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold ${
                  darkMode ? 'bg-gray-950 text-cyan-100 hover:bg-gray-900' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}>
                  <Wand2 className="h-4 w-4" /> Generate Image Prompt
                </button>
              </div>
            </div>
            <div className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-gray-950/70' : 'border-slate-200 bg-slate-50'}`}>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ['35', 'prompt tools'],
                  ['10', 'featured'],
                  ['CSV', 'bulk export'],
                  ['API', 'ready notes'],
                ].map(([value, label]) => (
                  <div key={label} className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
                    <div className={`text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-950'}`}>{value}</div>
                    <div className={`mt-1 text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{label}</div>
                  </div>
                ))}
              </div>
              <p className={`mt-4 text-sm leading-6 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                This category generates professional prompts locally. Real image generation, editing, upscaling, and background removal require backend/API integration.
              </p>
            </div>
          </div>
        </section>

        <AdBanner slot="5555511111" format="horizontal" className="my-6" />

        <section className="mb-7">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Featured Tools</h2>
            <ToolBadge>{featuredTools.length} highlighted</ToolBadge>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
            {featuredTools.map(tool => <ImageToolCard key={tool.id} tool={tool} />)}
          </div>
        </section>

        <section id="image-tools-grid" className="scroll-mt-24">
          <div className={`mb-5 rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px]">
              <label className={`flex min-w-0 items-center gap-2 rounded-lg border px-3 py-2 ${darkMode ? 'border-white/10 bg-gray-950' : 'border-slate-200 bg-slate-50'}`}>
                <Search className="h-4 w-4 text-cyan-500" />
                <input
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="Search image prompts, product photos, logos, thumbnails..."
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
              </label>
              <select
                value={filter}
                onChange={event => setFilter(event.target.value)}
                className={`rounded-lg border px-3 py-2 text-sm outline-none ${darkMode ? 'border-white/10 bg-gray-950 text-white' : 'border-slate-200 bg-white text-slate-950'}`}
              >
                <option value="all">All image tools</option>
                <option value="featured">Featured tools</option>
                <option value="api">API required later</option>
                <option value="product">Product</option>
                <option value="social">Social</option>
                <option value="logo">Logo</option>
                <option value="wedding">Wedding</option>
                <option value="negative">Negative prompt</option>
              </select>
            </div>
            <div className={`mt-3 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{filteredTools.length} tools matched.</div>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredTools.map(tool => <ImageToolCard key={tool.id} tool={tool} />)}
          </div>
        </section>

        <AdBanner slot="5555522222" format="rectangle" className="my-7" />

        <section className={`rounded-lg border p-5 sm:p-6 ${darkMode ? 'border-white/10 bg-white/[0.055] text-slate-300' : 'border-slate-200 bg-white text-slate-700'}`}>
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-black uppercase text-cyan-500">
            <Zap className="h-4 w-4" /> Creator workflow
          </div>
          <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>AI image prompt tools for creators, sellers, and designers</h2>
          <div className="mt-4 grid gap-4 text-sm leading-7 md:grid-cols-2">
            <p>
              These Image Generation Tools help creators, designers, e-commerce sellers, YouTubers, marketers, wedding designers, developers, and AI artists turn rough ideas into structured prompts with subject, style, lighting, camera angle, aspect ratio, negative prompts, and platform notes.
            </p>
            <p>
              Prompt generators work locally from templates and user inputs. API-required workflows are clearly labeled so users can prepare image editing, background removal, upscaling, and style-transfer instructions without fake generated images or false success states.
            </p>
          </div>
        </section>

        <AdBanner slot="5555533333" format="horizontal" className="my-7" />

        <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className={`rounded-lg border p-5 sm:p-6 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
            <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Image Generation Tools FAQ</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {imageGenerationCategoryFaqs.map(([question, answer]) => (
                <div key={question} className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-gray-950/60 text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                  <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>{question}</h3>
                  <p className="mt-2 text-sm leading-6">{answer}</p>
                </div>
              ))}
            </div>
          </div>

          <aside className={`rounded-lg border p-5 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
            <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Related categories</h2>
            <div className="mt-4 space-y-2">
              {relatedCategories.map(category => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => navigateToCategory(category.id)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm font-semibold ${
                    darkMode ? 'border-white/10 bg-gray-950 text-slate-200 hover:border-cyan-300/30' : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-200'
                  }`}
                >
                  <span>{category.icon} {category.name}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ))}
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}

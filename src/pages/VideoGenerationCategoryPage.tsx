import { useMemo, useState } from 'react';
import { ArrowRight, Clock, Clapperboard, Play, Search, Video, Wand2, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';
import AdBanner from '../components/AdBanner';
import type { Tool } from '../data/tools';
import {
  videoGenerationCategoryFaqs,
  videoGenerationFeaturedToolIds,
  videoGenerationRelatedCategoryIds,
} from '../data/videoGenerationData';
import { toolUrl } from '../seo/seoUtils';

function ToolBadge({ children, tone = 'violet' }: { children: React.ReactNode; tone?: 'violet' | 'green' | 'amber' }) {
  const { darkMode } = useApp();
  const styles = {
    violet: darkMode ? 'border-violet-300/20 bg-violet-300/10 text-violet-100' : 'border-violet-200 bg-violet-50 text-violet-700',
    green: darkMode ? 'border-emerald-300/20 bg-emerald-300/10 text-emerald-100' : 'border-emerald-200 bg-emerald-50 text-emerald-700',
    amber: darkMode ? 'border-amber-300/25 bg-amber-300/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-800',
  };
  return <span className={`rounded-md border px-2 py-1 text-xs font-bold ${styles[tone]}`}>{children}</span>;
}

function VideoToolCard({ tool }: { tool: Tool }) {
  const { darkMode, navigateToTool } = useApp();
  return (
    <a
      href={toolUrl(tool)}
      onClick={event => {
        event.preventDefault();
        navigateToTool(tool.id);
      }}
      className={`group flex h-full flex-col rounded-lg border p-4 transition hover:-translate-y-1 ${
        darkMode ? 'border-white/10 bg-white/[0.055] text-white hover:border-violet-300/35' : 'border-slate-200 bg-white text-slate-950 hover:border-violet-300'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className={`flex h-12 w-12 items-center justify-center rounded-lg border text-sm font-black ${
          darkMode ? 'border-white/10 bg-gray-950 text-violet-100' : 'border-slate-200 bg-slate-50 text-violet-700'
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
      <div className={`mt-4 flex items-center justify-between text-xs font-bold ${darkMode ? 'text-violet-200' : 'text-violet-700'}`}>
        <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{tool.estimatedTime || 'Instant'}</span>
        <span className="inline-flex items-center gap-1">Open <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" /></span>
      </div>
    </a>
  );
}

export default function VideoGenerationCategoryPage() {
  const { darkMode, navigateToTool, navigateToCategory } = useApp();
  const { publicTools, publicCategories } = usePublicData();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const categoryTools = publicTools.filter(tool => tool.category === 'video-generation-editing-tools');
  const featuredTools = videoGenerationFeaturedToolIds.map(id => categoryTools.find(tool => tool.id === id)).filter(Boolean) as typeof categoryTools;
  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categoryTools.filter(tool => {
      const matchesQuery = !q || tool.name.toLowerCase().includes(q) || tool.description.toLowerCase().includes(q) || tool.tags.some(tag => tag.toLowerCase().includes(q)) || (tool.keywords || []).some(keyword => keyword.toLowerCase().includes(q));
      const matchesFilter = filter === 'all' || (filter === 'api' ? tool.requiresApi : filter === 'featured' ? videoGenerationFeaturedToolIds.includes(tool.id) : tool.tags.some(tag => tag.toLowerCase().includes(filter)));
      return matchesQuery && matchesFilter;
    });
  }, [categoryTools, filter, query]);

  const relatedCategories = videoGenerationRelatedCategoryIds
    .map(id => publicCategories.find(category => category.id === id))
    .filter(Boolean) as typeof publicCategories;

  return (
    <div className="three-d-page min-h-screen pt-20 pb-10">
      <div className="mx-auto max-w-7xl px-4">
        <section className={`relative overflow-hidden rounded-lg border p-5 sm:p-8 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(135deg,rgba(124,58,237,0.18),transparent_36%),radial-gradient(circle_at_82%_18%,rgba(6,182,212,0.18),transparent_28%),radial-gradient(circle_at_28%_88%,rgba(244,114,182,0.12),transparent_24%)]" />
          <div className="relative grid gap-7 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-center">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-lg border border-violet-300/25 bg-violet-300/10 px-3 py-1 text-xs font-black uppercase text-violet-500">
                <Clapperboard className="h-4 w-4" /> Premium creator workflow
              </div>
              <h1 className={`max-w-4xl text-4xl font-extrabold sm:text-5xl ${darkMode ? 'text-white' : 'text-slate-950'}`}>Video Generation & Editing Tools</h1>
              <p className={`mt-4 max-w-3xl text-base leading-7 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                Create AI video prompts, reels scripts, shorts ideas, product videos, ad scripts, storyboards, shot lists, captions, subtitles, video SEO, and editing workflows with free online video tools.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a href="#video-tools-grid" className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-600 px-5 py-3 text-sm font-bold text-white hover:from-violet-500 hover:to-cyan-500">
                  Explore Video Tools <ArrowRight className="h-4 w-4" />
                </a>
                <button type="button" onClick={() => navigateToTool('ai-video-prompt-generator')} className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold ${
                  darkMode ? 'bg-gray-950 text-violet-100 hover:bg-gray-900' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                }`}>
                  <Wand2 className="h-4 w-4" /> Generate Video Prompt
                </button>
              </div>
            </div>
            <div className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-gray-950/70' : 'border-slate-200 bg-slate-50'}`}>
              <div className={`mb-4 flex items-center justify-between rounded-lg border p-3 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-violet-600 text-white"><Play className="h-5 w-5 fill-current" /></div>
                  <div>
                    <div className={`text-sm font-black ${darkMode ? 'text-white' : 'text-slate-950'}`}>Prompt, script, plan</div>
                    <div className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>No fake rendered video</div>
                  </div>
                </div>
                <Video className="h-5 w-5 text-cyan-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ['41', 'video tools'],
                  ['10', 'featured'],
                  ['SRT', 'subtitle export'],
                  ['CSV', 'planner export'],
                ].map(([value, label]) => (
                  <div key={label} className={`rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
                    <div className={`text-2xl font-black ${darkMode ? 'text-white' : 'text-slate-950'}`}>{value}</div>
                    <div className={`mt-1 text-xs font-semibold uppercase ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{label}</div>
                  </div>
                ))}
              </div>
              <div className={`mt-4 overflow-hidden rounded-lg border ${darkMode ? 'border-white/10 bg-gray-950' : 'border-slate-200 bg-white'}`}>
                {[1, 2, 3].map(item => (
                  <div key={item} className={`flex items-center gap-2 px-3 py-2 ${item > 1 ? darkMode ? 'border-t border-white/10' : 'border-t border-slate-200' : ''}`}>
                    <span className="h-2 w-2 rounded-full bg-cyan-400" />
                    <span className={`text-xs font-semibold ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>Scene {item}: prompt, shot, caption</span>
                  </div>
                ))}
              </div>
              <p className={`mt-4 text-sm leading-6 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                This category generates professional video prompts, scripts, plans, subtitles, and calculators locally. Real video generation, editing, auto-captioning, rendering, and compression require backend/API integration.
              </p>
            </div>
          </div>
        </section>

        <AdBanner slot="5555544444" format="horizontal" className="my-6" />

        <section className="mb-7">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Featured Tools</h2>
            <ToolBadge>{featuredTools.length} highlighted</ToolBadge>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
            {featuredTools.map(tool => <VideoToolCard key={tool.id} tool={tool} />)}
          </div>
        </section>

        <section id="video-tools-grid" className="scroll-mt-24">
          <div className={`mb-5 rounded-lg border p-4 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_220px]">
              <label className={`flex min-w-0 items-center gap-2 rounded-lg border px-3 py-2 ${darkMode ? 'border-white/10 bg-gray-950' : 'border-slate-200 bg-slate-50'}`}>
                <Search className="h-4 w-4 text-violet-500" />
                <input
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="Search video prompts, scripts, storyboards, captions..."
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
              </label>
              <select
                value={filter}
                onChange={event => setFilter(event.target.value)}
                className={`rounded-lg border px-3 py-2 text-sm outline-none ${darkMode ? 'border-white/10 bg-gray-950 text-white' : 'border-slate-200 bg-white text-slate-950'}`}
              >
                <option value="all">All video tools</option>
                <option value="featured">Featured tools</option>
                <option value="api">API required later</option>
                <option value="script">Scripts</option>
                <option value="prompt">Prompts</option>
                <option value="storyboard">Storyboard</option>
                <option value="caption">Captions</option>
                <option value="seo">SEO</option>
                <option value="calculator">Calculator</option>
              </select>
            </div>
            <div className={`mt-3 text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{filteredTools.length} tools matched.</div>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredTools.map(tool => <VideoToolCard key={tool.id} tool={tool} />)}
          </div>
        </section>

        <AdBanner slot="5555555555" format="rectangle" className="my-7" />

        <section className={`rounded-lg border p-5 sm:p-6 ${darkMode ? 'border-white/10 bg-white/[0.055] text-slate-300' : 'border-slate-200 bg-white text-slate-700'}`}>
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-black uppercase text-violet-500">
            <Zap className="h-4 w-4" /> Creator workflow
          </div>
          <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>AI video prompt and editing tools for creators, sellers, and teams</h2>
          <div className="mt-4 grid gap-4 text-sm leading-7 md:grid-cols-2">
            <p>
              These Video Generation & Editing Tools help YouTubers, creators, marketers, e-commerce sellers, agencies, wedding creators, real estate agents, coaches, educators, and AI video creators turn rough ideas into clear prompts, scripts, shot plans, captions, and publishing checklists.
            </p>
            <p>
              The tools use local templates, real form inputs, calculators, SRT formatting, CSV/HTML/TXT export, and browser-only draft saving. API-required workflows are clearly labeled so users can plan image-to-video, editing, auto-captioning, rendering, and compression without fake video output.
            </p>
          </div>
        </section>

        <AdBanner slot="5555566666" format="horizontal" className="my-7" />

        <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className={`rounded-lg border p-5 sm:p-6 ${darkMode ? 'border-white/10 bg-white/[0.055]' : 'border-slate-200 bg-white'}`}>
            <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-950'}`}>Video Generation & Editing Tools FAQ</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {videoGenerationCategoryFaqs.map(([question, answer]) => (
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
                    darkMode ? 'border-white/10 bg-gray-950 text-slate-200 hover:border-violet-300/30' : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-violet-200'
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

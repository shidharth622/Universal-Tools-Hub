import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronRight, Gauge, Search, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';

type HeroStat = {
  label: string;
  value: string;
  icon: string;
};

interface HeroExperienceProps {
  stats: HeroStat[];
}

type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
};

const quickCategoryIds = ['calculator', 'text', 'image', 'developer'];

function roundedRect(ctx: CanvasRenderingContext2D, rect: Rect) {
  const radius = Math.min(rect.radius, rect.width / 2, rect.height / 2);
  ctx.beginPath();
  ctx.moveTo(rect.x + radius, rect.y);
  ctx.lineTo(rect.x + rect.width - radius, rect.y);
  ctx.quadraticCurveTo(rect.x + rect.width, rect.y, rect.x + rect.width, rect.y + radius);
  ctx.lineTo(rect.x + rect.width, rect.y + rect.height - radius);
  ctx.quadraticCurveTo(rect.x + rect.width, rect.y + rect.height, rect.x + rect.width - radius, rect.y + rect.height);
  ctx.lineTo(rect.x + radius, rect.y + rect.height);
  ctx.quadraticCurveTo(rect.x, rect.y + rect.height, rect.x, rect.y + rect.height - radius);
  ctx.lineTo(rect.x, rect.y + radius);
  ctx.quadraticCurveTo(rect.x, rect.y, rect.x + radius, rect.y);
}

export default function HeroExperience({ stats }: HeroExperienceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const { t, navigateToPage, navigateToCategory, navigateToTool } = useApp();
  const { publicCategories, publicTools } = usePublicData();
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const quickCategories = useMemo(
    () => quickCategoryIds
      .map(id => publicCategories.find(category => category.id === id))
      .filter((category): category is NonNullable<typeof category> => Boolean(category)),
    [publicCategories],
  );

  const suggestedTools = useMemo(
    () => publicTools.filter(tool => tool.isFeatured || tool.isTrending).slice(0, 5),
    [publicTools],
  );

  const heroSearchResults = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();
    if (!cleanQuery) return suggestedTools;
    return publicTools
      .filter(tool =>
        tool.name.toLowerCase().includes(cleanQuery) ||
        tool.description.toLowerCase().includes(cleanQuery) ||
        tool.tags.some(tag => tag.toLowerCase().includes(cleanQuery))
      )
      .slice(0, 6);
  }, [publicTools, query, suggestedTools]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const staticMode = motionQuery.matches || Boolean(connection?.saveData);
    let frame = staticMode ? 44 : 0;
    let width = 0;
    let height = 0;
    let animationId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (staticMode) draw();
    };

    const drawModule = (
      centerX: number,
      centerY: number,
      moduleWidth: number,
      moduleHeight: number,
      depth: number,
      tone: string,
      accent: string,
      index: number,
    ) => {
      const pointerX = pointerRef.current.x * 26;
      const pointerY = pointerRef.current.y * 18;
      const rect = {
        x: centerX - moduleWidth / 2 + pointerX * (0.25 + index * 0.05),
        y: centerY - moduleHeight / 2 + pointerY * (0.2 + index * 0.04),
        width: moduleWidth,
        height: moduleHeight,
        radius: 20,
      };
      const shadowY = rect.y + moduleHeight + depth * 0.36;

      ctx.save();
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = '#000000';
      roundedRect(ctx, {
        x: rect.x + depth * 0.24,
        y: shadowY,
        width: moduleWidth,
        height: moduleHeight * 0.22,
        radius: 999,
      });
      ctx.filter = 'blur(18px)';
      ctx.fill();
      ctx.restore();

      const side = ctx.createLinearGradient(rect.x, rect.y, rect.x + moduleWidth, rect.y + moduleHeight);
      side.addColorStop(0, 'rgba(255,255,255,0.16)');
      side.addColorStop(0.5, 'rgba(255,255,255,0.03)');
      side.addColorStop(1, 'rgba(0,80,255,0.22)');

      ctx.save();
      ctx.fillStyle = side;
      ctx.beginPath();
      ctx.moveTo(rect.x + rect.width, rect.y + 18);
      ctx.lineTo(rect.x + rect.width + depth, rect.y + 34);
      ctx.lineTo(rect.x + rect.width + depth, rect.y + rect.height + depth * 0.35);
      ctx.lineTo(rect.x + rect.width, rect.y + rect.height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      const fill = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.width, rect.y + rect.height);
      fill.addColorStop(0, '#f8fbff');
      fill.addColorStop(0.42, tone);
      fill.addColorStop(1, '#121720');

      roundedRect(ctx, rect);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.stroke();

      ctx.save();
      roundedRect(ctx, { x: rect.x + 18, y: rect.y + 18, width: rect.width - 36, height: 8, radius: 999 });
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.78;
      ctx.fill();
      ctx.restore();

      for (let i = 0; i < 3; i += 1) {
        roundedRect(ctx, {
          x: rect.x + 20,
          y: rect.y + 44 + i * 22,
          width: rect.width * (0.62 - i * 0.08),
          height: 7,
          radius: 999,
        });
        ctx.fillStyle = i === 0 ? 'rgba(255,255,255,0.62)' : 'rgba(255,255,255,0.28)';
        ctx.fill();
      }
    };

    const draw = () => {
      if (!staticMode) frame += 0.0065;
      ctx.clearRect(0, 0, width, height);

      const background = ctx.createLinearGradient(0, 0, width, height);
      background.addColorStop(0, '#02040a');
      background.addColorStop(0.44, '#06111d');
      background.addColorStop(1, '#0b0b0f');
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);

      const glow = ctx.createRadialGradient(width * 0.66, height * 0.42, 0, width * 0.66, height * 0.42, Math.max(width, height) * 0.48);
      glow.addColorStop(0, 'rgba(0,214,255,0.22)');
      glow.addColorStop(0.45, 'rgba(0,80,255,0.12)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(width * 0.63 + pointerRef.current.x * 16, height * 0.78 + pointerRef.current.y * 10);
      ctx.strokeStyle = 'rgba(255,255,255,0.055)';
      ctx.lineWidth = 1;
      for (let i = -18; i <= 18; i += 1) {
        const x = i * 50;
        ctx.beginPath();
        ctx.moveTo(x * 0.16, -270);
        ctx.lineTo(x, 90);
        ctx.stroke();
      }
      for (let i = 0; i < 13; i += 1) {
        const y = -250 + i * 31;
        const spread = 130 + i * 42;
        ctx.beginPath();
        ctx.moveTo(-spread, y);
        ctx.lineTo(spread, y);
        ctx.stroke();
      }
      ctx.restore();

      const centerX = width * (width < 900 ? 0.56 : 0.72);
      const centerY = height * (width < 900 ? 0.62 : 0.48);
      const scale = Math.max(0.66, Math.min(1.15, Math.min(width, height) / 760));
      const cycle = (Math.sin(frame) + 1) / 2;
      const explode = staticMode ? 0.68 : 0.22 + cycle * 0.78;
      const modules = [
        { dx: -86, dy: -126, w: 260, h: 112, depth: 34, tone: '#242b38', accent: '#00d6ff' },
        { dx: 98, dy: -24, w: 310, h: 140, depth: 46, tone: '#1a2334', accent: '#7dd3fc' },
        { dx: -64, dy: 104, w: 286, h: 122, depth: 38, tone: '#22252d', accent: '#ff7a59' },
      ];

      modules.forEach((module, index) => {
        const x = centerX + module.dx * scale * explode;
        const y = centerY + module.dy * scale * explode;
        drawModule(x, y, module.w * scale, module.h * scale, module.depth * scale, module.tone, module.accent, index);
      });

      ctx.save();
      ctx.strokeStyle = 'rgba(0,214,255,0.34)';
      ctx.lineWidth = 1;
      modules.forEach((module, index) => {
        const x = centerX + module.dx * scale * explode;
        const y = centerY + module.dy * scale * explode;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = index === 2 ? '#ff7a59' : '#00d6ff';
        ctx.beginPath();
        ctx.arc(x, y, 3.5 * scale, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      for (let i = 0; i < 58; i += 1) {
        const orbit = frame * 1.2 + i * 0.42;
        const radius = (190 + (i % 8) * 18) * scale;
        const x = centerX + Math.cos(orbit) * radius * (0.95 + pointerRef.current.x * 0.05);
        const y = centerY + Math.sin(orbit * 0.7) * radius * 0.32 + pointerRef.current.y * 16;
        ctx.fillStyle = i % 6 === 0 ? 'rgba(255,122,89,0.66)' : 'rgba(255,255,255,0.32)';
        ctx.fillRect(x, y, 1.6 * scale, 1.6 * scale);
      }

      const fade = ctx.createLinearGradient(0, 0, width * 0.65, 0);
      fade.addColorStop(0, 'rgba(2,4,10,0.72)');
      fade.addColorStop(0.55, 'rgba(2,4,10,0.22)');
      fade.addColorStop(1, 'rgba(2,4,10,0)');
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, width, height);

      if (!staticMode) animationId = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: (event.clientX - rect.left) / rect.width - 0.5,
        y: (event.clientY - rect.top) / rect.height - 0.5,
      };
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    canvas.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const firstResult = heroSearchResults[0];
    if (firstResult) {
      navigateToTool(firstResult.id);
      return;
    }
    navigateToPage('tools');
  };

  const handleResultClick = (toolId: string) => {
    navigateToTool(toolId);
    setQuery('');
    setSearchOpen(false);
  };

  return (
    <section className="luxe-hero relative isolate min-h-[760px] overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      <div className="luxe-hero-vignette absolute inset-0 pointer-events-none" />
      <div className="relative z-10 mx-auto flex min-h-[760px] max-w-7xl flex-col justify-center px-4 py-24 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-sky-100 backdrop-blur-xl">
              <Sparkles className="h-4 w-4 text-[#00d6ff]" />
              {t('toolsCount')} - instant, private, browser-ready
            </div>
            <h1 className="mt-7 max-w-4xl text-5xl font-black leading-[0.98] text-white sm:text-6xl lg:text-7xl">
              Universal Tools Hub
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-200 sm:text-lg">
              {t('description')}
            </p>

            <form onSubmit={handleSearchSubmit} className="luxe-search-shell relative mt-8 max-w-2xl">
              <div className="flex min-h-[58px] items-center gap-3 border border-white/14 bg-white/[0.08] px-4 py-2 text-white shadow-2xl backdrop-blur-2xl">
                <Search className="h-5 w-5 flex-shrink-0 text-[#00d6ff]" />
                <input
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  onFocus={() => setSearchOpen(true)}
                  onBlur={() => window.setTimeout(() => setSearchOpen(false), 130)}
                  placeholder="Search calculators, converters, AI tools..."
                  className="min-w-0 flex-1 bg-transparent text-base font-semibold text-white outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  className="inline-flex flex-shrink-0 items-center gap-2 bg-white px-4 py-2 text-sm font-black text-slate-950 transition hover:bg-[#00d6ff]"
                >
                  Open <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              {searchOpen && (
                <div className="luxe-search-results absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden border border-white/12 bg-[#071018]/95 text-white shadow-2xl backdrop-blur-2xl">
                  <div className="border-b border-white/10 px-4 py-2 text-xs font-bold uppercase text-slate-400">
                    {query.trim() ? 'Matching tools' : 'Popular tools'}
                  </div>
                  {heroSearchResults.length > 0 ? (
                    heroSearchResults.map(tool => (
                      <button
                        key={tool.id}
                        type="button"
                        onMouseDown={event => event.preventDefault()}
                        onClick={() => handleResultClick(tool.id)}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-white/[0.08]"
                      >
                        <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center bg-white/[0.08] text-xl">
                          {tool.icon}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-white">{tool.name}</span>
                          <span className="block truncate text-xs text-slate-400">{tool.description}</span>
                        </span>
                        <ChevronRight className="h-4 w-4 text-slate-500" />
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-5 text-sm text-slate-300">No exact match yet. Open the full catalog to browse everything.</div>
                  )}
                </div>
              )}
            </form>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => navigateToPage('tools')}
                className="inline-flex items-center justify-center gap-2 border border-[#00d6ff] bg-[#00d6ff] px-6 py-4 text-sm font-black text-black transition hover:bg-white"
              >
                {t('exploreAll')} <ArrowRight className="h-5 w-5" />
              </button>
              <button
                onClick={() => navigateToPage('trending')}
                className="inline-flex items-center justify-center gap-2 border border-white/18 bg-white/[0.07] px-6 py-4 text-sm font-bold text-white backdrop-blur-xl transition hover:border-[#ff7a59]/70 hover:text-[#ffb7aa]"
              >
                <Zap className="h-5 w-5" /> {t('trending')}
              </button>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {quickCategories.map(category => (
                <button
                  key={category.id}
                  onClick={() => navigateToCategory(category.id)}
                  className="border border-white/12 bg-black/20 px-3 py-2 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-[#00d6ff] hover:text-white"
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          <div className="luxe-product-copy hidden lg:block">
            <div className="luxe-command-panel border border-white/12 bg-white/[0.055] p-4 text-white shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Gauge className="h-4 w-4 text-[#00d6ff]" />
                  Live tool cockpit
                </div>
                <span className="h-2 w-2 bg-[#00d6ff]" />
              </div>
              <div className="mt-4 grid gap-3">
                {[
                  ['01', 'Choose a tool', 'Search or browse every category from one command surface.'],
                  ['02', 'Run locally', 'Most tools calculate directly in the browser for fast private results.'],
                  ['03', 'Export cleanly', 'Copy, download, share, or keep moving to related tools.'],
                ].map(([number, title, detail]) => (
                  <div key={number} className="luxe-console-row flex items-start gap-3 border border-white/8 bg-black/25 p-3">
                    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center bg-white/10 text-xs font-black text-[#00d6ff]">
                      {number}
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-white">{title}</span>
                      <span className="mt-1 block text-xs leading-5 text-slate-400">{detail}</span>
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 border border-emerald-300/25 bg-emerald-300/10 p-3 text-sm text-emerald-100">
                <ShieldCheck className="h-4 w-4" />
                No visual upgrade changes your existing tool logic.
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map(({ label, value, icon }) => (
            <div key={label} className="luxe-stat border border-white/12 bg-white/[0.055] p-4 text-white backdrop-blur-xl">
              <div className="text-xl">{icon}</div>
              <div className="mt-2 text-2xl font-black">{value}</div>
              <div className="text-xs text-slate-300">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

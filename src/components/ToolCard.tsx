import { ArrowUpRight, CheckCircle2, Heart, Sparkles, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { usePublicData } from '../context/PublicDataContext';
import type { Tool } from '../data/tools';
import { toolUrl } from '../seo/seoUtils';
import { getToolStatus } from '../utils/toolPlatform';

interface ToolCardProps {
  tool: Tool;
  compact?: boolean;
}

export default function ToolCard({ tool, compact = false }: ToolCardProps) {
  const { darkMode, favorites, toggleFavorite, navigateToTool } = useApp();
  const { publicCategories } = usePublicData();

  const isFav = favorites.includes(tool.id);
  const status = getToolStatus(tool);
  const category = publicCategories.find(item => item.id === tool.category || item.slug === tool.categorySlug || item.id === tool.categorySlug);
  const statusLabel = status === 'api-ready' ? 'API-ready' : status === 'local-working' ? 'Local' : 'Ready';

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    navigateToTool(tool.id);
  };

  const handleFav = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(tool.id);
  };

  return (
    <a
      href={toolUrl(tool)}
      onClick={handleClick}
      className={`tool-card card-3d tilt-touch group relative flex h-full w-full flex-col overflow-hidden rounded-3xl border text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl active:scale-[0.98] ${
        compact ? 'min-h-[124px] p-3' : 'min-h-[182px] p-4'
      } ${
        darkMode
          ? 'bg-slate-950/70 border-white/10 text-white hover:border-cyan-300/40 hover:shadow-cyan-950/25'
          : 'bg-white/95 border-slate-200/90 text-slate-950 hover:border-cyan-300 hover:shadow-slate-300/60'
      }`}
      aria-label={`Open ${tool.name}`}
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-cyan-400/10 blur-2xl transition-opacity group-hover:opacity-100" />

      <div className="flex items-start justify-between gap-3">
        <div className={`tool-card-icon flex flex-shrink-0 items-center justify-center rounded-lg border ${
          compact ? 'h-10 w-10 text-xl' : 'h-12 w-12 text-2xl'
        } ${
          darkMode
            ? 'border-white/10 bg-white/[0.08] shadow-inner'
            : 'border-slate-200 bg-gradient-to-br from-slate-50 to-white shadow-inner'
        }`}>
          {tool.icon}
        </div>

        <div className="flex min-w-0 items-center gap-1">
          {tool.isNew && (
            <span className="rounded-md bg-emerald-500 px-1.5 py-0.5 text-[10px] font-black text-white">NEW</span>
          )}
          {tool.isTrending && (
            <span className="inline-flex items-center gap-0.5 rounded-md bg-orange-500 px-1.5 py-0.5 text-[10px] font-black text-white">
              <Zap className="h-2.5 w-2.5" /> HOT
            </span>
          )}
          <button
            type="button"
            onClick={handleFav}
            className={`rounded-md p-1 transition ${
              isFav
                ? 'text-red-500'
                : darkMode
                ? 'text-slate-500 hover:text-red-300'
                : 'text-slate-300 hover:text-red-500'
            }`}
            aria-label={isFav ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
          >
            <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <div className="mt-4 min-w-0 flex-1">
        {!compact && category && (
          <div className={`mb-1 truncate text-[10px] font-black uppercase tracking-[0.16em] ${darkMode ? 'text-cyan-300' : 'text-blue-600'}`}>
            {category.name}
          </div>
        )}
        <div className={`truncate font-bold ${compact ? 'text-sm' : 'text-[15px]'}`}>{tool.name}</div>
        {!compact && (
          <p className={`mt-1 line-clamp-2 text-xs leading-5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {tool.description}
          </p>
        )}
      </div>

      {!compact && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap gap-1.5">
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wide ${
              status === 'api-ready'
                ? darkMode ? 'bg-amber-400/10 text-amber-300' : 'bg-amber-50 text-amber-700'
                : darkMode ? 'bg-emerald-400/10 text-emerald-300' : 'bg-emerald-50 text-emerald-700'
            }`}>
              {status === 'api-ready' ? <Sparkles className="h-3 w-3" /> : <CheckCircle2 className="h-3 w-3" />}
              {statusLabel}
            </span>
            <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${darkMode ? 'bg-white/[0.06] text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
              {tool.estimatedTime || 'Instant'}
            </span>
          </div>
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      )}
    </a>
  );
}

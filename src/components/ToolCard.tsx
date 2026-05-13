import { Heart, Zap, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Tool } from '../data/tools';

interface ToolCardProps {
  tool: Tool;
  compact?: boolean;
}

export default function ToolCard({ tool, compact = false }: ToolCardProps) {
  const { darkMode, favorites, toggleFavorite, setActivePage, setActiveToolId } = useApp();

  const isFav = favorites.includes(tool.id);

  const handleClick = () => {
    setActiveToolId(tool.id);
    setActivePage('tool');
  };

  const handleFav = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(tool.id);
  };

  return (
    <button
      onClick={handleClick}
      className={`group relative w-full text-left rounded-2xl border transition-all duration-300 hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] ${compact ? 'p-3' : 'p-4'} ${
        darkMode
          ? 'bg-gray-800/60 border-gray-700/50 hover:bg-gray-800 hover:border-purple-500/40 text-white'
          : 'bg-white border-gray-200/80 hover:border-purple-300 hover:bg-purple-50/30 text-gray-900'
      } shadow-sm`}
    >
      {/* Badges */}
      <div className="absolute top-2 right-2 flex gap-1">
        {tool.isNew && (
          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-gradient-to-r from-green-400 to-emerald-500 text-white">NEW</span>
        )}
        {tool.isTrending && (
          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-gradient-to-r from-orange-400 to-red-500 text-white flex items-center gap-0.5">
            <Zap className="w-2 h-2" />HOT
          </span>
        )}
      </div>

      {/* Favorite */}
      <button
        onClick={handleFav}
        className={`absolute bottom-2 right-2 p-1 rounded-lg opacity-0 group-hover:opacity-100 transition-all ${
          isFav ? 'opacity-100 text-red-500' : darkMode ? 'text-gray-500 hover:text-red-400' : 'text-gray-300 hover:text-red-400'
        }`}
      >
        <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
      </button>

      <div className={`flex items-start gap-3 ${compact ? '' : ''}`}>
        <div className={`flex-shrink-0 ${compact ? 'text-2xl' : 'text-3xl'} leading-none`}>
          {tool.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className={`font-semibold truncate ${compact ? 'text-sm' : 'text-sm'}`}>{tool.name}</div>
          {!compact && (
            <p className={`text-xs mt-0.5 line-clamp-2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {tool.description}
            </p>
          )}
        </div>
      </div>

      {/* Hover gradient overlay */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </button>
  );
}

import { Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function SuggestedPromptChips({
  suggestions,
  onSelect,
  limit = 8,
}: {
  suggestions: string[];
  onSelect: (prompt: string) => void;
  limit?: number;
}) {
  const { darkMode } = useApp();
  return (
    <div className="flex flex-wrap gap-2">
      {suggestions.slice(0, limit).map(prompt => (
        <button
          key={prompt}
          type="button"
          onClick={() => onSelect(prompt)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition hover:-translate-y-0.5 ${
            darkMode ? 'border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/10' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="h-3 w-3 text-cyan-400" />
          {prompt}
        </button>
      ))}
    </div>
  );
}

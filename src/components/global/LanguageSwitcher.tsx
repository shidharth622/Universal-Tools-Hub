import { Languages } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { globalLanguages } from '../../data/languages';

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { darkMode, language, setLanguage } = useApp();
  return (
    <label className="block">
      <span className="sr-only">Language</span>
      <div className="relative">
        <Languages className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`} />
        <select
          value={language}
          onChange={event => setLanguage(event.target.value)}
          className={`${compact ? 'w-36' : 'w-full'} rounded-lg border py-2 pl-9 pr-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-cyan-400 ${darkMode ? 'border-white/10 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
        >
          {globalLanguages.filter(item => item.enabled).map(item => (
            <option key={item.code} value={item.code}>{item.nativeName} / {item.englishName}</option>
          ))}
        </select>
      </div>
    </label>
  );
}

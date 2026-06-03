import { useState } from 'react';
import { Globe2, Settings } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getLanguageByCode } from '../../data/languages';
import LocaleSettingsModal from './LocaleSettingsModal';

export default function GlobalLocaleSwitcher({ compact = false }: { compact?: boolean }) {
  const app = useApp();
  const { darkMode } = app;
  const [open, setOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(!app.localeSetupComplete);
  const language = getLanguageByCode(app.language);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition ${darkMode ? 'border-white/10 bg-white/[0.06] text-white hover:bg-white/10' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
        aria-label="Open language, region, and currency settings"
      >
        <Globe2 className="h-4 w-4 text-cyan-500" />
        {!compact && <span>{language.englishName} / {app.currency}</span>}
        {compact && <span>{app.currency}</span>}
        <Settings className="h-3.5 w-3.5 opacity-70" />
      </button>
      <LocaleSettingsModal open={open} onClose={() => setOpen(false)} />
      <LocaleSettingsModal open={setupOpen} onClose={() => setSetupOpen(false)} firstVisit />
    </>
  );
}

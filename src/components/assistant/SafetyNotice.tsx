import { ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { assistantSafetyWarning, assistantText } from '../../utils/assistant/languageDetector';

export default function SafetyNotice({ compact = false }: { compact?: boolean }) {
  const app = useApp();
  const { darkMode } = app;
  return (
    <div className={`rounded-lg border ${compact ? 'p-3 text-xs' : 'p-4 text-sm'} ${darkMode ? 'border-amber-400/30 bg-amber-400/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
      <div className="flex gap-2">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          {assistantSafetyWarning(app.aiAssistantLanguage || app.language)} {assistantText('assistant.savedBrowserOnly', app.aiAssistantLanguage || app.language)}
        </p>
      </div>
    </div>
  );
}

import { Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { assistantText } from '../../utils/assistant/languageDetector';

export default function VoiceOutputToggle({
  enabled,
  onChange,
  speaking,
  onStop,
  onReplay,
  canReplay,
}: {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  speaking: boolean;
  onStop: () => void;
  onReplay: () => void;
  canReplay: boolean;
}) {
  const app = useApp();
  const { darkMode } = app;
  const language = app.aiAssistantLanguage || app.language;
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onChange(!enabled)}
        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
          enabled
            ? 'border-cyan-300 bg-cyan-500 text-white'
            : darkMode
              ? 'border-white/10 bg-white/[0.06] text-slate-200'
              : 'border-slate-200 bg-white text-slate-700'
        }`}
        aria-pressed={enabled}
      >
        {enabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
        {assistantText('assistant.voice', language)}
      </button>
      {speaking ? (
        <button type="button" onClick={onStop} className={`rounded-lg px-3 py-2 text-xs font-semibold ${darkMode ? 'bg-red-500/20 text-red-200' : 'bg-red-50 text-red-600'}`}>
          {assistantText('assistant.stopSpeaking', language)}
        </button>
      ) : (
        <button type="button" onClick={onReplay} disabled={!canReplay} className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-40 ${darkMode ? 'bg-white/[0.06] text-slate-200' : 'bg-slate-100 text-slate-700'}`}>
          {assistantText('assistant.replay', language)}
        </button>
      )}
    </div>
  );
}

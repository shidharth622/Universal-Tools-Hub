import { Mic, MicOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { assistantText } from '../../utils/assistant/languageDetector';

export default function VoiceInputButton({
  supported,
  listening,
  onStart,
  onStop,
  disabled,
}: {
  supported: boolean;
  listening: boolean;
  onStart: () => void;
  onStop: () => void;
  disabled?: boolean;
}) {
  const app = useApp();
  const { darkMode } = app;
  const language = app.aiAssistantLanguage || app.language;
  return (
    <button
      type="button"
      onClick={listening ? onStop : onStart}
      disabled={disabled}
      title={supported ? (listening ? assistantText('assistant.stopSpeaking', language) : assistantText('assistant.voiceInput', language)) : assistantText('assistant.voiceUnsupported', language)}
      aria-label={supported ? (listening ? assistantText('assistant.stopSpeaking', language) : assistantText('assistant.voiceInput', language)) : assistantText('assistant.voiceUnsupported', language)}
      className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition disabled:cursor-not-allowed disabled:opacity-50 ${
        listening
          ? 'border-cyan-300 bg-cyan-500 text-white shadow-lg shadow-cyan-500/30'
          : darkMode
            ? 'border-white/10 bg-white/[0.06] text-slate-200 hover:bg-white/10'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
      }`}
    >
      {listening && <span className="absolute inset-0 rounded-lg border border-cyan-200 animate-ping" />}
      {supported ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
    </button>
  );
}

import { Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { useAIAssistant } from '../../hooks/useAIAssistant';
import VoiceInputButton from './VoiceInputButton';

type AssistantHook = ReturnType<typeof useAIAssistant>;

export default function AssistantInputBox({ assistant }: { assistant: AssistantHook }) {
  const { darkMode } = useApp();
  return (
    <div className={`border-t p-3 ${darkMode ? 'border-white/10 bg-slate-950/80' : 'border-slate-200 bg-white'}`}>
      {(assistant.speech.error || assistant.tts.error) && (
        <div className={`mb-2 rounded-md px-3 py-2 text-xs ${darkMode ? 'bg-amber-400/10 text-amber-100' : 'bg-amber-50 text-amber-800'}`}>
          {assistant.speech.error || assistant.tts.error}
        </div>
      )}
      {assistant.speech.listening && (
        <div className={`mb-2 rounded-md px-3 py-2 text-xs ${darkMode ? 'bg-cyan-400/10 text-cyan-100' : 'bg-cyan-50 text-cyan-800'}`}>
          {assistant.translate('assistant.listening')} {assistant.speech.interimTranscript || assistant.speech.transcript}
        </div>
      )}
      <div className="flex items-end gap-2">
        <VoiceInputButton
          supported={assistant.speech.supported && assistant.adminConfig.voiceModeEnabled}
          listening={assistant.speech.listening}
          onStart={assistant.speech.startListening}
          onStop={assistant.speech.stopListening}
          disabled={assistant.loading || !assistant.adminConfig.voiceModeEnabled}
        />
        <textarea
          value={assistant.input}
          onChange={event => assistant.setInput(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              void assistant.sendMessage();
            }
          }}
          rows={2}
          placeholder={assistant.translate('assistant.placeholder')}
          className={`min-h-[44px] flex-1 resize-none rounded-lg border px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-cyan-400 ${
            darkMode ? 'border-white/10 bg-white/[0.06] text-white placeholder:text-slate-500' : 'border-slate-200 bg-slate-50 text-slate-950 placeholder:text-slate-400'
          }`}
        />
        <button
          type="button"
          onClick={() => void assistant.sendMessage()}
          disabled={assistant.loading || !assistant.input.trim()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-cyan-600 text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-45"
          aria-label={assistant.translate('assistant.send')}
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { useAIAssistant } from '../../hooks/useAIAssistant';
import AssistantSwitcher from './AssistantSwitcher';
import VoiceOutputToggle from './VoiceOutputToggle';

type AssistantHook = ReturnType<typeof useAIAssistant>;

export default function AssistantSettingsModal({ assistant }: { assistant: AssistantHook }) {
  const { darkMode } = useApp();
  if (!assistant.settingsOpen) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4" onClick={() => assistant.setSettingsOpen(false)}>
      <div
        className={`max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border p-5 shadow-2xl ${darkMode ? 'border-white/10 bg-slate-950 text-white' : 'border-slate-200 bg-white text-slate-950'}`}
        onClick={event => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-black">{assistant.translate('assistant.settings')}</h2>
            <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{assistant.translate('assistant.savedBrowserOnly')}</p>
          </div>
          <button type="button" onClick={() => assistant.setSettingsOpen(false)} className={`rounded-lg p-2 ${darkMode ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`} aria-label="Close settings">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold">{assistant.translate('assistant.profile')}</label>
            <AssistantSwitcher profiles={assistant.profiles} selectedId={assistant.preferences.selectedAssistantId} onChange={assistant.switchAssistant} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">{assistant.translate('assistant.voiceReplies')}</div>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{assistant.translate('assistant.voiceRepliesHelp')}</p>
            </div>
            <VoiceOutputToggle
              enabled={assistant.preferences.voiceReplies}
              onChange={enabled => assistant.updatePreferences({ voiceReplies: enabled })}
              speaking={assistant.tts.speaking}
              onStop={assistant.tts.stop}
              onReplay={assistant.tts.replay}
              canReplay={Boolean(assistant.tts.lastText)}
            />
          </div>

          <label className="block">
            <span className="mb-1 block text-sm font-semibold">{assistant.translate('assistant.languagePreference')}</span>
            <select
              value={assistant.preferences.language}
              onChange={event => assistant.updatePreferences({ language: event.target.value })}
              className={`w-full rounded-lg border px-3 py-2 text-sm ${darkMode ? 'border-white/10 bg-white/10 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
            >
              <option value="auto">Auto</option>
              <option value="hinglish">Hinglish</option>
              <option value="hi">Hindi</option>
              <option value="en">English</option>
              <option value="gu">Gujarati</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-semibold">{assistant.translate('assistant.languageMode')}</span>
            <select
              value={assistant.preferences.assistantLanguageMode}
              onChange={event => assistant.updatePreferences({ assistantLanguageMode: event.target.value as 'selected' | 'auto' | 'mixed' })}
              className={`w-full rounded-lg border px-3 py-2 text-sm ${darkMode ? 'border-white/10 bg-white/10 text-white' : 'border-slate-200 bg-white text-slate-900'}`}
            >
              <option value="mixed">Mixed smart mode</option>
              <option value="selected">Follow selected language</option>
              <option value="auto">Follow user message language</option>
            </select>
            <span className={`mt-1 block text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{assistant.translate('assistant.languageModeHelp')}</span>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-semibold">{assistant.translate('assistant.voiceSpeed')}</span>
            <input
              type="range"
              min="0.6"
              max="1.5"
              step="0.1"
              value={assistant.preferences.voiceSpeed}
              onChange={event => assistant.updatePreferences({ voiceSpeed: Number(event.target.value) })}
              className="w-full accent-cyan-500"
            />
            <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{assistant.preferences.voiceSpeed.toFixed(1)}x</span>
          </label>

          <label className="flex items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-semibold">{assistant.translate('assistant.suggestions')}</span>
              <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{assistant.translate('assistant.suggestionsHelp')}</span>
            </span>
            <input type="checkbox" checked={assistant.preferences.suggestionsEnabled} onChange={event => assistant.updatePreferences({ suggestionsEnabled: event.target.checked })} className="h-4 w-4 accent-cyan-500" />
          </label>

          <label className="flex items-center justify-between gap-3">
            <span>
              <span className="block text-sm font-semibold">{assistant.translate('assistant.saveChat')}</span>
              <span className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>{assistant.translate('assistant.saveChatHelp')}</span>
            </span>
            <input type="checkbox" checked={assistant.preferences.saveChat} onChange={event => assistant.updatePreferences({ saveChat: event.target.checked })} className="h-4 w-4 accent-cyan-500" />
          </label>

          <div className="flex flex-wrap gap-2 border-t pt-4 border-current/10">
            <button type="button" onClick={assistant.clearChat} className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white">{assistant.translate('assistant.clearChat')}</button>
            <button type="button" onClick={assistant.clearAssistantMemory} className={`rounded-lg border px-4 py-2 text-sm font-semibold ${darkMode ? 'border-red-400/40 text-red-200' : 'border-red-200 text-red-600'}`}>{assistant.translate('assistant.clearMemory')}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

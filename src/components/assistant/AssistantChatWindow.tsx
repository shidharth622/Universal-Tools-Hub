import { Bot, Eraser, Maximize2, Settings, ShieldCheck, Sparkles } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import type { useAIAssistant } from '../../hooks/useAIAssistant';
import AssistantInputBox from './AssistantInputBox';
import AssistantMessageBubble from './AssistantMessageBubble';
import AssistantSettingsModal from './AssistantSettingsModal';
import AssistantSwitcher from './AssistantSwitcher';
import AssistantTypingIndicator from './AssistantTypingIndicator';
import SuggestedPromptChips from './SuggestedPromptChips';
import VoiceOutputToggle from './VoiceOutputToggle';
import BrandLogo from '../brand/BrandLogo';

type AssistantHook = ReturnType<typeof useAIAssistant>;

export default function AssistantChatWindow({
  assistant,
  mode = 'widget',
  onExpand,
}: {
  assistant: AssistantHook;
  mode?: 'widget' | 'page';
  onExpand?: () => void;
}) {
  const { darkMode, navigateToPage } = useApp();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [assistant.messages.length, assistant.loading]);

  return (
    <div className={`flex h-full min-h-0 flex-col overflow-hidden rounded-lg border shadow-2xl ${
      darkMode ? 'border-white/10 bg-slate-950/95 text-white shadow-cyan-950/30' : 'border-slate-200 bg-slate-50 text-slate-950 shadow-slate-300/40'
    }`}>
      <div className={`border-b p-3 ${darkMode ? 'border-white/10 bg-white/[0.04]' : 'border-slate-200 bg-white'}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative shrink-0">
              <BrandLogo
                variant={assistant.selectedAssistant.id === 'krishna' ? 'assistant-krishna' : 'assistant-kartik'}
                theme="auto"
                size="md"
                showText={false}
              />
              <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-sm font-black">{assistant.selectedAssistant.name}</h3>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-500">{assistant.translate('assistant.ready')}</span>
              </div>
              <p className={`truncate text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {assistant.backendConfigured ? assistant.translate('assistant.backendMode') : assistant.translate('assistant.localMode')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {mode === 'widget' && (
              <button type="button" onClick={() => navigateToPage('ai-assistant')} className={`rounded-lg p-2 ${darkMode ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`} aria-label={assistant.translate('assistant.openTool')}>
                <Maximize2 className="h-4 w-4" />
              </button>
            )}
            {mode === 'page' && onExpand && (
              <button type="button" onClick={onExpand} className={`rounded-lg p-2 ${darkMode ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`} aria-label={assistant.translate('assistant.openTool')}>
                <Maximize2 className="h-4 w-4" />
              </button>
            )}
            <button type="button" onClick={() => assistant.setSettingsOpen(true)} className={`rounded-lg p-2 ${darkMode ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`} aria-label={assistant.translate('assistant.settings')}>
              <Settings className="h-4 w-4" />
            </button>
            <button type="button" onClick={assistant.clearChat} className={`rounded-lg p-2 ${darkMode ? 'hover:bg-white/10' : 'hover:bg-slate-100'}`} aria-label={assistant.translate('assistant.clearChat')}>
              <Eraser className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <AssistantSwitcher profiles={assistant.profiles} selectedId={assistant.preferences.selectedAssistantId} onChange={assistant.switchAssistant} compact />
          <VoiceOutputToggle
            enabled={assistant.preferences.voiceReplies}
            onChange={enabled => assistant.updatePreferences({ voiceReplies: enabled })}
            speaking={assistant.tts.speaking}
            onStop={assistant.tts.stop}
            onReplay={assistant.tts.replay}
            canReplay={Boolean(assistant.tts.lastText)}
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="space-y-3">
          {!assistant.backendConfigured && (
            <div className={`rounded-lg border p-3 text-xs ${darkMode ? 'border-cyan-400/20 bg-cyan-400/10 text-cyan-100' : 'border-cyan-200 bg-cyan-50 text-cyan-900'}`}>
              <div className="flex gap-2">
                <Bot className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{assistant.translate('assistant.backendMissing')}</p>
              </div>
            </div>
          )}
          <div className={`rounded-lg border p-3 text-xs ${darkMode ? 'border-white/10 bg-white/[0.04] text-slate-300' : 'border-slate-200 bg-white text-slate-600'}`}>
            <div className="flex gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              <p>{assistant.translate('assistant.apiNotice')}</p>
            </div>
          </div>
          {assistant.messages.map(message => (
            <AssistantMessageBubble key={message.id} message={message} onRunAgain={assistant.sendMessage} />
          ))}
          {assistant.loading && <AssistantTypingIndicator />}
          <div ref={bottomRef} />
        </div>
      </div>

      {assistant.preferences.suggestionsEnabled && (
        <div className={`border-t p-3 ${darkMode ? 'border-white/10 bg-slate-950/80' : 'border-slate-200 bg-slate-50'}`}>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-cyan-500">
            <Sparkles className="h-3.5 w-3.5" /> {assistant.translate('assistant.try')}
          </div>
          <SuggestedPromptChips suggestions={assistant.suggestions} onSelect={assistant.sendSuggestion} limit={mode === 'page' ? 14 : 6} />
        </div>
      )}

      <AssistantInputBox assistant={assistant} />
      <AssistantSettingsModal assistant={assistant} />
    </div>
  );
}

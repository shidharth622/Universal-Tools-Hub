import { Bot, CheckCircle2, Lightbulb, ListChecks, MessageCircle, Navigation, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { useAIAssistant } from '../../hooks/useAIAssistant';
import type { SmartAssistantContext, SmartAssistantSuggestion } from './assistantSmartTypes';
import AssistantAIBridge from './AssistantAIBridge';
import AssistantFallbackEngine from './AssistantFallbackEngine';
import AssistantQuickActions from './AssistantQuickActions';
import AssistantToolSuggestionCard from './AssistantToolSuggestionCard';

type AssistantHook = ReturnType<typeof useAIAssistant>;

function PanelSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <section className="assistant-panel-section">
      <h3>
        <Icon className="h-4 w-4" />
        <span>{title}</span>
      </h3>
      {children}
    </section>
  );
}

export default function AssistantSuggestionPanel({
  assistant,
  context,
  suggestion,
  aiLoading,
  aiAvailable,
  aiError,
  onChatOpen,
}: {
  assistant: AssistantHook;
  context: SmartAssistantContext;
  suggestion: SmartAssistantSuggestion;
  aiLoading: boolean;
  aiAvailable: boolean;
  aiError?: string | null;
  onChatOpen: () => void;
}) {
  const contextLabel = context.currentTool
    ? `You are using ${context.currentTool.name}.`
    : context.currentCategory
      ? `You are browsing ${context.currentCategory.name}.`
      : context.searchQuery
        ? `You are searching for "${context.searchQuery}".`
        : 'You are exploring the tools website.';

  return (
    <div className="assistant-suggestion-panel">
      <div className="assistant-suggestion-panel__hero">
        <div>
          <span className="assistant-panel-kicker"><Sparkles className="h-3.5 w-3.5" /> Smart Suggestions</span>
          <h2>{suggestion.message}</h2>
          <p>{contextLabel}</p>
        </div>
        <button type="button" onClick={onChatOpen}>
          <MessageCircle className="h-4 w-4" />
          Chat
        </button>
      </div>

      <AssistantAIBridge
        backendConfigured={assistant.backendConfigured}
        aiAvailable={aiAvailable && suggestion.aiUsed}
        loading={aiLoading}
        error={aiError}
      />

      <AssistantQuickActions context={context} suggestion={suggestion} />

      <PanelSection title="Quick Tips" icon={Lightbulb}>
        <ul className="assistant-tip-list">
          {suggestion.tips.map(tip => (
            <li key={tip}>
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </PanelSection>

      {suggestion.relatedTools.length > 0 && (
        <PanelSection title="Related Tools" icon={Navigation}>
          <div className="assistant-tool-list">
            {suggestion.relatedTools.map(tool => <AssistantToolSuggestionCard key={tool.id} tool={tool} />)}
          </div>
        </PanelSection>
      )}

      <PanelSection title="Next Best Action" icon={ListChecks}>
        <div className="assistant-action-chips">
          {suggestion.nextActions.map(action => <span key={action}>{action}</span>)}
        </div>
      </PanelSection>

      <PanelSection title="Popular Tools" icon={Bot}>
        <div className="assistant-tool-list assistant-tool-list--compact">
          {suggestion.popularTools.slice(0, 3).map(tool => <AssistantToolSuggestionCard key={tool.id} tool={tool} />)}
        </div>
      </PanelSection>

      <div className="assistant-promotion-note">
        <Sparkles className="h-3.5 w-3.5" />
        <span>{suggestion.promotion}</span>
      </div>

      {!suggestion.aiUsed && <AssistantFallbackEngine />}
    </div>
  );
}

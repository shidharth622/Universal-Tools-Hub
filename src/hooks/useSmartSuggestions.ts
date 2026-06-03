import { useMemo } from 'react';
import type { useAIAssistant } from './useAIAssistant';
import type { SmartAssistantSuggestion } from '../components/assistant/assistantSmartTypes';
import { getAssistantReactionCombo } from '../config/assistantReactionCombos';
import { getAssistantReaction } from '../config/getAssistantReaction';
import { useAssistantContext } from './useAssistantContext';
import { useAISuggestions } from './useAISuggestions';
import { useLocalSuggestions } from './useLocalSuggestions';

type AssistantHook = ReturnType<typeof useAIAssistant>;

function hydrateReaction(suggestion: SmartAssistantSuggestion): SmartAssistantSuggestion {
  const combo = getAssistantReactionCombo(suggestion.combo);
  return {
    ...suggestion,
    combo: combo.id,
    expression: suggestion.expression || combo.expression,
    pose: suggestion.pose || combo.pose,
  };
}

export function useSmartSuggestions(assistant: AssistantHook, aiEnabled = true) {
  const context = useAssistantContext();
  const localSuggestion = useLocalSuggestions(context);
  const ai = useAISuggestions({
    assistant,
    context,
    localSuggestion: hydrateReaction(localSuggestion),
    enabled: aiEnabled,
  });
  const activeSuggestion = useMemo(() => hydrateReaction(ai.suggestion || localSuggestion), [ai.suggestion, localSuggestion]);
  const reaction = useMemo(() => getAssistantReaction({
    ...context,
    relatedToolsCount: activeSuggestion.relatedTools.length,
    isAIAvailable: ai.available,
    isMobile: typeof window !== 'undefined' ? window.matchMedia('(max-width: 640px)').matches : false,
    aiSuggestedComboId: activeSuggestion.combo,
    errorState: Boolean(ai.error),
    resultState: ai.loading ? 'loading' : context.noSearchResults ? 'warning' : 'info',
  }), [activeSuggestion.combo, activeSuggestion.relatedTools.length, ai.available, ai.error, ai.loading, context]);

  return {
    context,
    localSuggestion: hydrateReaction(localSuggestion),
    ai,
    suggestion: activeSuggestion,
    reaction,
  };
}

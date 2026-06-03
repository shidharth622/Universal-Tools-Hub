import { useEffect, useMemo, useState } from 'react';
import { assistantAIConfig } from '../config/assistantAIConfig';
import { assistantConfig } from '../config/assistantConfig';
import { assistantSuggestionSystemPrompt } from '../config/assistantPromptRules';
import { isAssistantPoseId } from '../config/assistantBodyLanguage';
import { isAssistantExpressionId } from '../config/assistantExpressions';
import { isAssistantReactionComboId } from '../config/assistantReactionCombos';
import type { Tool } from '../data/tools';
import type { useAIAssistant } from './useAIAssistant';
import { postAssistantChat } from '../utils/assistant/assistantApiClient';
import type { RawAISuggestion, SmartAssistantContext, SmartAssistantSuggestion } from '../components/assistant/assistantSmartTypes';

type AssistantHook = ReturnType<typeof useAIAssistant>;

function withTimeout<T>(promise: Promise<T>, timeoutMs: number) {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error('AI suggestion timeout')), timeoutMs)),
  ]);
}

function parseJsonFromText(text: string): RawAISuggestion | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed) as RawAISuggestion;
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) return null;
    try {
      return JSON.parse(trimmed.slice(start, end + 1)) as RawAISuggestion;
    } catch {
      return null;
    }
  }
}

function stringArray(value: unknown, max: number) {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string').map(item => item.trim()).filter(Boolean).slice(0, max);
}

function validateRelatedTools(ids: unknown, max: number, catalogTools: Tool[]): Tool[] {
  const requested = stringArray(ids, max + 5);
  return requested
    .map(id => catalogTools.find(tool => tool.id === id || tool.slug === id))
    .filter(Boolean)
    .filter((tool, index, list) => index === list.findIndex(item => item?.id === tool?.id))
    .slice(0, max) as Tool[];
}

function normalizeAISuggestion(raw: RawAISuggestion, local: SmartAssistantSuggestion, catalogTools: Tool[]): SmartAssistantSuggestion {
  const relatedTools = validateRelatedTools(raw.relatedTools, assistantConfig.maxSuggestions, catalogTools);
  return {
    source: 'ai',
    aiUsed: true,
    message: typeof raw.message === 'string' && raw.message.trim() ? raw.message.trim() : local.message,
    tips: stringArray(raw.tips, assistantConfig.maxTips).length ? stringArray(raw.tips, assistantConfig.maxTips) : local.tips,
    relatedTools: relatedTools.length ? relatedTools : local.relatedTools,
    popularTools: local.popularTools,
    nextActions: stringArray(raw.nextActions, 4).length ? stringArray(raw.nextActions, 4) : local.nextActions,
    promotion: typeof raw.promotion === 'string' && raw.promotion.trim() ? raw.promotion.trim() : local.promotion,
    expression: isAssistantExpressionId(raw.expression) ? raw.expression : local.expression,
    pose: isAssistantPoseId(raw.pose) ? raw.pose : local.pose,
    combo: isAssistantReactionComboId(raw.reactionCombo) ? raw.reactionCombo : local.combo,
    status: 'ready',
  };
}

export function useAISuggestions({
  assistant,
  context,
  localSuggestion,
  enabled,
}: {
  assistant: AssistantHook;
  context: SmartAssistantContext;
  localSuggestion: SmartAssistantSuggestion;
  enabled: boolean;
}) {
  const [suggestion, setSuggestion] = useState<SmartAssistantSuggestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const catalogTools = useMemo(() => {
    const combined = [
      context.currentTool,
      ...context.currentCategoryTools,
      ...context.searchResults,
      ...context.popularTools,
      ...context.favoriteTools,
      ...context.recentTools,
      ...localSuggestion.relatedTools,
      ...localSuggestion.popularTools,
    ].filter(Boolean) as Tool[];
    return combined.filter((tool, index, list) => index === list.findIndex(item => item.id === tool.id)).slice(0, 160);
  }, [
    context.currentCategoryTools,
    context.currentTool,
    context.favoriteTools,
    context.popularTools,
    context.recentTools,
    context.searchResults,
    localSuggestion.popularTools,
    localSuggestion.relatedTools,
  ]);

  const safeContext = useMemo(() => ({
    currentPage: context.pageType,
    currentRoute: context.currentRoute,
    currentTool: context.currentTool ? {
      id: context.currentTool.id,
      name: context.currentTool.name,
      category: context.currentTool.categorySlug || context.currentTool.category,
      description: context.currentTool.shortDescription || context.currentTool.description,
    } : null,
    currentCategory: context.currentCategory ? {
      id: context.currentCategory.id,
      name: context.currentCategory.name,
      description: context.currentCategory.description,
    } : null,
    availableTools: catalogTools.map(tool => ({
      id: tool.id,
      name: tool.name,
      category: tool.categorySlug || tool.category,
      description: tool.shortDescription || tool.description,
    })),
    relatedTools: localSuggestion.relatedTools.map(tool => ({ id: tool.id, name: tool.name, category: tool.category })),
    searchQuery: context.searchQuery,
    resultState: context.noSearchResults ? 'no-results' : context.searchResults.length ? 'has-results' : 'idle',
    errorState: null,
  }), [catalogTools, context, localSuggestion.relatedTools]);

  useEffect(() => {
    let cancelled = false;
    setSuggestion(null);
    setError(null);

    if (!enabled || !assistantConfig.useAI || !assistantAIConfig.enabled || !assistant.backendConfigured) {
      return;
    }

    setLoading(true);
    const message = `${assistantSuggestionSystemPrompt}\n\nReturn JSON with message, tips, relatedTools, nextActions, expression, pose, reactionCombo, and promotion.\n\nContext:\n${JSON.stringify(safeContext)}`;
    withTimeout(postAssistantChat({
      message,
      assistant: assistant.selectedAssistant,
      selectedAssistant: assistant.selectedAssistant,
      history: [],
      chatHistory: [],
      userPreferences: assistant.userPreferences,
      pageContext: safeContext,
    }), assistantAIConfig.timeoutMs)
      .then(data => {
        if (cancelled) return;
        const parsed = parseJsonFromText(data.text || '');
        if (!parsed) {
          setError('AI did not return structured suggestions.');
          return;
        }
        setSuggestion(normalizeAISuggestion(parsed, localSuggestion, catalogTools));
      })
      .catch(errorValue => {
        if (!cancelled) setError(errorValue instanceof Error ? errorValue.message : 'AI suggestion failed.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [assistant, catalogTools, enabled, localSuggestion, safeContext]);

  return {
    suggestion,
    loading,
    error,
    available: Boolean(assistantConfig.useAI && assistantAIConfig.enabled && assistant.backendConfigured),
  };
}

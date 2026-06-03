/**
 * Assistant Reaction Selector
 * Determines the best expression, pose, and combo based on context
 */

import type { SmartAssistantContext } from '../components/assistant/assistantSmartTypes';
import { getAssistantReactionCombo, assistantReactionCombos } from './assistantReactionCombos';
import { getAssistantExpression } from './assistantExpressions';
import { getAssistantPose } from './assistantBodyLanguage';

export interface AssistantReactionContext extends Omit<Partial<SmartAssistantContext>, 'pageType' | 'userRole' | 'currentTool' | 'currentCategory'> {
  pageType?: SmartAssistantContext['pageType'];
  currentTool?: { id: string; name: string; categorySlug?: string; category?: string } | null;
  currentCategory?: { id: string; name: string } | null;
  searchQuery?: string;
  searchResults?: any[];
  noSearchResults?: boolean;
  errorState?: boolean;
  isAIAvailable?: boolean;
  isMobile?: boolean;
  userRole?: SmartAssistantContext['userRole'] | 'premium';
  actionType?: string;
  resultState?: 'success' | 'error' | 'warning' | 'info' | 'loading';
  searchFocused?: boolean;
  relatedToolsCount?: number;
  aiSuggestedComboId?: string;
  forceComboId?: string;
}

export interface AssistantReaction {
  expression: ReturnType<typeof getAssistantExpression>;
  pose: ReturnType<typeof getAssistantPose>;
  combo: ReturnType<typeof getAssistantReactionCombo>;
  message: string;
  priority: 'low' | 'medium' | 'high';
}

function isValidComboId(id: string) {
  return assistantReactionCombos.some(combo => combo.id === id);
}

function getReactionMessage(combo: ReturnType<typeof getAssistantReactionCombo>, context: AssistantReactionContext): string {
  const id = combo.id;
  if (id === 'homepage-welcome') return 'Welcome. I can guide you from the homepage.';
  if (id === 'first-visit-greeting') return 'Welcome. I am ready to help you find the right tool.';
  if (id === 'search-result-found') {
    return context.searchQuery
      ? `Found ${context.searchResults?.length || 'matching'} tools for "${context.searchQuery}".`
      : 'Search results are ready.';
  }
  if (id === 'search-no-result') return 'No exact match yet. Try a different keyword or browse categories.';
  if (id === 'search-focus') return 'Search is active. I am narrowing the right tools for you.';
  if (id === 'tool-opened') {
    return context.currentTool?.name
      ? `You opened ${context.currentTool.name}. I can suggest related tools next.`
      : 'This tool is open. I can suggest related tools next.';
  }
  if (id === 'related-tools') {
    return context.currentTool?.name
      ? `Related tools for ${context.currentTool.name} are ready.`
      : 'Related tools are ready.';
  }
  if (id === 'tool-success') return 'Great. The tool completed successfully.';
  if (id === 'tool-error') return 'Something went wrong. I will help you recover safely.';
  if (id === 'category-selected') {
    return context.currentCategory?.name
      ? `Exploring ${context.currentCategory.name}.`
      : 'Category tools are ready.';
  }
  if (id === 'dashboard-page') return 'Your dashboard is ready with saved and recent tools.';
  if (id === 'admin-page') return 'Admin tools and settings are ready.';
  if (id === 'pricing-page') return 'Pricing and plan details are ready.';
  if (id === 'faq-page') return 'Questions? I can help explain the workflow.';
  if (id === 'error-recovery') return 'I hit a problem. Let us recover with a safer option.';
  if (id === 'ai-unavailable') return 'AI is unavailable, so I am using a local fallback.';
  if (id === 'local-fallback-used') return 'Local fallback is active and using site context.';
  if (id === 'mobile-open') return 'Mobile mode is active and compact.';
  if (id === 'explore-all-tools') return 'Explore the full catalog of tools.';
  if (id === 'ai-thinking') return 'I am thinking through the best suggestion.';
  if (id === 'validation-error') return 'There is a validation issue to resolve first.';
  return combo.message || "I'm here to help. What would you like to do?";
}

export function getAssistantReaction(context: AssistantReactionContext): AssistantReaction {
  let comboId = 'idle-assistant';

  if (context.forceComboId && isValidComboId(context.forceComboId)) {
    comboId = context.forceComboId;
  } else {
    if (context.errorState || context.resultState === 'error') {
      comboId = context.currentTool ? 'tool-error' : 'error-recovery';
    } else if (context.resultState === 'warning') {
      comboId = 'validation-error';
    } else if (context.resultState === 'loading') {
      comboId = 'ai-thinking';
    } else if (context.noSearchResults) {
      comboId = 'search-no-result';
    } else if (context.searchFocused || (context.pageType === 'search' && context.searchQuery)) {
      comboId = context.searchResults && context.searchResults.length > 0 ? 'search-result-found' : 'search-focus';
    } else if (context.actionType === 'success' || context.resultState === 'success') {
      comboId = context.currentTool ? 'tool-success' : 'search-result-found';
    } else if (context.actionType === 'error') {
      comboId = context.currentTool ? 'tool-error' : 'error-recovery';
    } else if (context.pageType === 'tool-detail' && context.currentTool) {
      comboId = context.relatedToolsCount && context.relatedToolsCount > 0 ? 'related-tools' : 'tool-opened';
    } else if (context.pageType === 'tool-listing') {
      comboId = context.searchQuery ? 'search-focus' : 'explore-all-tools';
    } else if (context.pageType === 'category' && context.currentCategory) {
      comboId = 'category-selected';
    } else if (context.pageType === 'dashboard') {
      comboId = 'dashboard-page';
    } else if (context.pageType === 'admin') {
      comboId = 'admin-page';
    } else if (context.pageType === 'pricing') {
      comboId = 'pricing-page';
    } else if (context.pageType === 'help') {
      comboId = 'faq-page';
    } else if (context.pageType === 'homepage') {
      comboId = 'homepage-welcome';
    }

    if (context.isAIAvailable === false) {
      comboId = comboId === 'ai-thinking' ? 'ai-unavailable' : 'local-fallback-used';
    } else if (context.aiSuggestedComboId && isValidComboId(context.aiSuggestedComboId)) {
      comboId = context.aiSuggestedComboId;
    }

    if (context.isMobile && comboId === 'idle-assistant') {
      comboId = 'mobile-open';
    }
  }

  const combo = getAssistantReactionCombo(isValidComboId(comboId) ? comboId : 'idle-assistant');
  const expression = getAssistantExpression(combo.expressionId || combo.expression);
  const pose = getAssistantPose(combo.poseId || combo.pose);

  return {
    expression,
    pose,
    combo,
    message: getReactionMessage(combo, context),
    priority: combo.priority,
  };
}

/**
 * Get all reactions for a specific context type (for UI iteration)
 */
export function getAllReactionsForContext(contextType: string): AssistantReaction[] {
  const contexts: Record<string, AssistantReactionContext> = {
    search: {
      pageType: 'search',
      searchQuery: 'calculator',
      searchResults: [{ id: '1', name: 'Calculator' }],
    },
    tool: {
      pageType: 'tool-detail',
      currentTool: { id: '1', name: 'PDF Converter' },
    },
    category: {
      pageType: 'category',
      currentCategory: { id: 'pdf', name: 'PDF Tools' },
    },
    homepage: {
      pageType: 'homepage',
    },
    mobile: {
      isMobile: true,
      pageType: 'homepage',
    },
  };

  const context = contexts[contextType];
  return context ? [getAssistantReaction(context)] : [];
}

export default getAssistantReaction;

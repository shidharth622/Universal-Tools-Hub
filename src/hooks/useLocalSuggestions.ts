import { useMemo } from 'react';
import { assistantConfig } from '../config/assistantConfig';
import { assistantPromotionMessages } from '../config/assistantMessages';
import { categorySuggestionTips, toolRelationshipRules } from '../config/toolRelationshipRules';
import type { SmartAssistantContext, SmartAssistantSuggestion } from '../components/assistant/assistantSmartTypes';
import { getExistingRelatedTools } from './useRelatedTools';
import { getAssistantReaction } from '../config/getAssistantReaction';

function trimList(values: string[], max: number) {
  return values.map(value => value.trim()).filter(Boolean).slice(0, max);
}

function getMessage(context: SmartAssistantContext) {
  if (context.currentTool) return `You are using ${context.currentTool.name}.`;
  if (context.currentCategory) return `Explore ${context.currentCategory.name} with smart next steps.`;
  if (context.noSearchResults) return 'No exact match yet. Try a shorter keyword or browse categories.';
  if (context.searchQuery) return `I found ${context.searchResults.length} matching tools for "${context.searchQuery}".`;
  if (context.pageType === 'dashboard') return 'Your recent and saved tools are ready when you need them.';
  if (context.pageType === 'admin') return 'Admin suggestions stay focused on tools, SEO, categories, and settings.';
  return 'Need help? I can suggest the best tool.';
}

function getTips(context: SmartAssistantContext) {
  if (context.currentTool) {
    const rule = toolRelationshipRules[context.currentTool.id];
    const categoryTips = categorySuggestionTips[context.currentTool.categorySlug || context.currentTool.category] || [];
    return trimList([
      ...(rule?.tips || []),
      ...categoryTips,
      'Use related tools to complete the workflow faster.',
      'Review output before copying, downloading, or sharing.',
    ], assistantConfig.maxTips);
  }

  if (context.noSearchResults) {
    return [
      'Try one or two words instead of a long phrase.',
      'Browse categories like AI, PDF, Image, SEO, Banking, or Calculator.',
      'Check spelling or use a related keyword.',
    ];
  }

  if (context.searchQuery) {
    return [
      'Open the closest matching tool first.',
      'Try a category filter if you need a narrower result.',
      'Use related tools after completing the first action.',
    ];
  }

  if (context.currentCategory) {
    return trimList([
      ...(categorySuggestionTips[context.currentCategory.id] || []),
      'Open a popular tool first, then follow related suggestions.',
      'Save tools you use often from the dashboard.',
    ], assistantConfig.maxTips);
  }

  if (context.pageType === 'admin') {
    return [
      'Check top tools and category coverage.',
      'Review SEO pages and metadata health.',
      'Manage assistant settings from the admin panel.',
    ];
  }

  if (context.pageType === 'dashboard') {
    return [
      'Recent tools help you resume work quickly.',
      'Favorites make repeat workflows faster.',
      'Explore related tools from the assistant panel.',
    ];
  }

  return [
    'Search any tool instantly from the header.',
    'Try popular PDF, Image, SEO, Banking, Calculator, and AI tools.',
    'Click a tool card to start, then use related tools to finish the workflow.',
  ];
}

function getNextActions(context: SmartAssistantContext) {
  if (context.currentTool) {
    return trimList([
      ...(toolRelationshipRules[context.currentTool.id]?.nextActions || []),
      'Try related tool',
      'Save this tool',
      'Explore category',
    ], 4);
  }
  if (context.noSearchResults) return ['Try shorter keyword', 'Explore categories', 'Open all tools'];
  if (context.searchQuery) return ['Open best match', 'Refine search', 'Explore category'];
  if (context.currentCategory) return ['Open top tool', 'Search within tools', 'Explore all categories'];
  if (context.pageType === 'dashboard') return ['Open recent tool', 'Review saved tools', 'Explore popular tools'];
  if (context.pageType === 'admin') return ['Review SEO', 'Manage categories', 'Check assistant settings'];
  return ['Search tools', 'Explore categories', 'Try popular tools'];
}

export function buildLocalSmartSuggestion(context: SmartAssistantContext): SmartAssistantSuggestion {
  const relatedTools = context.currentTool
    ? getExistingRelatedTools(context.currentTool, assistantConfig.maxSuggestions)
    : context.searchResults.length
      ? context.searchResults.slice(0, assistantConfig.maxSuggestions)
      : context.currentCategoryTools.slice(0, assistantConfig.maxSuggestions);
  const popularTools = context.popularTools.slice(0, assistantConfig.maxSuggestions);
  const reaction = getAssistantReaction({
    ...context,
    relatedToolsCount: relatedTools.length,
    isAIAvailable: false,
    isMobile: typeof window !== 'undefined' ? window.matchMedia('(max-width: 640px)').matches : false,
  });

  return {
    source: 'local',
    aiUsed: false,
    message: reaction.message || getMessage(context),
    tips: getTips(context),
    relatedTools,
    popularTools,
    nextActions: getNextActions(context),
    promotion: assistantPromotionMessages[Math.abs(reaction.combo.id.length + relatedTools.length) % assistantPromotionMessages.length],
    expression: reaction.expression.id,
    pose: reaction.pose.id,
    combo: reaction.combo.id,
    status: 'fallback',
  };
}

export function useLocalSuggestions(context: SmartAssistantContext) {
  return useMemo(() => buildLocalSmartSuggestion(context), [context]);
}

import { ArrowRight, Bookmark, Grid2X2, Search, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { SmartAssistantContext, SmartAssistantSuggestion } from './assistantSmartTypes';

export default function AssistantQuickActions({
  context,
  suggestion,
}: {
  context: SmartAssistantContext;
  suggestion: SmartAssistantSuggestion;
}) {
  const { navigateToPage, navigateToCategory, navigateToTool, toggleFavorite, favorites } = useApp();
  const currentTool = context.currentTool;
  const favoriteActive = currentTool ? favorites.includes(currentTool.id) : false;

  const actions = [
    {
      label: currentTool ? (favoriteActive ? 'Saved' : 'Save tool') : 'Search tools',
      icon: currentTool ? Bookmark : Search,
      onClick: () => currentTool ? toggleFavorite(currentTool.id) : navigateToPage('search'),
    },
    {
      label: context.currentCategory ? 'Category' : 'All tools',
      icon: Grid2X2,
      onClick: () => context.currentCategory ? navigateToCategory(context.currentCategory.id) : navigateToPage('tools'),
    },
    {
      label: suggestion.nextActions[0] || 'Explore',
      icon: Sparkles,
      onClick: () => {
        if (suggestion.relatedTools[0]) return navigateToTool(suggestion.relatedTools[0].id);
        navigateToPage('tools');
      },
    },
  ];

  return (
    <div className="assistant-quick-actions" aria-label="Assistant quick actions">
      {actions.map((action, index) => {
        const Icon = action.icon;
        return (
          <button key={`${action.label}-${index}`} type="button" onClick={action.onClick}>
            <Icon className="h-3.5 w-3.5" />
            <span>{action.label}</span>
            <ArrowRight className="h-3 w-3 opacity-60" />
          </button>
        );
      })}
    </div>
  );
}

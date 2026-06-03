import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import type { GlobalAssistantSuggestionContext } from '../data/assistantSuggestions';
import { useAssistantContext } from './useAssistantContext';

export function useCurrentToolContext(visibleSection?: string): GlobalAssistantSuggestionContext {
  const app = useApp();
  const { user } = useAuth();
  const assistantContext = useAssistantContext();

  return useMemo(() => ({
    activePage: app.activePage,
    activeToolId: app.activeToolId,
    activeCategoryId: app.activeCategoryId,
    currentRoute: assistantContext.currentRoute,
    currentTool: assistantContext.currentTool,
    currentCategory: assistantContext.currentCategory,
    currentCategoryTools: assistantContext.currentCategoryTools,
    popularTools: assistantContext.popularTools,
    searchQuery: assistantContext.searchQuery,
    searchResults: assistantContext.searchResults,
    favoriteToolIds: app.favorites,
    recentToolIds: app.recentTools,
    premiumActive: app.premiumActive,
    isAuthenticated: Boolean(user),
    visibleSection,
  }), [
    app.activeCategoryId,
    app.activePage,
    app.activeToolId,
    app.favorites,
    app.premiumActive,
    app.recentTools,
    assistantContext.currentRoute,
    assistantContext.currentTool,
    assistantContext.currentCategory,
    assistantContext.currentCategoryTools,
    assistantContext.popularTools,
    assistantContext.searchQuery,
    assistantContext.searchResults,
    user,
    visibleSection,
  ]);
}

export default useCurrentToolContext;

import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  getFeaturedPublicTools,
  getNewPublicTools,
  getTrendingPublicTools,
  usePublicData,
} from '../context/PublicDataContext';
import type { Tool } from '../data/tools';
import { toolMatchesCategory } from '../utils/categoryMatching';
import type { AssistantPageType, SmartAssistantContext } from '../components/assistant/assistantSmartTypes';
import { useDebouncedValue } from './useDebouncedValue';

function getPageType(activePage: string): AssistantPageType {
  if (activePage === 'home') return 'homepage';
  if (activePage === 'tools' || activePage === 'trending' || activePage === 'new') return 'tool-listing';
  if (activePage === 'tool') return 'tool-detail';
  if (activePage === 'category') return 'category';
  if (activePage === 'search') return 'search';
  if (activePage === 'dashboard' || activePage === 'profile' || activePage === 'settings') return 'dashboard';
  if (activePage.startsWith('admin')) return 'admin';
  if (activePage === 'premium') return 'pricing';
  if (activePage === 'help' || activePage === 'contact' || activePage === 'about') return 'help';
  if (activePage === 'error' || activePage === 'notfound' || activePage === 'maintenance') return 'error';
  return 'other';
}

function matchesSearch(tool: Tool, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return false;
  const haystack = [
    tool.name,
    tool.description,
    tool.shortDescription,
    tool.category,
    tool.categorySlug,
    ...(tool.tags || []),
    ...(tool.keywords || []),
  ].filter(Boolean).join(' ').toLowerCase();
  return haystack.includes(needle);
}

export function useAssistantContext(): SmartAssistantContext {
  const app = useApp();
  const { publicTools, publicCategories } = usePublicData();
  const debouncedSearchQuery = useDebouncedValue(app.searchQuery, 180);

  return useMemo(() => {
    const currentTool = app.activeToolId ? publicTools.find(tool => tool.id === app.activeToolId || tool.slug === app.activeToolId) : undefined;
    const categoryId = app.activeCategoryId || currentTool?.categorySlug || currentTool?.category || null;
    const currentCategory = categoryId
      ? publicCategories.find(category => category.id === categoryId || category.slug === categoryId)
      : undefined;
    const currentCategoryTools = categoryId
      ? publicTools.filter(tool => toolMatchesCategory(tool, categoryId, publicCategories)).slice(0, 24)
      : [];
    const searchResults = debouncedSearchQuery
      ? publicTools.filter(tool => matchesSearch(tool, debouncedSearchQuery)).slice(0, 12)
      : [];
    const favoriteTools = app.favorites.map(id => publicTools.find(tool => tool.id === id)).filter(Boolean) as Tool[];
    const recentTools = app.recentTools.map(id => publicTools.find(tool => tool.id === id)).filter(Boolean) as Tool[];
    const popularTools = [
      ...getTrendingPublicTools(publicTools, 6),
      ...getFeaturedPublicTools(publicTools, 6),
      ...getNewPublicTools(publicTools, 6),
    ].filter((tool, index, list) => index === list.findIndex(item => item.id === tool.id)).slice(0, 10);
    const currentRoute = typeof window === 'undefined'
      ? '/'
      : `${window.location.pathname}${window.location.search}${window.location.hash}`;

    return {
      activePage: app.activePage,
      activeToolId: app.activeToolId,
      activeCategoryId: app.activeCategoryId,
      currentRoute,
      pageType: getPageType(app.activePage),
      currentTool,
      currentCategory,
      currentCategoryTools,
      searchQuery: debouncedSearchQuery,
      searchResults,
      noSearchResults: Boolean(debouncedSearchQuery && searchResults.length === 0),
      favoriteTools,
      recentTools,
      popularTools,
      userRole: app.activePage.startsWith('admin') ? 'admin' : 'guest',
    };
  }, [app.activeCategoryId, app.activePage, app.activeToolId, app.favorites, app.recentTools, debouncedSearchQuery, publicCategories, publicTools]);
}

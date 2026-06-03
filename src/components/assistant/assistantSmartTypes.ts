import type { Category, Tool } from '../../data/tools';

export type AssistantPageType =
  | 'homepage'
  | 'tool-listing'
  | 'tool-detail'
  | 'category'
  | 'search'
  | 'dashboard'
  | 'admin'
  | 'pricing'
  | 'help'
  | 'error'
  | 'other';

export interface SmartAssistantContext {
  activePage: string;
  activeToolId: string | null;
  activeCategoryId: string | null;
  currentRoute: string;
  pageType: AssistantPageType;
  currentTool?: Tool;
  currentCategory?: Category;
  currentCategoryTools: Tool[];
  searchQuery: string;
  searchResults: Tool[];
  noSearchResults: boolean;
  favoriteTools: Tool[];
  recentTools: Tool[];
  popularTools: Tool[];
  userRole: 'guest' | 'user' | 'admin';
}

export interface SmartAssistantSuggestion {
  source: 'local' | 'ai';
  aiUsed: boolean;
  message: string;
  tips: string[];
  relatedTools: Tool[];
  popularTools: Tool[];
  nextActions: string[];
  promotion: string;
  expression: string;
  pose: string;
  combo: string;
  status?: 'idle' | 'thinking' | 'ready' | 'fallback' | 'error';
  error?: string;
}

export interface RawAISuggestion {
  message?: unknown;
  tips?: unknown;
  relatedTools?: unknown;
  nextActions?: unknown;
  expression?: unknown;
  pose?: unknown;
  reactionCombo?: unknown;
  promotion?: unknown;
}

import { categories, tools, type Category, type Tool } from './tools';
import { toolRelationshipRules } from '../config/toolRelationshipRules';
import type { RobotSuggestionStrategy } from '../config/robotStates';
import { findCategoryByValue, toolMatchesCategory } from '../utils/categoryMatching';
import {
  getFeaturedTools,
  getNewTools,
  getRelatedToolsByMetadata,
  getToolRoute,
  getTrendingTools,
} from '../utils/toolPlatform';

export type AssistantSuggestionIcon =
  | 'file'
  | 'image'
  | 'search'
  | 'sparkles'
  | 'currency'
  | 'calculator'
  | 'grid'
  | 'premium'
  | 'bot'
  | 'zap';

export type AssistantSuggestionKind = 'tool' | 'category' | 'page' | 'action';

export interface AssistantSuggestionItem {
  id: string;
  title: string;
  description: string;
  route: string;
  icon: AssistantSuggestionIcon;
  kind: AssistantSuggestionKind;
  toolId?: string;
  categoryId?: string;
  badge?: string;
}

export interface GlobalAssistantSuggestionContext {
  activePage: string;
  activeToolId: string | null;
  activeCategoryId: string | null;
  currentRoute: string;
  currentTool?: Tool;
  currentCategory?: Category;
  currentCategoryTools?: Tool[];
  popularTools?: Tool[];
  searchQuery?: string;
  searchResults?: Tool[];
  favoriteToolIds?: string[];
  recentToolIds?: string[];
  premiumActive?: boolean;
  isAuthenticated?: boolean;
  visibleSection?: string;
}

export interface GlobalAssistantSuggestionResult {
  title: string;
  message: string;
  strategy: RobotSuggestionStrategy;
  suggestions: AssistantSuggestionItem[];
  promotion?: AssistantSuggestionItem;
}

export const fallbackAssistantSuggestions: AssistantSuggestionItem[] = [
  {
    id: 'fallback-pdf-tools',
    title: 'PDF Tools',
    description: 'Edit, merge, split and convert PDF files.',
    route: '/category/pdf',
    icon: 'file',
    kind: 'category',
    categoryId: 'pdf',
  },
  {
    id: 'fallback-image-tools',
    title: 'Image Tools',
    description: 'Compress, resize and convert images easily.',
    route: '/category/image',
    icon: 'image',
    kind: 'category',
    categoryId: 'image',
  },
  {
    id: 'fallback-seo-tools',
    title: 'SEO Tools',
    description: 'Improve rankings with smart SEO utilities.',
    route: '/category/seo',
    icon: 'search',
    kind: 'category',
    categoryId: 'seo',
  },
  {
    id: 'fallback-ai-tools',
    title: 'AI Tools',
    description: 'Explore smart AI-powered utilities.',
    route: '/category/ai',
    icon: 'sparkles',
    kind: 'category',
    categoryId: 'ai',
  },
  {
    id: 'fallback-currency-converter',
    title: 'Currency Converter',
    description: 'Convert currencies with live or fallback rates.',
    route: '/tools/currency-converter',
    icon: 'currency',
    kind: 'tool',
    toolId: 'currency-converter',
  },
];

const categoryIconMap: Record<string, AssistantSuggestionIcon> = {
  pdf: 'file',
  image: 'image',
  'image-generation-tools': 'image',
  seo: 'search',
  ai: 'sparkles',
  calculator: 'calculator',
  currency: 'currency',
  finance: 'currency',
  'banking-payment-tools': 'currency',
  text: 'file',
  developer: 'grid',
  converter: 'grid',
  social: 'sparkles',
  instagram: 'sparkles',
  youtube: 'sparkles',
  tiktok: 'sparkles',
  facebook: 'sparkles',
  twitter: 'sparkles',
  linkedin: 'sparkles',
  whatsapp: 'sparkles',
  telegram: 'sparkles',
  'video-generation-editing-tools': 'sparkles',
  'recipe-food-tools': 'calculator',
  'resume-career-tools': 'file',
  'business-startup-tools': 'zap',
  'legal-document-tools': 'file',
  'ecommerce-seller-tools': 'currency',
  'real-estate-tools': 'calculator',
  'marketing-tools': 'sparkles',
  'wedding-invitation-tools': 'sparkles',
  'travel-tools': 'grid',
  'domain-hosting-tools': 'grid',
};

const strategyCategoryMap: Partial<Record<RobotSuggestionStrategy, string>> = {
  pdf: 'pdf',
  image: 'image',
  seo: 'seo',
  calculator: 'calculator',
  currency: 'currency',
};

function uniqueById<T extends { id: string }>(items: T[]) {
  return items.filter((item, index, list) => index === list.findIndex(candidate => candidate.id === item.id));
}

function compact<T>(items: Array<T | undefined | null | false>) {
  return items.filter(Boolean) as T[];
}

function getToolById(value?: string | null) {
  if (!value) return undefined;
  return tools.find(tool => tool.id === value || tool.slug === value || getToolRoute(tool) === value || `/${tool.id}` === value);
}

function getCategoryById(value?: string | null) {
  if (!value) return undefined;
  return findCategoryByValue(categories, value);
}

function getRouteTool(context: GlobalAssistantSuggestionContext) {
  if (context.activeToolId) return getToolById(context.activeToolId);
  const parts = context.currentRoute.split('?')[0].split('/').filter(Boolean);
  if ((parts[0] === 'tool' || parts[0] === 'tools') && parts[1]) return getToolById(decodeURIComponent(parts[1]));
  if (parts[0]) return getToolById(decodeURIComponent(parts[0]));
  return undefined;
}

function getRouteCategory(context: GlobalAssistantSuggestionContext, tool?: Tool) {
  if (context.activeCategoryId) return getCategoryById(context.activeCategoryId);
  if (tool) return getCategoryById(tool.categorySlug || tool.category);
  const parts = context.currentRoute.split('?')[0].split('/').filter(Boolean);
  if ((parts[0] === 'category' || parts[0] === 'categories') && parts[1]) return getCategoryById(decodeURIComponent(parts[1]));
  return undefined;
}

function toolToSuggestion(tool: Tool, badge?: string): AssistantSuggestionItem {
  const category = getCategoryById(tool.categorySlug || tool.category);
  return {
    id: `tool-${tool.id}`,
    title: tool.name,
    description: tool.shortDescription || tool.description,
    route: getToolRoute(tool),
    icon: categoryIconMap[tool.categorySlug || tool.category] || 'zap',
    kind: 'tool',
    toolId: tool.id,
    categoryId: category?.id,
    badge,
  };
}

function categoryToSuggestion(category: Category, badge?: string): AssistantSuggestionItem {
  return {
    id: `category-${category.id}`,
    title: category.name,
    description: category.description,
    route: `/category/${category.id}`,
    icon: categoryIconMap[category.id] || 'grid',
    kind: 'category',
    categoryId: category.id,
    badge,
  };
}

function pageSuggestion(
  id: string,
  title: string,
  description: string,
  route: string,
  icon: AssistantSuggestionIcon,
  badge?: string,
): AssistantSuggestionItem {
  return { id, title, description, route, icon, kind: 'page', badge };
}

function actionSuggestion(
  id: string,
  title: string,
  description: string,
  route: string,
  icon: AssistantSuggestionIcon,
  badge?: string,
): AssistantSuggestionItem {
  return { id, title, description, route, icon, kind: 'action', badge };
}

function toolsByCategory(categoryId: string, limit = 8) {
  return tools.filter(tool => toolMatchesCategory(tool, categoryId, categories)).slice(0, limit);
}

function relatedToolsFor(tool: Tool, limit = 8) {
  const configured = compact((toolRelationshipRules[tool.id]?.related || []).map(getToolById));
  const metadata = getRelatedToolsByMetadata(tool, limit + 5);
  return uniqueById([...configured, ...metadata]).filter(candidate => candidate.id !== tool.id).slice(0, limit);
}

function findToolsByNeed(need: RobotSuggestionStrategy) {
  const categoryId = strategyCategoryMap[need];
  if (categoryId) return toolsByCategory(categoryId, 8);
  if (need === 'new') return getNewTools(8);
  if (need === 'trending') return getTrendingTools(8);
  if (need === 'popular') return uniqueById([...getTrendingTools(4), ...getFeaturedTools(4), ...getNewTools(4)]).slice(0, 8);
  return [];
}

function getWebsiteCategorySuggestions() {
  const priorityCategoryIds = [
    'calculator',
    'pdf',
    'image',
    'ai',
    'seo',
    'banking-payment-tools',
    'developer',
    'text',
    'currency',
    'business-startup-tools',
    'marketing-tools',
    'resume-career-tools',
    'recipe-food-tools',
    'ecommerce-seller-tools',
    'domain-hosting-tools',
    'video-generation-editing-tools',
    'image-generation-tools',
  ];
  return compact(priorityCategoryIds.map(id => getCategoryById(id)))
    .map(category => categoryToSuggestion(category, category.featured ? 'Featured' : 'Category'));
}

function getWebsitePromotionSuggestions(context: GlobalAssistantSuggestionContext) {
  const accountSuggestion = context.isAuthenticated
    ? pageSuggestion('assistant-dashboard', 'Open Dashboard', 'Resume recent tools, saved favorites, and personal shortcuts.', '/dashboard', 'grid', 'Account')
    : pageSuggestion('assistant-signup', 'Create Free Account', 'Save favorites, history, and useful tools for later.', '/signup', 'bot', 'Optional');

  const premiumSuggestion = context.premiumActive
    ? pageSuggestion('assistant-premium-active', 'Premium Dashboard', 'Manage your premium experience and frequent workflows.', '/dashboard', 'premium', 'Premium')
    : pageSuggestion('assistant-premium', 'Premium Plan', 'Upgrade only when you want a cleaner high-volume workflow.', '/premium', 'premium', 'Soft promo');

  return [
    pageSuggestion('assistant-all-tools', 'Explore All Tools', 'Browse calculators, converters, AI, image, SEO, banking, business, and more.', '/tools', 'grid', 'Library'),
    pageSuggestion('assistant-trending', 'Trending Tools Today', 'Jump into tools that users are trying right now.', '/trending', 'sparkles', 'Trending'),
    pageSuggestion('assistant-new-tools', 'New Tools Available', 'Discover fresh topics, utilities, and newly added workflows.', '/new', 'zap', 'New'),
    pageSuggestion('assistant-blog', 'Read Tool Guides', 'Learn use cases, tips, and better ways to combine tools.', '/blog', 'file', 'Guide'),
    pageSuggestion('assistant-search', 'Search Any Tool', 'Search the full website tool library from one place.', '/search', 'search', 'Search'),
    pageSuggestion('assistant-api-ready', 'API-ready Tools', 'Some tools can use configured live APIs when backend keys are available.', '/tools', 'zap', 'API'),
    pageSuggestion('assistant-private-browser', 'Private Browser Tools', 'Many tools run directly in the browser for fast local results.', '/tools', 'sparkles', 'Private'),
    accountSuggestion,
    premiumSuggestion,
  ];
}

function getAssistantQuestionSuggestions(context: GlobalAssistantSuggestionContext, tool?: Tool, category?: Category) {
  const pageLabel = tool?.name || category?.name || 'this website';
  return [
    actionSuggestion('assistant-question-choose-tool', 'Need help choosing a tool?', 'Ask the AI assistant what to use for your exact task.', '/ai-assistant', 'bot', 'Question'),
    actionSuggestion('assistant-question-next-step', `What should I try after ${pageLabel}?`, 'Get next-step suggestions based on the current page.', '/ai-assistant', 'bot', 'Question'),
    actionSuggestion('assistant-question-fastest-path', 'Find the fastest workflow', 'Ask for a shortcut across tools, categories, and common tasks.', '/ai-assistant', 'zap', 'Workflow'),
    actionSuggestion('assistant-question-related', 'Show related website features', 'Ask about matching tools, guides, dashboard, search, and premium options.', '/ai-assistant', 'sparkles', 'Website'),
  ];
}

function inferStrategy(context: GlobalAssistantSuggestionContext, tool?: Tool, category?: Category): RobotSuggestionStrategy {
  const section = (context.visibleSection || '').toLowerCase();
  if (section.includes('pricing') || context.activePage === 'premium') return 'pricing';
  if (section.includes('blog') || context.activePage === 'blog') return 'blog';
  if (section.includes('featured')) return 'popular';
  if (section.includes('new')) return 'new';
  if (section.includes('trend')) return 'trending';
  if (tool) {
    const categoryId = tool.categorySlug || tool.category;
    if (categoryId === 'pdf') return 'pdf';
    if (categoryId === 'image' || categoryId === 'converter') return 'image';
    if (categoryId === 'seo') return 'seo';
    if (categoryId === 'calculator') return 'calculator';
    if (categoryId === 'currency' || categoryId === 'finance') return 'currency';
    return 'tool';
  }
  if (context.activePage === 'search') return 'search';
  if (category) {
    if (category.id === 'pdf') return 'pdf';
    if (category.id === 'image' || category.id === 'image-generation-tools') return 'image';
    if (category.id === 'seo') return 'seo';
    if (category.id === 'calculator') return 'calculator';
    if (category.id === 'currency' || category.id === 'finance') return 'currency';
    return 'category';
  }
  if (context.activePage === 'dashboard' || context.activePage === 'profile' || context.activePage === 'settings') return 'dashboard';
  if (context.activePage === 'login' || context.activePage === 'signup' || context.activePage === 'forgot-password') return 'auth';
  if (context.activePage === 'trending') return 'trending';
  if (context.activePage === 'new') return 'new';
  if (context.activePage === 'tools') return 'popular';
  return 'homepage';
}

function suggestionTitle(strategy: RobotSuggestionStrategy) {
  const titles: Record<RobotSuggestionStrategy, string> = {
    homepage: 'Recommended for you',
    tool: 'Related tools',
    category: 'Try these tools',
    search: 'Search helpers',
    pdf: 'PDF shortcuts',
    image: 'Image workflow',
    seo: 'SEO workflow',
    calculator: 'Calculator picks',
    currency: 'Money tools',
    dashboard: 'Your workspace',
    pricing: 'Plan guidance',
    blog: 'Learn and explore',
    auth: 'Make tools yours',
    premium: 'Premium picks',
    popular: 'Popular tools',
    new: 'New tools',
    trending: 'Trending tools',
    fallback: 'I can help you with',
  };
  return titles[strategy] || titles.fallback;
}

function suggestionMessage(strategy: RobotSuggestionStrategy, tool?: Tool, category?: Category) {
  if (tool) return `This page pairs well with these ${category?.name || 'tools'}.`;
  if (category) return `Top picks from ${category.name}.`;
  const messages: Partial<Record<RobotSuggestionStrategy, string>> = {
    pricing: 'A quick guide to free and premium paths.',
    blog: 'Useful reads and tool shortcuts for this section.',
    search: 'Try a tool, category, or shorter keyword.',
    dashboard: 'Jump back into saved and recent work.',
    auth: 'Sign in only when saved history and favorites matter.',
    new: 'Fresh tools are ready to try.',
    trending: 'These tools are getting attention.',
    popular: 'Start with proven, high-use tools.',
  };
  return messages[strategy] || 'I can suggest tools based on this page.';
}

export function buildGlobalAssistantSuggestions(
  context: GlobalAssistantSuggestionContext,
  preferredStrategy?: RobotSuggestionStrategy,
): GlobalAssistantSuggestionResult {
  const currentTool = context.currentTool || getRouteTool(context);
  const currentCategory = context.currentCategory || getRouteCategory(context, currentTool);
  const strategy = preferredStrategy || inferStrategy(context, currentTool, currentCategory);
  const favoriteTools = compact((context.favoriteToolIds || []).map(getToolById));
  const recentTools = compact((context.recentToolIds || []).map(getToolById));
  const searchResults = context.searchResults || [];

  let primaryTools: Tool[] = [];
  if (currentTool) primaryTools = relatedToolsFor(currentTool, 8);
  else if (searchResults.length) primaryTools = searchResults.slice(0, 8);
  else if (currentCategory) primaryTools = uniqueById([
    ...(context.currentCategoryTools || toolsByCategory(currentCategory.id, 8)).filter(tool => tool.isTrending || tool.isFeatured || tool.featured || tool.isNew),
    ...(context.currentCategoryTools || toolsByCategory(currentCategory.id, 8)),
  ]).slice(0, 8);
  else primaryTools = findToolsByNeed(strategy);

  const popularTools = (context.popularTools?.length ? context.popularTools : uniqueById([...getTrendingTools(8), ...getFeaturedTools(8), ...getNewTools(8)])).slice(0, 12);
  const categorySuggestions = getWebsiteCategorySuggestions();
  const websitePromotions = getWebsitePromotionSuggestions(context);
  const assistantQuestions = getAssistantQuestionSuggestions(context, currentTool, currentCategory);

  const suggestions = uniqueById([
    ...primaryTools.map(tool => toolToSuggestion(tool, currentTool ? 'Related' : strategy === 'new' ? 'New' : strategy === 'trending' ? 'Trending' : 'Suggested')),
    ...(strategy === 'dashboard' ? [...recentTools, ...favoriteTools].map(tool => toolToSuggestion(tool, 'Saved')) : []),
    ...(primaryTools.length < 3 ? popularTools.map(tool => toolToSuggestion(tool, 'Popular')) : []),
    ...popularTools.map(tool => toolToSuggestion(tool, tool.isNew ? 'New' : tool.isTrending ? 'Trending' : 'Popular')),
    ...categorySuggestions,
    ...websitePromotions,
    ...assistantQuestions,
  ]).slice(0, 64);

  const accountSuggestion = context.isAuthenticated
    ? pageSuggestion('assistant-dashboard', 'Open Dashboard', 'Resume recent tools and saved favorites.', '/dashboard', 'grid', 'Account')
    : pageSuggestion('assistant-signup', 'Create Free Account', 'Save favorites and tool history when you need them.', '/signup', 'bot', 'Optional');

  const premiumSuggestion = context.premiumActive
    ? pageSuggestion('assistant-premium-active', 'Premium Dashboard', 'Manage your premium tool experience.', '/dashboard', 'premium', 'Premium')
    : pageSuggestion('assistant-premium', 'Premium Plan', 'Go ad-free and keep frequent workflows smooth.', '/premium', 'premium', 'Soft promo');

  const finalSuggestions = uniqueById([
    ...suggestions.slice(0, 6),
    ...assistantQuestions,
    ...websitePromotions,
    ...suggestions.slice(6),
    strategy === 'pricing' || strategy === 'premium' ? premiumSuggestion : undefined,
    strategy === 'auth' || strategy === 'dashboard' ? accountSuggestion : undefined,
    pageSuggestion('assistant-search-final', 'Search Any Tool', 'Search the entire tool library from one place.', '/search', 'search', 'Always'),
  ].filter(Boolean) as AssistantSuggestionItem[]).slice(0, 32);

  return {
    title: suggestionTitle(strategy),
    message: suggestionMessage(strategy, currentTool, currentCategory),
    strategy,
    suggestions: finalSuggestions.length ? finalSuggestions : fallbackAssistantSuggestions,
    promotion: strategy === 'pricing' || strategy === 'premium' ? premiumSuggestion : accountSuggestion,
  };
}

import { categories, tools, type Tool } from '../data/tools';
import { findCategoryByValue, toolMatchesCategory } from './categoryMatching';

export function getToolRoute(tool: Tool) {
  return tool.route || `/tools/${tool.slug || tool.id}`;
}

export function getToolStatus(tool: Tool) {
  if (tool.requiresApi) return 'api-ready';
  if (tool.localExecutable) return 'local-working';
  if (tool.component) return 'local-ui';
  return 'needs-implementation';
}

export function getToolCategory(tool: Tool) {
  return findCategoryByValue(categories, tool.categorySlug || tool.category);
}

export function getFeaturedTools(limit = 8) {
  return tools.filter(tool => tool.featured || tool.isFeatured).slice(0, limit);
}

export function getTrendingTools(limit = 8) {
  return tools.filter(tool => tool.isTrending).slice(0, limit);
}

export function getNewTools(limit = 8) {
  return tools.filter(tool => tool.isNew).slice(0, limit);
}

export function getRelatedToolsByMetadata(tool: Tool, limit = 6) {
  const categoryMatches = tools.filter(candidate => candidate.id !== tool.id && toolMatchesCategory(candidate, tool.categorySlug || tool.category, categories));
  const tagMatches = tools.filter(candidate =>
    candidate.id !== tool.id &&
    !toolMatchesCategory(candidate, tool.categorySlug || tool.category, categories) &&
    candidate.tags.some(tag => tool.tags.includes(tag)),
  );
  return [...categoryMatches, ...tagMatches].slice(0, limit);
}

export function getToolPlatformStats() {
  const apiReady = tools.filter(tool => tool.requiresApi).length;
  const featured = tools.filter(tool => tool.featured || tool.isFeatured).length;
  return {
    totalTools: tools.length,
    totalCategories: categories.length,
    apiReady,
    localFirst: tools.length - apiReady,
    featured,
  };
}

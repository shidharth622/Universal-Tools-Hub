import type { Tool } from '../data/tools';
import { categories, tools } from '../data/tools';
import type { ProgrammaticSeoPage } from './programmaticSeo';
import { getToolSeoProfile } from './toolSeoRegistry';
import { brandAssets } from '../config/brandAssets';

export const SITE_NAME = brandAssets.siteName;
export const DEFAULT_SITE_URL = 'https://universaltoolshub.com';

export function getSiteUrl() {
  const env = (import.meta as any).env?.VITE_SITE_URL as string | undefined;
  return (env || DEFAULT_SITE_URL).replace(/\/$/, '');
}

export function getToolSlug(tool: Tool | string) {
  return typeof tool === 'string' ? tool : tool.id;
}

export function absoluteUrl(path = '/') {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${getSiteUrl()}${cleanPath}`;
}

export function toolUrl(tool: Tool | string) {
  return `/tools/${getToolSlug(tool)}`;
}

export function categoryUrl(categoryId: string) {
  return `/category/${categoryId}`;
}

export function pageUrl(page: string) {
  if (page === 'home') return '/';
  return `/${page}`;
}

export function titleCase(input: string) {
  return input.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

export function getRelatedTools(tool: Tool, limit = 6) {
  const sameCategory = tools.filter(t => t.id !== tool.id && t.category === tool.category);
  const sharedTags = tools.filter(t => t.id !== tool.id && t.category !== tool.category && t.tags.some(tag => tool.tags.includes(tag)));
  return [...sameCategory, ...sharedTags].slice(0, limit);
}

export function buildToolSeo(tool: Tool) {
  const profile = getToolSeoProfile(tool);
  if (profile) {
    return {
      title: profile.seoTitle,
      description: profile.metaDescription,
      keywords: profile.allKeywords,
    };
  }
  if (tool.seoTitle || tool.seoDescription || tool.keywords?.length) {
    return {
      title: tool.seoTitle || `${tool.name} - Free Online Tool`,
      description: tool.seoDescription || tool.description,
      keywords: tool.keywords?.length ? tool.keywords : [tool.name.toLowerCase(), ...tool.tags],
    };
  }
  const category = categories.find(c => c.id === tool.category);
  const primary = tool.name.replace(/^YouTube |^Instagram |^TikTok |^Facebook |^Twitter\/X |^LinkedIn |^WhatsApp |^Telegram /, '');
  const title = `Best ${tool.name} (FREE ${tool.category === 'ai' ? 'AI ' : ''}Tool) 2026`;
  const description = `${tool.description}. Use this free ${tool.name.toLowerCase()} online with examples, tips, FAQs, and related ${category?.name || 'online'} tools.`;
  const keywords = [
    tool.name.toLowerCase(),
    `free ${tool.name.toLowerCase()}`,
    `${primary.toLowerCase()} online`,
    `${tool.category} tools`,
    ...tool.tags,
  ];
  return { title, description, keywords };
}

export function buildProgrammaticSeo(page: ProgrammaticSeoPage) {
  return {
    title: page.title,
    description: page.description,
    keywords: page.keywords,
  };
}

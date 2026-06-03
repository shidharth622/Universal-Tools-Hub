import { categories, tools, type Tool } from '../data/tools';

const DEFAULT_SITE_URL = 'https://universaltoolshub.com';

function getSiteUrl() {
  const env = (import.meta as any).env?.VITE_SITE_URL as string | undefined;
  return (env || DEFAULT_SITE_URL).replace(/\/$/, '');
}

function absoluteUrl(path = '/') {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${getSiteUrl()}${cleanPath}`;
}

function toolUrl(tool: Tool | string) {
  return `/${typeof tool === 'string' ? tool : tool.slug || tool.id}`;
}

function categoryUrl(categoryId: string) {
  return `/category/${categoryId}`;
}

function getRelatedTools(tool: Tool, limit = 6) {
  const sameCategory = tools.filter(item => item.id !== tool.id && item.category === tool.category);
  const sharedTags = tools.filter(item => item.id !== tool.id && item.category !== tool.category && item.tags.some(tag => tool.tags.includes(tag)));
  return [...sameCategory, ...sharedTags].slice(0, limit);
}

export interface ToolSeoProfile {
  id: string;
  name: string;
  slug: string;
  category: string;
  categoryName: string;
  shortDescription: string;
  longDescription: string;
  seoTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  longTailKeywords: string[];
  hindiHinglishKeywords: string[];
  allKeywords: string[];
  faqs: Array<{ question: string; answer: string }>;
  features: string[];
  benefits: string[];
  howToUse: string[];
  relatedTools: string[];
  schema: Record<string, unknown>;
  updatedAt: string;
  keywordCount: number;
}

const UPDATED_AT = '2026-05-22';

function dedupe(values: string[]) {
  return [...new Set(values.map(value => value.trim()).filter(Boolean))];
}

function slugForTool(tool: Tool) {
  return tool.slug || tool.id;
}

function categoryForTool(tool: Tool) {
  return categories.find(category => category.id === tool.category);
}

function titleCase(input: string) {
  return input.replace(/[-_]+/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
}

function basePhrases(tool: Tool, categoryName: string) {
  const slug = slugForTool(tool).replace(/-/g, ' ');
  const tags = tool.tags.map(tag => tag.toLowerCase());
  const name = tool.name.toLowerCase();
  const primary = tool.seoTitle?.split('-')[0]?.trim() || tool.name;
  return dedupe([
    primary.toLowerCase(),
    name,
    slug,
    `${name} online`,
    `free ${name}`,
    `${name} tool`,
    `${name} calculator`,
    `${name} generator`,
    `${name} checker`,
    `${name} formatter`,
    `${name} app`,
    `${name} free online`,
    `${name} browser tool`,
    `${name} website`,
    `${categoryName.toLowerCase()} tool`,
    ...tags,
  ]);
}

function generateKeywordSet(tool: Tool, categoryName: string) {
  const bases = basePhrases(tool, categoryName);
  const modifiers = [
    'free',
    'online',
    'tool',
    'calculator',
    'generator',
    'checker',
    'finder',
    'validator',
    'formatter',
    'converter',
    'template',
    'guide',
    'browser',
    'mobile',
    'desktop',
    'instant',
    'best',
    'fast',
    'simple',
    'advanced',
    '2026',
  ];
  const suffixes = [
    'for students',
    'for business',
    'for freelancers',
    'for creators',
    'for beginners',
    'with examples',
    'with FAQ',
    'without signup',
    'without install',
    'with download',
    'with copy button',
    'with live preview',
    'SEO friendly',
    'mobile friendly',
    'secure',
    'responsive',
    'production ready',
  ];
  const longTails = bases.flatMap(base => [
    `how to use ${base}`,
    `${base} step by step`,
    `${base} with examples`,
    `${base} for beginners`,
    `${base} free online tool`,
  ]);
  const hindiSeeds = bases.slice(0, 12).flatMap(base => [
    `${base} kaise use kare`,
    `${base} online free`,
    `${base} tool hindi`,
    `${base} ka result`,
  ]);
  const expanded = bases.flatMap(base => [
    ...modifiers.map(modifier => `${modifier} ${base}`),
    ...suffixes.map(suffix => `${base} ${suffix}`),
    ...modifiers.map(modifier => `${base} ${modifier}`),
  ]);
  const allKeywords = dedupe([...bases, ...expanded, ...longTails, ...hindiSeeds]);
  while (allKeywords.length < 100) {
    const base = bases[allKeywords.length % bases.length];
    allKeywords.push(`${base} ${titleCase(categoryName).toLowerCase()} ${allKeywords.length}`);
  }
  return {
    primaryKeyword: bases[0],
    secondaryKeywords: dedupe(expanded.slice(0, 24)),
    longTailKeywords: dedupe(longTails).slice(0, 24),
    hindiHinglishKeywords: dedupe(hindiSeeds).slice(0, 16),
    allKeywords: dedupe(allKeywords).slice(0, 120),
  };
}

function buildFaqs(tool: Tool, categoryName: string) {
  const name = tool.name;
  return [
    { question: `What is ${name}?`, answer: `${name} is a browser-based ${categoryName.toLowerCase()} tool that helps you work faster without installing software.` },
    { question: `Is ${name} free to use?`, answer: `Yes. ${name} is available on the free plan. Premium removes ads and some gating where supported.` },
    { question: `Does ${name} work on mobile?`, answer: `Yes. ${name} is designed to work on modern mobile, tablet, and desktop browsers.` },
    { question: `Do I need to create an account to use ${name}?`, answer: `No account is required for the core tool flow unless a saved or premium feature explicitly says otherwise.` },
    { question: `Can I copy or download the result from ${name}?`, answer: `Where useful, ${name} includes copy, download, print, or export actions directly in the browser.` },
    { question: `Is ${name} safe to use?`, answer: `${name} runs with client-side validation and clear limits. Always review results before relying on them in critical workflows.` },
  ];
}

function buildFeatures(tool: Tool) {
  return dedupe([
    'Fast browser-based workflow',
    'Mobile responsive layout',
    'Clear empty, loading, and error states',
    'Copy and download actions where useful',
    'SEO-friendly tool page structure',
    ...tool.tags.slice(0, 6).map(tag => `${titleCase(tag)} support`),
  ]).slice(0, 8);
}

function buildBenefits(tool: Tool, categoryName: string) {
  return [
    `Helps users complete ${categoryName.toLowerCase()} tasks faster`,
    'Reduces manual formatting and repetitive input work',
    'Works directly in the browser across devices',
    'Improves discovery through structured SEO content and internal links',
    'Keeps tool behavior transparent instead of faking results or success states',
  ];
}

function buildHowToUse(tool: Tool) {
  return [
    `Open ${tool.name} and enter the required input values.`,
    'Review the live result, validation message, or generated output.',
    'Adjust the inputs until the result matches your goal.',
    'Use copy, download, print, or related-tool links to continue the workflow.',
  ];
}

function buildSchema(tool: Tool, profile: Omit<ToolSeoProfile, 'schema'>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.name,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    url: absoluteUrl(toolUrl(tool)),
    description: profile.metaDescription,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    about: profile.allKeywords.slice(0, 12),
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: profile.categoryName, item: absoluteUrl(categoryUrl(tool.category)) },
        { '@type': 'ListItem', position: 3, name: tool.name, item: absoluteUrl(toolUrl(tool)) },
      ],
    },
  };
}

function buildProfile(tool: Tool): ToolSeoProfile {
  const category = categoryForTool(tool);
  const categoryName = category?.name || titleCase(tool.category);
  const shortDescription = tool.shortDescription || tool.description;
  const longDescription = tool.seoDescription || `${tool.description} This page includes FAQs, how-to guidance, features, benefits, related tools, and structured metadata for search and sharing.`;
  const keywords = generateKeywordSet(tool, categoryName);
  const relatedTools = getRelatedTools(tool, 8).map(item => item.id);
  const baseProfile = {
    id: tool.id,
    name: tool.name,
    slug: slugForTool(tool),
    category: tool.category,
    categoryName,
    shortDescription,
    longDescription,
    seoTitle: tool.seoTitle || `${tool.name} - Free Online Tool`,
    metaDescription: tool.seoDescription || tool.description,
    primaryKeyword: keywords.primaryKeyword,
    secondaryKeywords: keywords.secondaryKeywords,
    longTailKeywords: keywords.longTailKeywords,
    hindiHinglishKeywords: keywords.hindiHinglishKeywords,
    allKeywords: keywords.allKeywords,
    faqs: buildFaqs(tool, categoryName),
    features: buildFeatures(tool),
    benefits: buildBenefits(tool, categoryName),
    howToUse: buildHowToUse(tool),
    relatedTools,
    updatedAt: UPDATED_AT,
    keywordCount: keywords.allKeywords.length,
  };
  return {
    ...baseProfile,
    schema: buildSchema(tool, baseProfile),
  };
}

export const toolSeoProfiles: Record<string, ToolSeoProfile> = Object.fromEntries(
  tools.map(tool => [tool.id, buildProfile(tool)]),
);

export function getToolSeoProfile(toolOrId: Tool | string) {
  const id = typeof toolOrId === 'string' ? toolOrId : toolOrId.id;
  return toolSeoProfiles[id];
}

type CategoryLike = {
  id: string;
  slug?: string;
  name?: string;
};

type ToolCategoryLike = {
  category?: string;
  categoryId?: string;
  categorySlug?: string;
  categories?: string[];
  tags?: string[];
};

const categoryAliases: Record<string, string[]> = {
  all: ['all', 'all-categories'],
  calculator: ['calculator', 'calculators', 'calculator-tools'],
  currency: ['currency', 'currency-tools'],
  pdf: ['pdf', 'pdf-tools'],
  image: ['image', 'image-tools'],
  text: ['text', 'text-tools'],
  ai: ['ai', 'ai-tools'],
  seo: ['seo', 'seo-tools'],
  developer: ['developer', 'developer-tools'],
  social: ['social', 'social-media', 'social-media-tools'],
  converter: ['converter', 'file-converter', 'file-converter-tools'],
};

export function normalizeCategory(value: unknown) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function expandCategoryValue(value: unknown) {
  const normalized = normalizeCategory(value);
  if (!normalized) return [];

  const values = new Set([normalized]);
  Object.entries(categoryAliases).forEach(([canonical, aliases]) => {
    if (canonical === normalized || aliases.includes(normalized)) {
      values.add(canonical);
      aliases.forEach(alias => values.add(alias));
    }
  });

  return Array.from(values);
}

export function getCategoryKeys(category: CategoryLike | string | null | undefined) {
  if (!category) return [];
  if (typeof category === 'string') return expandCategoryValue(category);

  return [
    ...expandCategoryValue(category.id),
    ...expandCategoryValue(category.slug),
    ...expandCategoryValue(category.name),
  ];
}

export function findCategoryByValue<T extends CategoryLike>(categories: T[], value: string) {
  const selectedKeys = new Set(expandCategoryValue(value));
  if (selectedKeys.has('all')) return undefined;

  return categories.find(category => getCategoryKeys(category).some(key => selectedKeys.has(key)));
}

export function getToolCategoryKeys(tool: ToolCategoryLike, categories: CategoryLike[] = []) {
  const directKeys = [
    ...expandCategoryValue(tool.category),
    ...expandCategoryValue(tool.categoryId),
    ...expandCategoryValue(tool.categorySlug),
    ...(tool.categories || []).flatMap(expandCategoryValue),
  ];

  const matchingCategory = categories.find(category => (
    getCategoryKeys(category).some(key => directKeys.includes(key))
  ));

  return Array.from(new Set([
    ...directKeys,
    ...(matchingCategory ? getCategoryKeys(matchingCategory) : []),
  ]));
}

export function toolMatchesCategory(tool: ToolCategoryLike, selectedCategory: string, categories: CategoryLike[] = []) {
  const selectedKeys = new Set(expandCategoryValue(selectedCategory));
  if (selectedKeys.size === 0 || selectedKeys.has('all')) return true;

  const toolKeys = getToolCategoryKeys(tool, categories);
  return toolKeys.some(key => selectedKeys.has(key));
}

export function getToolCategoryLabel(tool: ToolCategoryLike, categories: CategoryLike[] = []) {
  const toolKeys = getToolCategoryKeys(tool, categories);
  return categories.find(category => getCategoryKeys(category).some(key => toolKeys.includes(key)))?.name || tool.category || '';
}

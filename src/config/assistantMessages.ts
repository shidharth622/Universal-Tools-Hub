export interface AssistantRotatingMessage {
  id: string;
  context: string;
  message: string;
  combo: string;
  priority: 'low' | 'medium' | 'high';
}

export const assistantMessages: AssistantRotatingMessage[] = [
  { id: 'home-help', context: 'home', message: 'Need help? I can suggest the best tool.', combo: 'homepage-welcome', priority: 'high' },
  { id: 'home-search', context: 'home', message: 'Search any tool instantly.', combo: 'search-hover', priority: 'medium' },
  { id: 'home-popular', context: 'home', message: 'Try our most popular tools.', combo: 'popular-tools-promotion', priority: 'medium' },
  { id: 'tool-tips', context: 'tool', message: 'Need tips for this tool?', combo: 'tool-opened', priority: 'high' },
  { id: 'tool-related', context: 'tool', message: 'I found related tools for you.', combo: 'related-tools', priority: 'high' },
  { id: 'tool-next', context: 'tool', message: 'Want better results? Try this next.', combo: 'tool-promotion', priority: 'medium' },
  { id: 'category-top', context: 'category', message: 'Explore top tools in this category.', combo: 'category-selected', priority: 'high' },
  { id: 'category-more', context: 'category', message: 'Try another related tool.', combo: 'explore-category', priority: 'medium' },
  { id: 'search-shorter', context: 'search', message: 'Try a shorter keyword if results look narrow.', combo: 'search-focus', priority: 'medium' },
  { id: 'search-help', context: 'search', message: 'I can help you find the right tool.', combo: 'search-hover', priority: 'high' },
  { id: 'dashboard-recent', context: 'dashboard', message: 'Check your recent tools.', combo: 'dashboard-page', priority: 'medium' },
  { id: 'dashboard-save', context: 'dashboard', message: 'Save tools for faster access.', combo: 'save-tool', priority: 'medium' },
  { id: 'admin-check', context: 'admin', message: 'Review tools, SEO, and assistant settings.', combo: 'admin-page', priority: 'medium' },
  { id: 'fallback-local', context: 'local-fallback', message: 'Local suggestions are ready instantly.', combo: 'local-fallback-used', priority: 'medium' },
  { id: 'privacy-note', context: 'privacy', message: 'Never share OTP, PIN, CVV, passwords, or keys.', combo: 'privacy-note', priority: 'high' },
];

export const assistantPromotionMessages = [
  'Explore more free tools.',
  'Try our most popular tools.',
  'Search any tool instantly.',
  'Use related tools to complete your workflow.',
  'Save your favorite tools.',
  'Try AI, PDF, Image, SEO, Banking and Calculator tools.',
  'This tool pairs well with these tools.',
  'Need help finding a tool? Click me.',
  'Check dashboard for saved and recent tools.',
  'Explore all categories.',
];

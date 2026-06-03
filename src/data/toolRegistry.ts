import { categories, tools } from './tools';

export type AssistantSafetyLevel = 'low' | 'medium' | 'high';

export interface AssistantToolRegistryItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  categoryName: string;
  route: string;
  description: string;
  keywords: string[];
  inputSchema: Record<string, string>;
  outputSchema: Record<string, string>;
  requiresApi: boolean;
  localExecutable: boolean;
  safetyLevel: AssistantSafetyLevel;
  handlerName: string;
}

const localHandlers: Record<string, { handlerName: string; inputSchema: Record<string, string>; outputSchema?: Record<string, string>; safetyLevel?: AssistantSafetyLevel }> = {
  'emi-calculator': {
    handlerName: 'calculateEMI',
    inputSchema: { loanAmount: 'number', annualRate: 'number', tenure: 'number', tenureType: 'months | years' },
    outputSchema: { monthlyEMI: 'number', totalInterest: 'number', totalPayment: 'number' },
    safetyLevel: 'medium',
  },
  'ifsc-code-validator': {
    handlerName: 'validateIFSC',
    inputSchema: { ifsc: 'string' },
    outputSchema: { valid: 'boolean', bankCode: 'string', branchCode: 'string' },
    safetyLevel: 'medium',
  },
  'upi-id-validator': {
    handlerName: 'validateUPI',
    inputSchema: { upiId: 'string' },
    outputSchema: { valid: 'boolean', username: 'string', handle: 'string' },
    safetyLevel: 'medium',
  },
  'upi-payment-link-generator': {
    handlerName: 'generateUPIPaymentLink',
    inputSchema: { upiId: 'string', payeeName: 'string', amount: 'number', note: 'string' },
    outputSchema: { link: 'string', payload: 'string' },
    safetyLevel: 'medium',
  },
  'upi-qr-code-generator': {
    handlerName: 'generateUPIQRCodePayload',
    inputSchema: { upiId: 'string', payeeName: 'string', amount: 'number', note: 'string' },
    outputSchema: { payload: 'string' },
    safetyLevel: 'medium',
  },
  'fd-calculator': { handlerName: 'calculateFD', inputSchema: { deposit: 'number', annualRate: 'number', tenure: 'number', tenureType: 'months | years' }, safetyLevel: 'medium' },
  'rd-calculator': { handlerName: 'calculateRD', inputSchema: { monthlyDeposit: 'number', annualRate: 'number', tenureMonths: 'number' }, safetyLevel: 'medium' },
  'sip-calculator': { handlerName: 'calculateSIP', inputSchema: { monthlyInvestment: 'number', annualReturn: 'number', years: 'number' }, safetyLevel: 'medium' },
  'simple-interest-calculator': { handlerName: 'calculateSimpleInterest', inputSchema: { principal: 'number', annualRate: 'number', time: 'number', unit: 'years | months' }, safetyLevel: 'medium' },
  'compound-interest': { handlerName: 'calculateCompoundInterest', inputSchema: { principal: 'number', annualRate: 'number', years: 'number', frequency: 'number' }, safetyLevel: 'medium' },
  'compound-interest-calculator': { handlerName: 'calculateCompoundInterest', inputSchema: { principal: 'number', annualRate: 'number', years: 'number', frequency: 'number' }, safetyLevel: 'medium' },
  'split-payment-calculator': { handlerName: 'calculateSplitPayment', inputSchema: { amount: 'number', people: 'number', tipPercent: 'number' }, safetyLevel: 'low' },
  'travel-budget-calculator': { handlerName: 'calculateTripBudget', inputSchema: { people: 'number', days: 'number', transport: 'number', stayPerNight: 'number', foodPerDay: 'number', activities: 'number' }, safetyLevel: 'low' },
  'trip-budget-calculator': { handlerName: 'calculateTripBudget', inputSchema: { people: 'number', days: 'number', transport: 'number', stayPerNight: 'number', foodPerDay: 'number', activities: 'number' }, safetyLevel: 'low' },
  'ai-image-prompt-generator': { handlerName: 'generateImagePrompt', inputSchema: { subject: 'string', style: 'string', scene: 'string' }, safetyLevel: 'low' },
  'youtube-thumbnail-prompt-generator': { handlerName: 'generateImagePrompt', inputSchema: { subject: 'string', style: 'string', scene: 'string' }, safetyLevel: 'low' },
  'ai-video-prompt-generator': { handlerName: 'generateVideoPrompt', inputSchema: { subject: 'string', action: 'string', style: 'string' }, safetyLevel: 'low' },
  'youtube-shorts-script-generator': { handlerName: 'generateYouTubeShortsScript', inputSchema: { topic: 'string', niche: 'string', length: 'string' }, safetyLevel: 'low' },
  'product-description-generator': { handlerName: 'generateProductDescription', inputSchema: { productName: 'string', audience: 'string', benefits: 'string' }, safetyLevel: 'low' },
  'product-title-generator': { handlerName: 'generateProductTitle', inputSchema: { productName: 'string', keywords: 'string' }, safetyLevel: 'low' },
  'meta-tag-generator': { handlerName: 'generateSEOContent', inputSchema: { topic: 'string', keyword: 'string' }, safetyLevel: 'low' },
  'wedding-invitation-text-generator': { handlerName: 'generateWeddingInvitationText', inputSchema: { brideName: 'string', groomName: 'string', date: 'string', venue: 'string' }, safetyLevel: 'low' },
  'facebook-ad-copy-generator': { handlerName: 'generateMarketingAdCopy', inputSchema: { product: 'string', audience: 'string', offer: 'string' }, safetyLevel: 'low' },
  'ad-copy-generator': { handlerName: 'generateMarketingAdCopy', inputSchema: { product: 'string', audience: 'string', offer: 'string' }, safetyLevel: 'low' },
  'business-plan-generator': { handlerName: 'generateBusinessPlanOutline', inputSchema: { businessIdea: 'string', audience: 'string' }, safetyLevel: 'low' },
  'resume-summary-generator': { handlerName: 'generateResumeSummary', inputSchema: { role: 'string', experience: 'string', skills: 'string' }, safetyLevel: 'low' },
  'daily-planner': { handlerName: 'generateDailyPlanner', inputSchema: { tasks: 'string', date: 'string' }, safetyLevel: 'low' },
  'startup-launch-checklist': { handlerName: 'generateChecklist', inputSchema: { topic: 'string' }, safetyLevel: 'low' },
  'domain-name-generator': { handlerName: 'generateDomainNameIdeas', inputSchema: { business: 'string', keywords: 'string' }, safetyLevel: 'low' },
};

const handlerAliases: Record<string, string> = {
  calculateEMI: 'emi-calculator',
  validateIFSC: 'ifsc-code-validator',
  validateUPI: 'upi-id-validator',
  generateUPIPaymentLink: 'upi-payment-link-generator',
  generateUPIQRCodePayload: 'upi-qr-code-generator',
  calculateFD: 'fd-calculator',
  calculateRD: 'rd-calculator',
  calculateSIP: 'sip-calculator',
  calculateSimpleInterest: 'simple-interest-calculator',
  calculateCompoundInterest: 'compound-interest',
  calculateSplitPayment: 'split-payment-calculator',
  calculateTripBudget: 'trip-budget-calculator',
  generateImagePrompt: 'ai-image-prompt-generator',
  generateVideoPrompt: 'ai-video-prompt-generator',
  generateYouTubeShortsScript: 'youtube-shorts-script-generator',
  generateProductDescription: 'product-description-generator',
  generateProductTitle: 'product-title-generator',
  generateSEOContent: 'meta-tag-generator',
  generateWeddingInvitationText: 'wedding-invitation-text-generator',
  generateMarketingAdCopy: 'ad-copy-generator',
  generateBusinessPlanOutline: 'business-plan-generator',
  generateResumeSummary: 'resume-summary-generator',
  generateDailyPlanner: 'daily-planner',
  generateChecklist: 'startup-launch-checklist',
  generateDomainNameIdeas: 'domain-name-generator',
};

function defaultHandlerName(id: string) {
  return id.replace(/-([a-z0-9])/g, (_, char: string) => char.toUpperCase());
}

function categoryName(categoryId: string) {
  return categories.find(category => category.id === categoryId)?.name || categoryId;
}

function inferSafety(tool: (typeof tools)[number]): AssistantSafetyLevel {
  const text = `${tool.name} ${tool.description} ${tool.tags.join(' ')}`.toLowerCase();
  if (tool.requiresApi || /bank|ifsc|upi|legal|finance|health|loan|investment|card|tax/.test(text)) return 'medium';
  return 'low';
}

export const assistantToolRegistry: AssistantToolRegistryItem[] = tools.map(tool => {
  const local = localHandlers[tool.id];
  return {
    id: tool.id,
    name: tool.name,
    slug: tool.slug || tool.id,
    category: tool.category,
    categoryName: categoryName(tool.category),
    route: tool.route || `/tools/${tool.id}`,
    description: tool.description,
    keywords: Array.from(new Set([tool.name.toLowerCase(), tool.id.replace(/-/g, ' '), ...(tool.keywords || []), ...tool.tags].map(item => item.toLowerCase()))),
    inputSchema: local?.inputSchema || { query: 'string' },
    outputSchema: local?.outputSchema || { text: 'string' },
    requiresApi: Boolean(tool.requiresApi),
    localExecutable: Boolean(local),
    safetyLevel: local?.safetyLevel || inferSafety(tool),
    handlerName: local?.handlerName || defaultHandlerName(tool.id),
  };
});

export function getAssistantToolById(id: string) {
  return assistantToolRegistry.find(tool => tool.id === id);
}

export function getAssistantToolByHandler(handlerName: string) {
  const id = handlerAliases[handlerName];
  if (id) return getAssistantToolById(id);
  return assistantToolRegistry.find(tool => tool.handlerName === handlerName);
}

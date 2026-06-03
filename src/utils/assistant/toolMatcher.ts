import { assistantToolRegistry, getAssistantToolByHandler, type AssistantToolRegistryItem } from '../../data/toolRegistry';

function has(text: string, pattern: RegExp) {
  return pattern.test(text);
}

function toolByHandler(handlerName: string) {
  return getAssistantToolByHandler(handlerName);
}

export function matchAssistantTools(message: string): AssistantToolRegistryItem[] {
  const text = message.toLowerCase();
  const direct: AssistantToolRegistryItem[] = [];
  const add = (handler: string) => {
    const tool = toolByHandler(handler);
    if (tool && !direct.some(item => item.id === tool.id)) direct.push(tool);
  };

  if (has(text, /\bemi|loan monthly|monthly payment\b/)) add('calculateEMI');
  if (has(text, /\bifsc\b/) && /\b(validate|check|format|[a-z]{4}0[a-z0-9]{6})\b/i.test(message)) add('validateIFSC');
  if (has(text, /\bifsc\b/) && has(text, /\b(find|search|branch|lookup)\b/) && !direct.length) {
    const finder = assistantToolRegistry.find(tool => tool.id === 'ifsc-code-finder');
    if (finder) direct.push(finder);
  }
  if (has(text, /\bupi\b/) && has(text, /\b(validate|check)\b/)) add('validateUPI');
  if (has(text, /\bupi\b/) && has(text, /\b(link|pay link|payment link)\b/)) add('generateUPIPaymentLink');
  if (has(text, /\bupi\b/) && has(text, /\b(qr|payload)\b/)) add('generateUPIQRCodePayload');
  if (has(text, /\bfd\b|fixed deposit/)) add('calculateFD');
  if (has(text, /\brd\b|recurring deposit/)) add('calculateRD');
  if (has(text, /\bsip\b/)) add('calculateSIP');
  if (has(text, /simple interest/)) add('calculateSimpleInterest');
  if (has(text, /compound interest/)) add('calculateCompoundInterest');
  if (has(text, /\bsplit\b.*\b(pay|bill|payment)\b/)) add('calculateSplitPayment');
  if (has(text, /\btravel\b|\btrip\b/) && has(text, /\bbudget|cost|calculate/)) add('calculateTripBudget');
  if (has(text, /\bimage\b|\bthumbnail\b|\bphoto prompt\b/)) add('generateImagePrompt');
  if (has(text, /\bvideo prompt\b|ai video|text to video/)) add('generateVideoPrompt');
  if (has(text, /\bvideo script\b|shorts script|reel script|instagram reel|youtube shorts/)) add('generateYouTubeShortsScript');
  if (has(text, /product title/)) add('generateProductTitle');
  if (has(text, /product description/)) add('generateProductDescription');
  if (has(text, /\bseo\b|meta title|meta description/)) add('generateSEOContent');
  if (has(text, /\bwedding\b|invitation/)) add('generateWeddingInvitationText');
  if (has(text, /\bad copy|marketing ad|facebook ad|google ad/)) add('generateMarketingAdCopy');
  if (has(text, /business plan/)) add('generateBusinessPlanOutline');
  if (has(text, /resume summary/)) add('generateResumeSummary');
  if (has(text, /daily planner|day plan|schedule/) && !has(text, /travel/)) add('generateDailyPlanner');
  if (has(text, /checklist/)) add('generateChecklist');
  if (has(text, /domain name|domain idea/)) add('generateDomainNameIdeas');

  if (has(text, /\btitle\b/) && has(text, /\bdescription\b/) && has(text, /\bseo\b/)) {
    add('generateProductTitle');
    add('generateProductDescription');
    add('generateSEOContent');
  }

  if (direct.length) return direct;

  const scored = assistantToolRegistry
    .map(tool => ({
      tool,
      score: tool.keywords.reduce((sum, keyword) => sum + (text.includes(keyword) ? 2 : keyword.split(' ').some(word => word.length > 3 && text.includes(word)) ? 1 : 0), 0),
    }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(item => item.tool);
  return scored;
}

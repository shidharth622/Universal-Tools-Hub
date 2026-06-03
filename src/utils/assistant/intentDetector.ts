import type { AssistantIntent } from './types';

export function detectAssistantIntent(message: string): AssistantIntent {
  const text = message.toLowerCase();
  if (/\b(otp|upi\s*pin|atm\s*pin|cvv|password|private\s*key|secret\s*key|api\s*key|hack|fraud|deepfake)\b/.test(text)) {
    return { type: 'unsafe_sensitive_request', confidence: 0.98, reason: 'Sensitive or unsafe request detected.' };
  }
  if (/\b(open|kholo|le chalo|navigate|go to)\b/.test(text)) {
    return { type: 'website_navigation', confidence: 0.75, reason: 'Navigation phrase detected.' };
  }
  if (/\b(subscription|premium|billing|invoice|account|login|signup)\b/.test(text)) {
    return { type: 'account_subscription_help', confidence: 0.72, reason: 'Account or subscription phrase detected.' };
  }
  if (/\b(weather|live|current|real time|ifsc find|bank branch|swift|holiday|exchange rate|map|distance)\b/.test(text)) {
    return { type: 'api_required_live_data', confidence: 0.78, reason: 'Live/API data phrase detected.' };
  }
  if (/\b(and|aur|saath|complete package|sab)\b/.test(text) && /\b(title|description|seo|ad|prompt|script|plan|checklist)\b/.test(text)) {
    return { type: 'multi_step_task', confidence: 0.82, reason: 'Multiple requested outputs detected.' };
  }
  if (/\b(calculate|calculator|validate|generate|generator|banao|nikalo|prompt|script|emi|upi|ifsc|fd|rd|sip)\b/.test(text)) {
    return { type: /\d/.test(text) ? 'tool_execution' : 'tool_request', confidence: 0.86, reason: 'Tool/action phrase detected.' };
  }
  if (/\b(tool|tools|which tool|kaunsa tool|find tool|search)\b/.test(text)) {
    return { type: 'tool_search', confidence: 0.72, reason: 'Tool search phrase detected.' };
  }
  if (/\b(voice|mic|speak|sunao|bolo)\b/.test(text)) {
    return { type: 'voice_command', confidence: 0.65, reason: 'Voice command phrase detected.' };
  }
  if (/\b(help|how|kaise|what is|kya hota|guide)\b/.test(text)) {
    return { type: 'website_help', confidence: 0.58, reason: 'Help/general guidance phrase detected.' };
  }
  return { type: 'general_question', confidence: 0.5, reason: 'No specific tool action detected.' };
}

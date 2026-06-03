import { assistantSafetyRefusal, assistantSensitivePatterns } from '../../data/assistantSafetyRules';

export interface SafetyCheckResult {
  safe: boolean;
  reason?: string;
  refusal?: string;
}

export function runAssistantSafetyFilter(input: string): SafetyCheckResult {
  const text = input.trim();
  if (!text) return { safe: false, reason: 'empty', refusal: 'Please type your question or task.' };
  if (text.length > 4000) return { safe: false, reason: 'too_long', refusal: 'Message bahut long hai. Please short version bhejo.' };
  const matched = assistantSensitivePatterns.find(pattern => pattern.test(text));
  if (matched) {
    return {
      safe: false,
      reason: matched.source,
      refusal: assistantSafetyRefusal,
    };
  }
  return { safe: true };
}

export function sanitizeAssistantText(input: string, max = 4000) {
  return input.replace(/\s+/g, ' ').trim().slice(0, max);
}

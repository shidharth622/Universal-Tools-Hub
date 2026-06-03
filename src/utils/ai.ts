import { apiPost } from './api';

export type AIGenerateRequest = {
  backendRoute?: string;
  toolId?: string;
  toolSlug?: string;
  toolName: string;
  category: string;
  tags: string[];
  intent: string;
  userInput: string;
  language: string;
  userRole?: 'free' | 'premium' | 'admin' | 'super_admin';
  userId?: string;
  userEmail?: string;
  aiCapability?: string;
  context?: string;
  sourceText?: string;
  outputFormat?: string;
};

export type AIGenerateResponse = {
  configured?: boolean;
  text: string;
  provider: 'openai' | 'xai' | 'gemini' | 'not-configured' | string;
  model?: string;
  warning?: string;
};

export function generateAIResult(req: AIGenerateRequest) {
  const { backendRoute, ...body } = req;
  return apiPost<AIGenerateResponse>(backendRoute || '/api/ai/text', body);
}

export function aiProviderLabel(provider?: string, model?: string) {
  if (provider === 'openai') return `OpenAI${model ? ` - ${model}` : ''}`;
  if (provider === 'xai') return `xAI Grok${model ? ` - ${model}` : ''}`;
  if (provider === 'gemini') return `Gemini${model ? ` - ${model}` : ''}`;
  return provider || 'Backend AI';
}

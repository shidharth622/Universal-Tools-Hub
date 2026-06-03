import type { AssistantProfile } from '../../data/assistantProfiles';
import type { AssistantToolRegistryItem } from '../../data/toolRegistry';

export type AssistantMessageType = 'user' | 'assistant' | 'tool-result' | 'warning' | 'error' | 'system-note';
export type AssistantIntentType =
  | 'general_question'
  | 'tool_search'
  | 'tool_request'
  | 'tool_execution'
  | 'multi_step_task'
  | 'website_navigation'
  | 'website_help'
  | 'voice_command'
  | 'account_subscription_help'
  | 'api_required_live_data'
  | 'unsafe_sensitive_request';

export interface AssistantToolResult {
  id: string;
  toolId: string;
  toolName: string;
  handlerName: string;
  route: string;
  success: boolean;
  title: string;
  summary: string;
  inputSummary: string;
  mainResult: string;
  breakdown: Array<{ label: string; value: string }>;
  warnings: string[];
  text: string;
  csv?: string;
  html?: string;
  needsInput?: boolean;
  missingFields?: string[];
  rawResult?: Record<string, unknown>;
  displayResult?: Record<string, string>;
  generatedAt?: string;
  language?: string;
  currency?: string;
  locale?: string;
}

export interface AssistantMessage {
  id: string;
  type: AssistantMessageType;
  role: 'user' | 'assistant' | 'system';
  text: string;
  createdAt: string;
  assistantId?: string;
  toolResult?: AssistantToolResult;
  toolResults?: AssistantToolResult[];
}

export interface AssistantPreferences {
  selectedAssistantId: string;
  voiceReplies: boolean;
  language: string;
  assistantLanguageMode: 'selected' | 'auto' | 'mixed';
  suggestionsEnabled: boolean;
  voiceSpeed: number;
  saveChat: boolean;
}

export interface AssistantIntent {
  type: AssistantIntentType;
  confidence: number;
  reason: string;
}

export interface ToolExecutionRequest {
  message: string;
  tool: AssistantToolRegistryItem;
  params: Record<string, string | number | boolean | undefined>;
  assistant: AssistantProfile;
  localeContext?: {
    language: string;
    languageName?: string;
    locale: string;
    country: string;
    currency: string;
    currencySymbol?: string;
    timezone: string;
    numberFormat: string;
    dateFormat?: string;
    timeFormat?: string;
    unitSystem: string;
    voiceLanguage?: string;
    assistantLanguageMode?: 'selected' | 'auto' | 'mixed';
    formatCurrency?: (value: number, currencyOverride?: string, showCode?: boolean) => string;
    formatNumber?: (value: number, options?: Intl.NumberFormatOptions) => string;
    formatDate?: (value: Date | string | number) => string;
    formatTime?: (value: Date | string | number) => string;
    formatPercent?: (value: number, maximumFractionDigits?: number) => string;
  };
}

export interface ToolExecutionResponse {
  result?: AssistantToolResult;
  error?: string;
}

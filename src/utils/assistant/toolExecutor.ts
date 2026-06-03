import type { AssistantProfile } from '../../data/assistantProfiles';
import type { AssistantToolRegistryItem } from '../../data/toolRegistry';
import { extractAssistantParams } from './parameterExtractor';
import { localAssistantToolHandlers } from './localToolHandlers';
import { assistantText } from './languageDetector';
import type { AssistantToolResult, ToolExecutionRequest } from './types';

export function executeAssistantTool(message: string, tool: AssistantToolRegistryItem, assistant: AssistantProfile, localeContext?: ToolExecutionRequest['localeContext']): AssistantToolResult {
  const language = localeContext?.language || 'en';
  const generatedAt = new Date().toISOString();
  if (tool.requiresApi && !tool.localExecutable) {
    return {
      id: `tool-${Date.now()}`,
      toolId: tool.id,
      toolName: tool.name,
      handlerName: tool.handlerName,
      route: tool.route,
      success: false,
      title: `${tool.name} ${assistantText('assistant.apiRequired', language)}`,
      summary: assistantText('assistant.apiRequired', language),
      inputSummary: message,
      mainResult: assistantText('assistant.apiRequired', language),
      breakdown: [{ label: assistantText('assistant.requiredSetup', language), value: tool.requiresApi ? 'Backend/API endpoint and keys in backend .env' : 'Not required' }],
      warnings: [assistantText('assistant.noFakeResult', language)],
      text: `${assistantText('assistant.apiRequired', language)} ${assistantText('assistant.noFakeResult', language)}`,
      generatedAt,
      language,
      currency: localeContext?.currency,
      locale: localeContext?.locale,
    };
  }
  const handler = localAssistantToolHandlers[tool.handlerName];
  if (!handler) {
    return {
      id: `tool-${Date.now()}`,
      toolId: tool.id,
      toolName: tool.name,
      handlerName: tool.handlerName,
      route: tool.route,
      success: false,
      title: assistantText('assistant.toolFound', language),
      summary: assistantText('assistant.toolFoundSummary', language, { toolName: tool.name }),
      inputSummary: message,
      mainResult: `Open ${tool.name}`,
      breakdown: [{ label: 'Tool', value: tool.name }, { label: 'Route', value: tool.route }],
      warnings: [assistantText('assistant.toolNotLocal', language)],
      text: assistantText('assistant.toolFoundSummary', language, { toolName: tool.name }),
      generatedAt,
      language,
      currency: localeContext?.currency,
      locale: localeContext?.locale,
    };
  }
  const params = extractAssistantParams(message, tool.handlerName);
  try {
    return handler({ message, tool, params, assistant, localeContext });
  } catch (error) {
    return {
      id: `tool-${Date.now()}`,
      toolId: tool.id,
      toolName: tool.name,
      handlerName: tool.handlerName,
      route: tool.route,
      success: false,
      title: assistantText('assistant.executionError', language),
      summary: error instanceof Error ? error.message : 'Tool execution failed.',
      inputSummary: message,
      mainResult: assistantText('assistant.validInputs', language),
      breakdown: [],
      warnings: [assistantText('assistant.requiredDetails', language)],
      text: error instanceof Error ? error.message : 'Tool execution failed.',
      generatedAt,
      language,
      currency: localeContext?.currency,
      locale: localeContext?.locale,
    };
  }
}

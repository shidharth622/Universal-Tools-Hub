import type { AssistantMessage, AssistantToolResult } from './types';
import type { AssistantProfile } from '../../data/assistantProfiles';

const backendUrl = (((import.meta as any).env?.VITE_BACKEND_URL as string | undefined) || '').replace(/\/$/, '');
const backendDisabled = ((import.meta as any).env?.VITE_ASSISTANT_BACKEND_ENABLED as string | undefined) === 'false';

function endpoint(path: string) {
  return backendUrl ? `${backendUrl}${path}` : path;
}

export function isAssistantBackendConfigured() {
  return !backendDisabled;
}

export async function postAssistantChat(input: {
  message: string;
  assistant: AssistantProfile;
  selectedAssistant?: AssistantProfile;
  history: AssistantMessage[];
  chatHistory?: AssistantMessage[];
  userPreferences?: Record<string, unknown>;
  pageContext: Record<string, unknown>;
}) {
  const res = await fetch(endpoint('/api/assistant/chat'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) throw data;
  return data as { configured: boolean; text: string; toolResult?: AssistantToolResult };
}

export async function postAssistantToolCall(input: { handlerName: string; params: Record<string, unknown>; localeContext?: Record<string, unknown>; userPreferences?: Record<string, unknown> }) {
  const res = await fetch(endpoint('/api/assistant/tool-call'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) throw data;
  return data;
}

export const assistantAIConfig = {
  enabled: (((import.meta as any).env?.VITE_SMART_ASSISTANT_AI_ENABLED as string | undefined) || 'false') === 'true',
  provider: ((import.meta as any).env?.VITE_SMART_ASSISTANT_AI_PROVIDER as string | undefined) || '',
  apiEndpoint: ((import.meta as any).env?.VITE_SMART_ASSISTANT_AI_ENDPOINT as string | undefined) || '',
  timeoutMs: 3000,
  useLocalFallback: true,
};

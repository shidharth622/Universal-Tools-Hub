import { useAssistantContext } from './useAssistantContext';

export function useCurrentTool() {
  return useAssistantContext().currentTool;
}

import { useAssistantContext } from './useAssistantContext';
import { useLocalSuggestions } from './useLocalSuggestions';

export function useToolSuggestions() {
  const context = useAssistantContext();
  return useLocalSuggestions(context);
}

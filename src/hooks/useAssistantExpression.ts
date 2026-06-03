import { useAssistantReactionCombo } from './useAssistantReactionCombo';

export function useAssistantExpression(comboId?: string) {
  return useAssistantReactionCombo(comboId).expression;
}

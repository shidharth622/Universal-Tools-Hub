import { useAssistantReactionCombo } from './useAssistantReactionCombo';

export function useAssistantEmotion(comboId?: string) {
  const { expression, combo } = useAssistantReactionCombo(comboId);
  return {
    emotion: expression.family,
    priority: combo.priority,
    label: expression.label,
  };
}

import { useAssistantReactionCombo } from './useAssistantReactionCombo';

export function useAssistantGesture(comboId?: string) {
  const { pose, combo } = useAssistantReactionCombo(comboId);
  return {
    gesture: pose.family,
    priority: combo.priority,
    label: pose.label,
  };
}

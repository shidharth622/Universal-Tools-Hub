import { useAssistantReactionCombo } from './useAssistantReactionCombo';

export function useAssistantPose(comboId?: string) {
  return useAssistantReactionCombo(comboId).pose;
}

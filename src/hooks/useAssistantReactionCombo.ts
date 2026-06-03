import { useMemo } from 'react';
import { getAssistantPose } from '../config/assistantBodyLanguage';
import { getAssistantExpression } from '../config/assistantExpressions';
import { getAssistantReactionCombo } from '../config/assistantReactionCombos';

export function useAssistantReactionCombo(comboId?: string) {
  return useMemo(() => {
    const combo = getAssistantReactionCombo(comboId);
    return {
      combo,
      expression: getAssistantExpression(combo.expression),
      pose: getAssistantPose(combo.pose),
    };
  }, [comboId]);
}

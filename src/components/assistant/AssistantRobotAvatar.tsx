import { Sparkles } from 'lucide-react';
import { assistantConfig } from '../../config/assistantConfig';
import { getAssistantExpression } from '../../config/assistantExpressions';
import { getAssistantPose } from '../../config/assistantBodyLanguage';
import { getAssistantReactionCombo } from '../../config/assistantReactionCombos';
import { usePointerTracking } from '../../hooks/usePointerTracking';
import useReducedMotion from '../../hooks/useReducedMotion';
import AssistantBodyLanguage from './AssistantBodyLanguage';
import AssistantFaceExpression from './AssistantFaceExpression';

export default function AssistantRobotAvatar({
  expressionId,
  poseId,
  comboId,
  compact = false,
  onClick,
}: {
  expressionId: string;
  poseId: string;
  comboId: string;
  compact?: boolean;
  onClick?: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const pointer = usePointerTracking(!reducedMotion && assistantConfig.performanceMode !== 'light');
  const combo = getAssistantReactionCombo(assistantConfig.showReactionCombos ? comboId : 'idle-assistant');
  const expression = getAssistantExpression(assistantConfig.showExpressions ? (expressionId || combo.expressionId || combo.expression) : 'neutral-calm');
  const pose = getAssistantPose(assistantConfig.showBodyLanguage ? (poseId || combo.poseId || combo.pose) : 'idle-breathing');

  return (
    <div
      className={[
        'assistant-robot-mascot-avatar',
        'smart-robot-avatar',
        compact ? 'assistant-robot-mascot-avatar--compact' : '',
        `assistant-emotion-engine--${expression.family}`,
        `assistant-gesture-controller--${pose.family}`,
        `reaction-${combo.id}`,
        `expression-${expression.id}`,
        `pose-${pose.id}`,
      ].filter(Boolean).join(' ')}
      style={pointer.style}
    >
      <span className="assistant-robot-mascot-avatar__glow" aria-hidden="true" />
      <button
        type="button"
        className="smart-robot-avatar__button smart-robot-avatar"
        onClick={event => {
          event.stopPropagation();
          onClick?.();
        }}
        aria-label="Open smart assistant"
        {...pointer.bind}
      >
        <span className="smart-robot-avatar__halo" aria-hidden="true" />
        <span className="smart-robot-avatar__antenna" aria-hidden="true">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
        <span className="smart-robot-avatar__head">
          <AssistantFaceExpression expressionId={expression.id} />
        </span>
        <AssistantBodyLanguage poseId={pose.id} />
      </button>
    </div>
  );
}

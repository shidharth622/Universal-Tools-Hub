import { getAssistantExpression } from '../../config/assistantExpressions';

export default function AssistantFaceExpression({ expressionId }: { expressionId: string }) {
  const expression = getAssistantExpression(expressionId);

  return (
    <div className={`smart-face smart-face--${expression.family} ${expression.faceClass} expression-${expression.id}`} aria-hidden="true">
      <span className={`smart-face__brow smart-face__brow--left ${expression.eyebrowClass || ''}`} />
      <span className={`smart-face__brow smart-face__brow--right ${expression.eyebrowClass || ''}`} />
      <span className={`smart-face__eye smart-face__eye--left ${expression.eyeClass}`} />
      <span className={`smart-face__eye smart-face__eye--right ${expression.eyeClass}`} />
      <span className={`smart-face__mouth ${expression.mouthClass}`} />
      <span className="smart-face__cheek smart-face__cheek--left" />
      <span className="smart-face__cheek smart-face__cheek--right" />
    </div>
  );
}

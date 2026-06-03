import type { ReactNode } from 'react';
import { getAssistantExpression } from '../../config/assistantExpressions';

export default function AssistantEmotionEngine({
  expressionId,
  children,
}: {
  expressionId: string;
  children: ReactNode;
}) {
  const expression = getAssistantExpression(expressionId);
  return (
    <div className={`assistant-emotion-engine assistant-emotion-engine--${expression.family}`} data-expression={expression.id}>
      {children}
    </div>
  );
}

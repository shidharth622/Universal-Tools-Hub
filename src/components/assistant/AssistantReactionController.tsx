import type { ReactNode } from 'react';
import { getAssistantReaction } from '../../config/getAssistantReaction';

export default function AssistantReactionController({
  comboId,
  context,
  children,
}: {
  comboId?: string;
  context?: Parameters<typeof getAssistantReaction>[0];
  children: ReactNode;
}) {
  const reaction = getAssistantReaction({
    ...(context || {}),
    forceComboId: comboId,
    aiSuggestedComboId: comboId,
  });

  return (
    <div className={`assistant-reaction-controller reaction-${reaction.combo.id}`} data-reaction={reaction.combo.id}>
      {children}
    </div>
  );
}

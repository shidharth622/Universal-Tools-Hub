import type { ReactNode } from 'react';
import { getAssistantPose } from '../../config/assistantBodyLanguage';

export default function AssistantGestureController({
  poseId,
  children,
}: {
  poseId: string;
  children: ReactNode;
}) {
  const pose = getAssistantPose(poseId);
  return (
    <div className={`assistant-gesture-controller assistant-gesture-controller--${pose.family}`} data-pose={pose.id}>
      {children}
    </div>
  );
}

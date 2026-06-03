import { assistantBodyPoses } from '../../config/assistantBodyLanguage';

export default function AssistantPoseConfig() {
  return <span className="sr-only">{assistantBodyPoses.length} assistant body language poses configured.</span>;
}

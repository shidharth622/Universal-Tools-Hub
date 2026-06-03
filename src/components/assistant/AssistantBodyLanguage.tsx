import { getAssistantPose } from '../../config/assistantBodyLanguage';

export default function AssistantBodyLanguage({ poseId }: { poseId: string }) {
  const pose = getAssistantPose(poseId);

  return (
    <div className={`smart-body smart-body--${pose.family} ${pose.bodyClass} ${pose.motionClass} pose-${pose.id}`} aria-hidden="true">
      <span className="smart-body__neck" />
      <span className="smart-body__torso">
        <span className="smart-body__core" />
        <span className="smart-body__badge" />
      </span>
      <span className={`smart-body__arm smart-body__arm--left ${pose.armClass || ''}`}>
        <span className={`smart-body__hand ${pose.handClass || ''}`} />
      </span>
      <span className={`smart-body__arm smart-body__arm--right ${pose.armClass || ''}`}>
        <span className={`smart-body__hand ${pose.handClass || ''}`} />
      </span>
    </div>
  );
}

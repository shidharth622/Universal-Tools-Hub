export default function AssistantReducedMotionFallback({ active }: { active: boolean }) {
  if (!active) return null;
  return <span className="sr-only">Reduced motion is enabled. Large assistant animations are simplified.</span>;
}

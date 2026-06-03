import { X } from 'lucide-react';

interface RobotSpeechBubbleProps {
  message: string;
  visible: boolean;
  onDismiss: () => void;
}

export default function RobotSpeechBubble({
  message,
  visible,
  onDismiss,
}: RobotSpeechBubbleProps) {
  if (!visible) return null;

  return (
    <div className="robot-speech-bubble" role="status" aria-live="polite">
      <span>{message}</span>
      <button
        type="button"
        onClick={event => {
          event.stopPropagation();
          onDismiss();
        }}
        aria-label="Hide robot tip"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}

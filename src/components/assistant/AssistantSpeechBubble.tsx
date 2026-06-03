import { X } from 'lucide-react';

export default function AssistantSpeechBubble({
  message,
  hidden = false,
  onClose,
}: {
  message: string;
  hidden?: boolean;
  onClose?: () => void;
}) {
  if (hidden || !message) return null;

  return (
    <div className="robot-speech-bubble floating-robot-speech-bubble" role="status" aria-live="polite">
      <span>{message}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Hide assistant message">
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

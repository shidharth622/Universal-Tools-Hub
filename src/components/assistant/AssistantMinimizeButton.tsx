import { Minus, X } from 'lucide-react';

export default function AssistantMinimizeButton({
  onMinimize,
  onClose,
}: {
  onMinimize: () => void;
  onClose: () => void;
}) {
  return (
    <div className="assistant-window-actions">
      <button type="button" onClick={onMinimize} aria-label="Minimize smart assistant">
        <Minus className="h-4 w-4" />
      </button>
      <button type="button" onClick={onClose} aria-label="Close smart assistant">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

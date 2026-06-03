import { useRef, type CSSProperties } from 'react';
import {
  ArrowRight,
  Bot,
  Calculator,
  CircleDollarSign,
  ExternalLink,
  FileText,
  Grid2X2,
  Image as ImageIcon,
  MessageCircle,
  Search,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { AssistantSuggestionIcon, AssistantSuggestionItem } from '../../data/assistantSuggestions';

const iconMap: Record<AssistantSuggestionIcon, LucideIcon> = {
  file: FileText,
  image: ImageIcon,
  search: Search,
  sparkles: Sparkles,
  currency: CircleDollarSign,
  calculator: Calculator,
  grid: Grid2X2,
  premium: Sparkles,
  bot: Bot,
  zap: Zap,
};

export default function AssistantBubble({
  id,
  title,
  message,
  stateMessage,
  suggestions,
  open,
  onClose,
  onSelectSuggestion,
  onSearch,
  onAskAI,
  onInteractionChange,
  className = '',
  style,
}: {
  id: string;
  title: string;
  message: string;
  stateMessage: string;
  suggestions: AssistantSuggestionItem[];
  open: boolean;
  onClose: () => void;
  onSelectSuggestion: (suggestion: AssistantSuggestionItem) => void;
  onSearch: () => void;
  onAskAI: () => void;
  onInteractionChange?: (active: boolean) => void;
  className?: string;
  style?: CSSProperties;
}) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  if (!open) return null;

  return (
    <section
      id={id}
      className={['global-assistant-bubble', className].filter(Boolean).join(' ')}
      style={style}
      role="dialog"
      aria-modal="false"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onPointerEnter={() => onInteractionChange?.(true)}
      onPointerLeave={() => onInteractionChange?.(false)}
      onFocus={() => onInteractionChange?.(true)}
      onBlur={() => onInteractionChange?.(false)}
    >
      <div className="global-assistant-bubble__header">
        <div>
          <span className="global-assistant-bubble__kicker">
            <Sparkles className="h-3.5 w-3.5" />
            Global AI assistant
          </span>
          <h2 id={`${id}-title`}>{title}</h2>
        </div>
        <button ref={closeRef} type="button" className="global-assistant-bubble__close" onClick={onClose} aria-label="Close AI assistant">
          <X className="h-4 w-4" />
        </button>
      </div>

      <p id={`${id}-description`} className="global-assistant-bubble__message">{message}</p>
      <p className="global-assistant-bubble__state">{stateMessage}</p>

      <div className="global-assistant-bubble__suggestions" aria-label="Assistant suggestions">
        {suggestions.map((suggestion, index) => {
          const Icon = iconMap[suggestion.icon] || Sparkles;
          return (
            <button
              key={suggestion.id}
              type="button"
              className="global-assistant-bubble__suggestion"
              style={{ '--suggestion-delay': `${index * 45}ms` } as CSSProperties}
              onClick={() => onSelectSuggestion(suggestion)}
            >
              <span className="global-assistant-bubble__suggestion-icon" aria-hidden="true">
                <Icon className="h-4 w-4" />
              </span>
              <span className="global-assistant-bubble__suggestion-copy">
                <span className="global-assistant-bubble__suggestion-title">
                  {suggestion.title}
                  {suggestion.badge && <span>{suggestion.badge}</span>}
                </span>
                <span className="global-assistant-bubble__suggestion-description">{suggestion.description}</span>
              </span>
              <ExternalLink className="global-assistant-bubble__suggestion-arrow h-3.5 w-3.5" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <div className="global-assistant-bubble__actions">
        <button type="button" onClick={onSearch}>
          <Search className="h-4 w-4" />
          <span>Search any tool</span>
        </button>
        <button type="button" onClick={onAskAI}>
          <MessageCircle className="h-4 w-4" />
          <span>Ask AI Assistant</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}

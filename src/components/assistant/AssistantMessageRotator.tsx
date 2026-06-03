import { useEffect, useMemo, useState } from 'react';
import { assistantConfig } from '../../config/assistantConfig';
import { assistantMessages } from '../../config/assistantMessages';
import type { SmartAssistantContext, SmartAssistantSuggestion } from './assistantSmartTypes';
import AssistantSpeechBubble from './AssistantSpeechBubble';

function messageContext(context: SmartAssistantContext) {
  if (context.pageType === 'tool-detail') return 'tool';
  if (context.pageType === 'category') return 'category';
  if (context.pageType === 'search') return 'search';
  if (context.pageType === 'dashboard') return 'dashboard';
  if (context.pageType === 'admin') return 'admin';
  return 'home';
}

export default function AssistantMessageRotator({
  context,
  suggestion,
  paused,
}: {
  context: SmartAssistantContext;
  suggestion: SmartAssistantSuggestion;
  paused: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const messages = useMemo(() => {
    const scoped = assistantMessages.filter(message => message.context === messageContext(context));
    return [suggestion.message, ...scoped.map(message => message.message)].filter(Boolean).slice(0, 4);
  }, [context, suggestion.message]);

  useEffect(() => {
    setIndex(0);
    setDismissed(false);
  }, [messages.join('|')]);

  useEffect(() => {
    if (!assistantConfig.messageRotation || paused || dismissed || messages.length < 2) return undefined;
    const id = window.setInterval(() => setIndex(current => (current + 1) % messages.length), assistantConfig.messageIntervalMs);
    return () => window.clearInterval(id);
  }, [dismissed, messages.length, paused]);

  return (
    <AssistantSpeechBubble
      message={messages[index] || suggestion.message}
      hidden={dismissed}
      onClose={() => setDismissed(true)}
    />
  );
}

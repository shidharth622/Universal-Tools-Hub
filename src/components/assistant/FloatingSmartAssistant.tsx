import { useEffect, useMemo, useRef, useState } from 'react';
import { MessageCircle, RotateCcw, Sparkles } from 'lucide-react';
import { assistantConfig } from '../../config/assistantConfig';
import { assistantReactionCombos, getAssistantReactionCombo } from '../../config/assistantReactionCombos';
import { getAssistantReaction } from '../../config/getAssistantReaction';
import { useAssistantVisibility } from '../../hooks/useAssistantVisibility';
import useReducedMotion from '../../hooks/useReducedMotion';
import { useSmartSuggestions } from '../../hooks/useSmartSuggestions';
import type { useAIAssistant } from '../../hooks/useAIAssistant';
import AssistantAnimationFallback from './AssistantAnimationFallback';
import AssistantChatWindow from './AssistantChatWindow';
import AssistantExpressionConfig from './AssistantExpressionConfig';
import AssistantMessageRotator from './AssistantMessageRotator';
import AssistantMinimizeButton from './AssistantMinimizeButton';
import AssistantMobileDrawer from './AssistantMobileDrawer';
import AssistantPerformanceController from './AssistantPerformanceController';
import AssistantPoseConfig from './AssistantPoseConfig';
import AssistantReactionCombos from './AssistantReactionCombos';
import AssistantReactionController from './AssistantReactionController';
import AssistantRobotAvatar from './AssistantRobotAvatar';
import AssistantReducedMotionFallback from './AssistantReducedMotionFallback';
import AssistantSuggestionPanel from './AssistantSuggestionPanel';

type AssistantHook = ReturnType<typeof useAIAssistant>;

export default function FloatingSmartAssistant({
  assistant,
  hideWhenAssistantPage = false,
  robotAssistantEnabled = true,
}: {
  assistant: AssistantHook;
  hideWhenAssistantPage?: boolean;
  robotAssistantEnabled?: boolean;
}) {
  const visibility = useAssistantVisibility();
  const reducedMotion = useReducedMotion();
  const smart = useSmartSuggestions(assistant, assistantConfig.useAI);
  const [activeTab, setActiveTab] = useState<'suggestions' | 'chat'>('suggestions');
  const [hovering, setHovering] = useState(false);
  const [comboOverrideId, setComboOverrideId] = useState<string | null>(null);
  const [suggestionOverride, setSuggestionOverride] = useState<Partial<ReturnType<typeof useSmartSuggestions>['suggestion']> | null>(null);
  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!comboOverrideId) return undefined;
    const id = window.setTimeout(() => setComboOverrideId(null), 1600);
    return () => window.clearTimeout(id);
  }, [comboOverrideId]);

  useEffect(() => {
    if (!suggestionOverride) return undefined;
    const id = window.setTimeout(() => setSuggestionOverride(null), 1600);
    return () => window.clearTimeout(id);
  }, [suggestionOverride]);

  useEffect(() => {
    if (visibility.open) setActiveTab('suggestions');
  }, [visibility.open]);

  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches;
  const activeSuggestion = useMemo(() => ({
    ...smart.suggestion,
    ...suggestionOverride,
  }), [smart.suggestion, suggestionOverride]);

  const activeReaction = useMemo(() => {
    if (comboOverrideId) {
      return getAssistantReaction({
        ...smart.context,
        relatedToolsCount: activeSuggestion.relatedTools.length,
        isAIAvailable: smart.ai.available,
        isMobile,
        forceComboId: comboOverrideId,
        errorState: Boolean(smart.ai.error),
        resultState: smart.ai.loading || assistant.loading ? 'loading' : smart.context.noSearchResults ? 'warning' : 'info',
      });
    }

    return smart.reaction;
  }, [activeSuggestion.relatedTools.length, assistant.loading, comboOverrideId, isMobile, smart.ai.available, smart.ai.error, smart.ai.loading, smart.context, smart.reaction]);

  const activeComboId = activeReaction.combo.id;
  const expressionId = assistantConfig.showExpressions ? activeReaction.expression.id : 'neutral-calm';
  const poseId = assistantConfig.showBodyLanguage ? activeReaction.pose.id : 'idle-breathing';

  const getRandomComboId = (exclude?: string) => {
    const combos = assistantReactionCombos.filter(combo => combo.id !== exclude);
    return combos[Math.floor(Math.random() * combos.length)]?.id || activeComboId;
  };

  const openAssistant = () => {
    setSuggestionOverride(null);
    setComboOverrideId(null);
    visibility.openAssistant();
    setActiveTab('suggestions');
  };

  const handleAvatarTap = () => {
    if (tapTimerRef.current) {
      window.clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
      openAssistant();
      setActiveTab('chat');
      return;
    }

    tapTimerRef.current = window.setTimeout(() => {
      tapTimerRef.current = null;
      const newComboId = getRandomComboId(activeComboId);
      const combo = getAssistantReactionCombo(newComboId);
      setComboOverrideId(newComboId);
      setSuggestionOverride({
        source: 'local',
        aiUsed: false,
        message: combo.message || 'Nice. I changed my reaction for this tool state.',
        tips: [
          'Tap again quickly to open the AI assistant.',
          'You can also keep exploring the tool suggestions.',
        ],
        promotion: 'Robot reactions updated for a fresh suggestion.',
        relatedTools: activeSuggestion.relatedTools,
        popularTools: activeSuggestion.popularTools,
        nextActions: activeSuggestion.nextActions,
        combo: combo.id,
        expression: combo.expressionId || combo.expression,
        pose: combo.poseId || combo.pose,
      });
    }, 250);
  };

  if (!assistantConfig.enabled || hideWhenAssistantPage) return null;

  const avatar = (
    <AssistantRobotAvatar
      expressionId={expressionId}
      poseId={poseId}
      comboId={activeComboId}
      compact={!visibility.open}
      onClick={handleAvatarTap}
    />
  );

  return (
    <AssistantPerformanceController>
      <AssistantReactionController comboId={activeComboId}>
        <div
          className={`floating-smart-assistant ${visibility.open ? 'floating-smart-assistant--open' : ''} ${visibility.minimized ? 'floating-smart-assistant--minimized' : ''} ${robotAssistantEnabled ? '' : 'floating-smart-assistant--robot-off'}`}
          onPointerEnter={() => setHovering(true)}
          onPointerLeave={() => setHovering(false)}
          data-reaction={activeComboId}
        >
          <AssistantExpressionConfig />
          <AssistantPoseConfig />
          <AssistantReactionCombos />
          <AssistantReducedMotionFallback active={reducedMotion} />
          <AssistantAnimationFallback />

          {!visibility.open && !visibility.minimized && assistantConfig.showSpeechBubble && robotAssistantEnabled && (
            <AssistantMessageRotator context={smart.context} suggestion={activeSuggestion} paused={hovering} />
          )}

          {!visibility.open && (
            <div className={`floating-smart-assistant__launcher ${robotAssistantEnabled ? '' : 'floating-smart-assistant__launcher--robot-off'}`}>
              <button
                type="button"
                className="floating-smart-assistant__mini"
                onClick={openAssistant}
                aria-label="Open AI assistant"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>AI Assistant</span>
              </button>
              {robotAssistantEnabled ? (
                <div className="floating-smart-assistant__launcher-row">
                  {avatar}
                  {visibility.minimized && (
                    <button
                      type="button"
                      className="floating-smart-assistant__restore"
                      onClick={() => visibility.setMinimized(false)}
                      aria-label="Restore smart assistant"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          )}

          {visibility.open && (
            <AssistantMobileDrawer open={visibility.open}>
              <div className="floating-smart-assistant__panel" role="dialog" aria-modal="false" aria-labelledby="smart-assistant-title">
                <div className="floating-smart-assistant__header">
                  <div className="floating-smart-assistant__identity">
                    {avatar}
                    <div>
                      <span className="assistant-panel-kicker">
                        <Sparkles className="h-3.5 w-3.5" />
                        {activeSuggestion.aiUsed ? 'AI enhanced' : 'Local smart guide'}
                      </span>
                      <h2 id="smart-assistant-title">{assistant.selectedAssistant.name}</h2>
                      <p>{activeReaction.expression.name} + {activeReaction.pose.name}</p>
                    </div>
                  </div>
                  <AssistantMinimizeButton
                    onMinimize={() => {
                      setComboOverrideId('user-minimizes-assistant');
                      visibility.setMinimized(true);
                      visibility.closeAssistant();
                    }}
                    onClose={() => {
                      setComboOverrideId('user-closes-assistant');
                      visibility.closeAssistant();
                    }}
                  />
                </div>

                <div className="floating-smart-assistant__tabs" role="tablist" aria-label="Assistant views">
                  <button type="button" className={activeTab === 'suggestions' ? 'is-active' : ''} onClick={() => setActiveTab('suggestions')}>
                    <Sparkles className="h-4 w-4" />
                    Suggestions
                  </button>
                  <button type="button" className={activeTab === 'chat' ? 'is-active' : ''} onClick={() => setActiveTab('chat')}>
                    <MessageCircle className="h-4 w-4" />
                    Chat
                  </button>
                </div>

                <div className="floating-smart-assistant__content">
                  {activeTab === 'suggestions' ? (
                    <AssistantSuggestionPanel
                      assistant={assistant}
                      context={smart.context}
                      suggestion={activeSuggestion}
                      aiLoading={smart.ai.loading}
                      aiAvailable={smart.ai.available}
                      aiError={smart.ai.error}
                      onChatOpen={() => setActiveTab('chat')}
                    />
                  ) : (
                    <div className="floating-smart-assistant__chat">
                      <AssistantChatWindow assistant={assistant} mode="widget" />
                    </div>
                  )}
                </div>
              </div>
            </AssistantMobileDrawer>
          )}
        </div>
      </AssistantReactionController>
    </AssistantPerformanceController>
  );
}

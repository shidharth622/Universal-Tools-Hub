import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  robotMascotConfig,
  robotMascotMessages,
  type RobotMascotPerformanceMode,
  type RobotMascotVariant,
} from '../../config/robotMascotConfig';
import usePointerPosition from '../../hooks/usePointerPosition';
import useReducedMotion from '../../hooks/useReducedMotion';
import PointerGlow from './PointerGlow';
import RobotFallback, { type RobotReaction } from './RobotFallback';
import RobotSpeechBubble from './RobotSpeechBubble';
import SafeMotionWrapper from './SafeMotionWrapper';

interface InteractiveRobotMascotProps {
  variant?: RobotMascotVariant;
  enabled?: boolean;
  useSpline?: boolean;
  splineSceneUrl?: string;
  showSpeechBubble?: boolean;
  className?: string;
  performanceMode?: RobotMascotPerformanceMode;
}

type AttentionPoint = {
  x: number;
  y: number;
  expiresAt: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const getElementCenter = (element: Element): AttentionPoint => {
  const rect = element.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    expiresAt: Date.now() + 1800,
  };
};

export default function InteractiveRobotMascot({
  variant = 'hero',
  enabled = robotMascotConfig.enabled,
  useSpline = robotMascotConfig.useSpline,
  splineSceneUrl = robotMascotConfig.splineSceneUrl,
  showSpeechBubble = robotMascotConfig.showSpeechBubble,
  className = '',
  performanceMode = robotMascotConfig.performanceMode,
}: InteractiveRobotMascotProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reactionTimerRef = useRef<number | null>(null);
  const attentionTimerRef = useRef<number | null>(null);
  const lastCueRef = useRef({ key: '', at: 0 });
  const pointer = usePointerPosition(enabled);
  const reducedMotion = useReducedMotion();
  const [autoLightMode, setAutoLightMode] = useState(false);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [glow, setGlow] = useState({ x: 50, y: 50 });
  const [reaction, setReaction] = useState<RobotReaction>('idle');
  const [message, setMessage] = useState(robotMascotMessages.firstLoad);
  const [bubbleVisible, setBubbleVisible] = useState(showSpeechBubble);
  const [attentionPoint, setAttentionPoint] = useState<AttentionPoint | null>(null);

  const resolvedPerformanceMode = useMemo<RobotMascotPerformanceMode>(() => {
    if (performanceMode !== 'auto') return performanceMode;
    return autoLightMode || pointer.isTouch ? 'light' : 'full';
  }, [autoLightMode, performanceMode, pointer.isTouch]);

  const splineRequestedButUsingFallback = Boolean(useSpline && splineSceneUrl && resolvedPerformanceMode === 'full');

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;

    const update = () => {
      const lowPowerDevice = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
      setAutoLightMode(mediaQuery.matches || Boolean(connection?.saveData) || lowPowerDevice);
    };

    update();
    mediaQuery.addEventListener('change', update);
    return () => mediaQuery.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    setBubbleVisible(showSpeechBubble);
  }, [showSpeechBubble]);

  useEffect(() => {
    if (!enabled) return undefined;

    const timer = window.setTimeout(() => {
      setReaction('wave');
      setMessage(robotMascotMessages.firstLoad);
      if (showSpeechBubble) setBubbleVisible(true);
    }, 250);

    const idleTimer = window.setTimeout(() => setReaction('idle'), 2200);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(idleTimer);
    };
  }, [enabled, showSpeechBubble]);

  useEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const targetPoint = attentionPoint && attentionPoint.expiresAt > Date.now()
      ? attentionPoint
      : pointer;
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const nextLookX = clamp((targetPoint.x - centerX) / Math.max(rect.width * 0.55, 1), -1, 1);
    const nextLookY = clamp((targetPoint.y - centerY) / Math.max(rect.height * 0.55, 1), -1, 1);
    const nextGlowX = clamp(((targetPoint.x - rect.left) / Math.max(rect.width, 1)) * 100, 8, 92);
    const nextGlowY = clamp(((targetPoint.y - rect.top) / Math.max(rect.height, 1)) * 100, 8, 92);

    setLook({ x: nextLookX, y: nextLookY });
    setGlow({ x: nextGlowX, y: nextGlowY });
  }, [attentionPoint, enabled, pointer.x, pointer.y]);

  const focusOnElement = useCallback((element: Element | null, duration = 1800) => {
    if (!element) return;

    const point = getElementCenter(element);
    point.expiresAt = Date.now() + duration;
    setAttentionPoint(point);

    if (attentionTimerRef.current) window.clearTimeout(attentionTimerRef.current);
    attentionTimerRef.current = window.setTimeout(() => setAttentionPoint(null), duration);
  }, []);

  const triggerReaction = useCallback((
    nextReaction: RobotReaction,
    nextMessage: string,
    sourceElement?: Element | null,
    duration = 1600,
  ) => {
    if (!enabled) return;

    const key = `${nextReaction}:${nextMessage}`;
    const now = Date.now();
    if (lastCueRef.current.key === key && now - lastCueRef.current.at < 900) return;
    lastCueRef.current = { key, at: now };

    setReaction(nextReaction);
    setMessage(nextMessage);
    if (showSpeechBubble) setBubbleVisible(true);
    focusOnElement(sourceElement || null, duration);

    if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
    reactionTimerRef.current = window.setTimeout(() => setReaction('idle'), duration);
  }, [enabled, focusOnElement, showSpeechBubble]);

  useEffect(() => {
    if (!enabled) return undefined;

    const getCue = (target: Element | null) => {
      if (!target) return null;
      if (target.closest('.interactive-robot-mascot')) return null;

      const searchElement = target.closest('.luxe-search-shell, .search-3d, [data-robot-cue="search"]');
      if (searchElement) {
        return {
          element: searchElement,
          message: robotMascotMessages.search,
          reaction: 'thinking' as RobotReaction,
          duration: 2200,
        };
      }

      const categoryElement = target.closest('.category-3d-item, [data-robot-cue="category"]');
      if (categoryElement) {
        return {
          element: categoryElement,
          message: robotMascotMessages.category,
          reaction: 'category' as RobotReaction,
          duration: 1700,
        };
      }

      const toolCardElement = target.closest('.tool-card, [data-robot-cue="tool-card"]');
      if (toolCardElement) {
        return {
          element: toolCardElement,
          message: robotMascotMessages.toolCard,
          reaction: 'card' as RobotReaction,
          duration: 1700,
        };
      }

      const heroCtaElement = target.closest('.luxe-hero button, [data-robot-cue="cta"]');
      if (heroCtaElement) {
        return {
          element: heroCtaElement,
          message: robotMascotMessages.cta,
          reaction: 'pointing' as RobotReaction,
          duration: 1700,
        };
      }

      return null;
    };

    const handlePointerOver = (event: PointerEvent) => {
      const cue = getCue(event.target as Element | null);
      if (!cue) return;
      triggerReaction(cue.reaction, cue.message, cue.element, cue.duration);
    };

    const handleFocusIn = (event: FocusEvent) => {
      const cue = getCue(event.target as Element | null);
      if (!cue) return;
      triggerReaction(cue.reaction, cue.message, cue.element, cue.duration);
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest('.interactive-robot-mascot')) return;

      const categoryElement = target?.closest('.category-3d-item, [data-robot-cue="category"]');
      if (categoryElement) {
        triggerReaction('category', robotMascotMessages.category, categoryElement, 1600);
        return;
      }

      const toolCardElement = target?.closest('.tool-card, [data-robot-cue="tool-card"]');
      if (toolCardElement) {
        triggerReaction('happy', robotMascotMessages.toolCard, toolCardElement, 1500);
        return;
      }

      const searchElement = target?.closest('.luxe-search-shell, .search-3d, [data-robot-cue="search"]');
      if (searchElement) {
        triggerReaction('thinking', robotMascotMessages.search, searchElement, 1900);
        return;
      }

      triggerReaction('tap', robotMascotMessages.tap, target, 1200);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setBubbleVisible(false);
    };

    document.addEventListener('pointerover', handlePointerOver, { passive: true });
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerover', handlePointerOver);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKeyDown);
      if (reactionTimerRef.current) window.clearTimeout(reactionTimerRef.current);
      if (attentionTimerRef.current) window.clearTimeout(attentionTimerRef.current);
    };
  }, [enabled, triggerReaction]);

  const handleRobotInteract = () => {
    const nextMessage = robotMascotMessages.idle[Math.floor(Date.now() / 1000) % robotMascotMessages.idle.length];
    triggerReaction('happy', nextMessage, containerRef.current, 1800);
  };

  if (!enabled) return null;

  const style = {
    '--robot-container-glow-x': `${glow.x}%`,
    '--robot-container-glow-y': `${glow.y}%`,
  } as CSSProperties;

  return (
    <SafeMotionWrapper
      className={`interactive-robot-mascot interactive-robot-mascot--${variant} ${className}`}
      enabled={!reducedMotion}
      style={style}
    >
      <div
        ref={containerRef}
        className="interactive-robot-mascot__inner"
        data-performance-mode={resolvedPerformanceMode}
        data-spline-fallback={splineRequestedButUsingFallback ? 'true' : undefined}
      >
        <PointerGlow active={!reducedMotion && reaction !== 'idle'} x={glow.x} y={glow.y} />
        <RobotSpeechBubble
          message={message}
          visible={showSpeechBubble && bubbleVisible}
          onDismiss={() => setBubbleVisible(false)}
        />
        <div className="interactive-robot-mascot__stage">
          <RobotFallback
            lookX={look.x}
            lookY={look.y}
            reaction={reaction}
            variant={variant}
            performanceMode={resolvedPerformanceMode}
            reducedMotion={reducedMotion}
            onInteract={handleRobotInteract}
          />
        </div>
      </div>
    </SafeMotionWrapper>
  );
}

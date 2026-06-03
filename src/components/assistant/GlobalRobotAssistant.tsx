import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Power } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { usePublicData } from '../../context/PublicDataContext';
import {
  buildGlobalAssistantSuggestions,
  type AssistantSuggestionItem,
} from '../../data/assistantSuggestions';
import {
  getRobotAssistantState,
  getRobotAssistantStateByStrategy,
  robotAssistantStateById,
} from '../../config/robotStates';
import useCurrentToolContext from '../../hooks/useCurrentToolContext';
import usePointerPosition from '../../hooks/usePointerPosition';
import useReducedMotion from '../../hooks/useReducedMotion';
import RobotFallback from '../ui/RobotFallback';
import AssistantBubble from './AssistantBubble';

const AUTO_PROMO_LAST_KEY = 'uthub_global_robot_assistant_last_promo';
const AUTO_PROMO_COUNT_KEY = 'uthub_global_robot_assistant_session_promos';
const AUTO_PROMO_GAP_MS = 12 * 60 * 1000;
const AUTO_PROMO_LIMIT_PER_SESSION = 2;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function readNumber(storage: Storage, key: string, fallback = 0) {
  try {
    const value = Number(storage.getItem(key));
    return Number.isFinite(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function canShowAutomaticPromotion() {
  try {
    const lastShown = readNumber(window.localStorage, AUTO_PROMO_LAST_KEY);
    const sessionCount = readNumber(window.sessionStorage, AUTO_PROMO_COUNT_KEY);
    return Date.now() - lastShown > AUTO_PROMO_GAP_MS && sessionCount < AUTO_PROMO_LIMIT_PER_SESSION;
  } catch {
    return false;
  }
}

function rememberAutomaticPromotion() {
  try {
    const sessionCount = readNumber(window.sessionStorage, AUTO_PROMO_COUNT_KEY);
    window.localStorage.setItem(AUTO_PROMO_LAST_KEY, String(Date.now()));
    window.sessionStorage.setItem(AUTO_PROMO_COUNT_KEY, String(sessionCount + 1));
  } catch {
    // Promotion memory is a nicety only; the assistant still works without storage.
  }
}

function isImportantInteractiveTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest([
    'a',
    'button',
    'input',
    'select',
    'textarea',
    'summary',
    'label',
    '[role="button"]',
    '[role="link"]',
    '[contenteditable="true"]',
    '.tool-card',
    '.category-3d-item',
    '.nav-3d-item',
    '.global-assistant-bubble',
    '.global-robot-assistant',
  ].join(',')));
}

function sectionLabel(element: Element) {
  const explicit = element.getAttribute('data-assistant-section');
  if (explicit) return explicit;
  const id = element.getAttribute('id');
  if (id) return id;
  const label = element.getAttribute('aria-label');
  if (label) return label;
  return element.className.toString();
}

function GlobalRobotAssistantLayer() {
  const bubbleId = useId();
  const layerRef = useRef<HTMLDivElement | null>(null);
  const autoCloseRef = useRef<number | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const tapResetTimerRef = useRef<number | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const [suggestionTicker, setSuggestionTicker] = useState(0);
  const [bubbleOpen, setBubbleOpen] = useState(false);
  const [bubbleHeld, setBubbleHeld] = useState(false);
  const [robotTapArmed, setRobotTapArmed] = useState(false);
  const [visibleSection, setVisibleSection] = useState('');
  const [isScrolling, setIsScrolling] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [bubbleStyle, setBubbleStyle] = useState<CSSProperties>({});
  const reducedMotion = useReducedMotion();
  const pointer = usePointerPosition(!reducedMotion);
  const assistantContext = useCurrentToolContext(visibleSection);
  const { navigateToCategory, navigateToPage, navigateToTool, setRobotAssistantEnabled } = useApp();
  const { aiAssistantSettings } = usePublicData();

  const suggestionResult = useMemo(
    () => buildGlobalAssistantSuggestions(assistantContext),
    [assistantContext],
  );

  const activeState = useMemo(() => {
    if (isScrolling && !bubbleOpen) {
      return robotAssistantStateById.get('scroll-react') || getRobotAssistantStateByStrategy(suggestionResult.strategy, tapCount);
    }
    if (bubbleOpen) return getRobotAssistantState(tapCount);
    return getRobotAssistantStateByStrategy(suggestionResult.strategy, tapCount);
  }, [bubbleOpen, isScrolling, suggestionResult.strategy, tapCount]);

  const look = useMemo(() => {
    if (reducedMotion || typeof window === 'undefined') return { x: 0, y: 0 };
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    return {
      x: clamp((pointer.x - centerX) / Math.max(window.innerWidth * 0.34, 1), -1, 1),
      y: clamp((pointer.y - centerY) / Math.max(window.innerHeight * 0.34, 1), -1, 1),
    };
  }, [pointer.x, pointer.y, reducedMotion]);

  const performanceMode = reducedMotion || pointer.isTouch ? 'light' : 'full';

  const updateBubbleStyle = useCallback(() => {
    if (typeof window === 'undefined' || isMobile) {
      setBubbleStyle({});
      return;
    }
    const rect = layerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const minTop = 78;
    const width = Math.min(380, Math.max(300, window.innerWidth - 32));
    const desiredMaxHeight = Math.min(620, Math.max(320, window.innerHeight * 0.62));
    const availableAboveRobot = Math.max(230, rect.top - minTop - 18);
    const maxHeight = Math.min(desiredMaxHeight, availableAboveRobot);
    const left = clamp(rect.left + rect.width / 2 - width / 2, 16, window.innerWidth - width - 16);
    const top = clamp(rect.top - maxHeight - 18, minTop, window.innerHeight - maxHeight - 16);
    setBubbleStyle({
      left,
      top,
      width,
      maxHeight,
      transform: 'none',
    });
  }, [isMobile]);

  const openAssistant = useCallback((source: 'tap' | 'auto' | 'background' = 'tap') => {
    setTapCount(count => count + 1);
    setBubbleHeld(false);
    setRobotTapArmed(false);
    if (tapResetTimerRef.current) window.clearTimeout(tapResetTimerRef.current);
    setBubbleOpen(true);
    if (source === 'auto') rememberAutomaticPromotion();
  }, []);

  const closeAssistant = useCallback(() => {
    setBubbleOpen(false);
    setBubbleHeld(false);
    setRobotTapArmed(false);
    if (tapResetTimerRef.current) window.clearTimeout(tapResetTimerRef.current);
  }, []);

  const performRobotPose = useCallback(() => {
    setTapCount(count => count + 1);
    setBubbleHeld(false);
    setRobotTapArmed(true);
    if (tapResetTimerRef.current) window.clearTimeout(tapResetTimerRef.current);
    tapResetTimerRef.current = window.setTimeout(() => {
      setRobotTapArmed(false);
    }, 6000);
  }, []);

  const handleRobotInteraction = useCallback(() => {
    if (!bubbleOpen && robotTapArmed) {
      openAssistant('tap');
      return;
    }
    performRobotPose();
  }, [bubbleOpen, openAssistant, performRobotPose, robotTapArmed]);

  const navigateByRoute = useCallback((route: string) => {
    const cleanRoute = route.split('?')[0].replace(/\/$/, '') || '/';
    const parts = cleanRoute.split('/').filter(Boolean);
    if (cleanRoute === '/') {
      navigateToPage('home');
      return;
    }
    if ((parts[0] === 'category' || parts[0] === 'categories') && parts[1]) {
      navigateToCategory(decodeURIComponent(parts[1]));
      return;
    }
    if ((parts[0] === 'tool' || parts[0] === 'tools') && parts[1]) {
      navigateToTool(decodeURIComponent(parts[1]));
      return;
    }
    navigateToPage(parts[0] || 'home');
  }, [navigateToCategory, navigateToPage, navigateToTool]);

  const selectSuggestion = useCallback((suggestion: AssistantSuggestionItem) => {
    closeAssistant();
    if (suggestion.toolId) {
      navigateToTool(suggestion.toolId);
      return;
    }
    if (suggestion.categoryId && suggestion.kind === 'category') {
      navigateToCategory(suggestion.categoryId);
      return;
    }
    navigateByRoute(suggestion.route);
  }, [closeAssistant, navigateByRoute, navigateToCategory, navigateToTool]);

  const openSearch = useCallback(() => {
    closeAssistant();
    navigateToPage('search');
  }, [closeAssistant, navigateToPage]);

  const openAIPage = useCallback(() => {
    closeAssistant();
    navigateToPage('ai-assistant');
  }, [closeAssistant, navigateToPage]);

  useEffect(() => {
    if (!bubbleOpen || bubbleHeld) return undefined;
    autoCloseRef.current = window.setTimeout(() => {
      setBubbleOpen(false);
    }, 10000);
    return () => {
      if (autoCloseRef.current) window.clearTimeout(autoCloseRef.current);
    };
  }, [bubbleHeld, bubbleOpen, tapCount]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 640px)');
    const update = () => setIsMobile(mediaQuery.matches);
    update();
    mediaQuery.addEventListener('change', update);
    return () => mediaQuery.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!bubbleOpen) return undefined;
    updateBubbleStyle();
    window.addEventListener('resize', updateBubbleStyle);
    return () => window.removeEventListener('resize', updateBubbleStyle);
  }, [bubbleOpen, updateBubbleStyle]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAssistant();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeAssistant]);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolling(true);
      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = window.setTimeout(() => setIsScrolling(false), 650);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current);
      if (tapResetTimerRef.current) window.clearTimeout(tapResetTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setSuggestionTicker(0);
  }, [assistantContext.activeCategoryId, assistantContext.activePage, assistantContext.activeToolId, suggestionResult.strategy]);

  useEffect(() => {
    if (bubbleOpen || suggestionResult.suggestions.length <= 2) return undefined;
    const timer = window.setInterval(() => {
      setSuggestionTicker(index => (index + 1) % suggestionResult.suggestions.length);
    }, reducedMotion ? 7000 : 3600);
    return () => window.clearInterval(timer);
  }, [bubbleOpen, reducedMotion, suggestionResult.suggestions.length]);

  useEffect(() => {
    let observer: IntersectionObserver | null = null;
    const timer = window.setTimeout(() => {
      const sections = Array.from(document.querySelectorAll('main [data-assistant-section], main section[id], main section')).slice(0, 60);
      if (!sections.length) return;
      observer = new IntersectionObserver(entries => {
        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target) setVisibleSection(sectionLabel(visible.target));
      }, { root: null, threshold: [0.28, 0.45, 0.62] });
      sections.forEach(section => observer?.observe(section));
    }, 300);

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
    };
  }, [assistantContext.activeCategoryId, assistantContext.activePage, assistantContext.activeToolId]);

  useEffect(() => {
    if (bubbleOpen) return undefined;
    const timer = window.setTimeout(() => {
      if (!canShowAutomaticPromotion()) return;
      setTapCount(count => count + 1);
      rememberAutomaticPromotion();
    }, assistantContext.activePage === 'home' ? 1800 : 2800);
    return () => window.clearTimeout(timer);
  }, [assistantContext.activeCategoryId, assistantContext.activePage, assistantContext.activeToolId, bubbleOpen]);

  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || bubbleOpen || isImportantInteractiveTarget(event.target)) return;
      const selection = window.getSelection();
      if (selection && selection.toString().trim()) return;
      const rect = layerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const radiusX = rect.width * 0.34;
      const radiusY = rect.height * 0.38;
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const insideRobot = ((event.clientX - centerX) ** 2) / (radiusX ** 2) + ((event.clientY - centerY) ** 2) / (radiusY ** 2) <= 1;
      if (insideRobot) handleRobotInteraction();
    };
    document.addEventListener('click', onDocumentClick);
    return () => document.removeEventListener('click', onDocumentClick);
  }, [bubbleOpen, handleRobotInteraction]);

  const layerStyle = {
    '--global-robot-opacity': bubbleOpen ? '0.96' : '0.6',
  } as CSSProperties;
  const bubbleStateMessage = activeState.suggestionStrategy === suggestionResult.strategy
    ? activeState.message
    : 'I found smart shortcuts for this page.';

  const bubble = (
    <AssistantBubble
      id={bubbleId}
      title={suggestionResult.title}
      message={suggestionResult.message}
      stateMessage={bubbleStateMessage}
      suggestions={suggestionResult.suggestions}
      open={bubbleOpen}
      onClose={closeAssistant}
      onSelectSuggestion={selectSuggestion}
      onSearch={openSearch}
      onAskAI={openAIPage}
      onInteractionChange={setBubbleHeld}
      className={isMobile ? 'global-assistant-bubble--mobile' : 'global-assistant-bubble--anchored'}
      style={isMobile ? undefined : bubbleStyle}
    />
  );
  const teaserSuggestions = useMemo(() => {
    const suggestions = suggestionResult.suggestions;
    if (!suggestions.length) return [];
    const count = Math.min(2, suggestions.length);
    return Array.from({ length: count }, (_, offset) => suggestions[(suggestionTicker + offset) % suggestions.length]);
  }, [suggestionResult.suggestions, suggestionTicker]);

  if (aiAssistantSettings.enabled === false) return null;

  return (
    <div
      ref={layerRef}
      className={[
        'global-robot-assistant',
        bubbleOpen ? 'global-robot-assistant--open' : '',
        robotTapArmed ? 'global-robot-assistant--tap-armed' : '',
        isScrolling ? 'global-robot-assistant--scrolling' : '',
        activeState.animationClass,
      ].filter(Boolean).join(' ')}
      data-expression={activeState.expression}
      data-pose={activeState.pose}
      data-mood={activeState.mood}
      data-strategy={suggestionResult.strategy}
      style={layerStyle}
    >
      <div className="global-robot-assistant__ambient" aria-hidden="true" />
      <div className="global-robot-assistant__ring" aria-hidden="true" />
      <button
        type="button"
        className="global-robot-assistant__power"
        onClick={(event) => {
          event.stopPropagation();
          closeAssistant();
          setRobotAssistantEnabled(false);
        }}
        aria-label="Turn off robot assistant"
        title="Turn off robot assistant"
      >
        <Power className="h-4 w-4" />
      </button>
      <div className="global-robot-assistant__robot-shell">
        <RobotFallback
          lookX={look.x}
          lookY={look.y}
          reaction={activeState.reaction}
          variant="hero"
          performanceMode={performanceMode}
          reducedMotion={reducedMotion}
          onInteract={handleRobotInteraction}
          ariaLabel="AI assistant"
          ariaControls={bubbleId}
          ariaExpanded={bubbleOpen}
        />
      </div>
      {!bubbleOpen && teaserSuggestions.length ? (
        <button
          className="global-robot-assistant__tap-hint"
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            openAssistant('tap');
          }}
          aria-label="Open AI assistant suggestions"
        >
          <span className="global-robot-assistant__tap-hint-title">
            {robotTapArmed ? 'Tap robot again to open AI assistant' : 'Website suggestions'}
          </span>
          <span className="global-robot-assistant__tap-hint-list" aria-hidden="true">
            {teaserSuggestions.map(suggestion => (
              <span key={suggestion.id}>{suggestion.title}</span>
            ))}
          </span>
        </button>
      ) : null}
      {typeof document !== 'undefined' ? createPortal(bubble, document.body) : bubble}
    </div>
  );
}

export default function GlobalRobotAssistant() {
  const { robotAssistantEnabled } = useApp();
  if (!robotAssistantEnabled) return null;
  return <GlobalRobotAssistantLayer />;
}

export type AssistantPerformanceMode = 'auto' | 'light' | 'full';

export const assistantConfig = {
  enabled: true,
  showExpressions: true,
  showBodyLanguage: true,
  showReactionCombos: true,
  showSpeechBubble: true,
  showSuggestions: true,
  showOnHomepage: true,
  showOnToolPages: true,
  showOnCategoryPages: true,
  showOnToolListing: true,
  showOnDashboard: true,
  showOnAdmin: true,
  showOnMobile: true,
  defaultMinimized: false,
  rememberUserPreference: true,
  messageRotation: true,
  messageIntervalMs: 8000,
  maxSuggestions: 5,
  maxTips: 4,
  maxAutomaticPromotionsPerSession: 4,
  useAI: false,
  aiTimeoutMs: 3000,
  useLocalFallback: true,
  performanceMode: 'auto' as AssistantPerformanceMode,
  reducedMotionFallback: true,
};

export const expressionConfig = {
  defaultExpression: 'friendly-smile',
  defaultPose: 'idle-breathing',
  defaultCombo: 'idle-assistant',
  idleExpression: 'neutral-calm',
  errorExpression: 'error-concern',
  successExpression: 'celebration-face',
  loadingExpression: 'thinking-face',
  promotionExpression: 'explore-more-face',
};

export const assistantStorageKeys = {
  minimized: 'uthub_smart_assistant_minimized',
  hidden: 'uthub_smart_assistant_hidden',
  lastOpened: 'uthub_smart_assistant_last_opened',
};
